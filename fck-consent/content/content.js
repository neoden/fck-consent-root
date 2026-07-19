/**
 * Content Script - Main blocking logic
 */

(function() {
  'use strict';

  let autoModeEnabled = true;
  let observer = null;

  // Get settings from storage
  chrome.storage.sync.get(['autoMode'], (result) => {
    autoModeEnabled = result.autoMode !== false; // default true
    if (autoModeEnabled) {
      init();
    }
  });

  // Listen for storage changes
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.autoMode) {
      autoModeEnabled = changes.autoMode.newValue;
      if (autoModeEnabled) {
        init();
      } else if (observer) {
        observer.disconnect();
      }
    }
  });

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.action) {
      case 'nuke':
        nukeAllPopups();
        sendResponse({ success: true });
        break;
      case 'fixScroll':
        fixScroll();
        sendResponse({ success: true });
        break;
      case 'getStatus':
        sendResponse({ autoMode: autoModeEnabled });
        break;
      default:
        sendResponse({ success: false });
    }
    return true;
  });

  function init() {
    // In auto mode, only restore scroll when we actually removed a consent
    // popup — otherwise fixScroll() would strip generic scroll-lock classes
    // (overflow-hidden, modal-open, ...) off pages that have no popup at all.
    function sweep() {
      const removed = removeConsentPopups();
      if (removed) {
        fixScroll();
        notifyRemoved(removed);
      }
    }

    // Run immediately
    sweep();

    // Run on DOM ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', sweep);
    }

    // Run after full load (some popups load late)
    window.addEventListener('load', () => {
      setTimeout(sweep, 500);
    });

    // Watch for dynamically added popups
    setupMutationObserver();
  }

  // Returns the number of popup/overlay elements removed, so callers can decide
  // whether restoring scroll is warranted and how to notify the user. A count of
  // 0 is falsy, so existing `if (removeConsentPopups())` guards keep working.
  function removeConsentPopups() {
    if (!window.CONSENT_RULES) return 0;

    let removedCount = 0;

    window.CONSENT_RULES.forEach(rule => {
      // Remove main popup elements
      rule.selectors.forEach(selector => {
        try {
          document.querySelectorAll(selector).forEach(el => {
            el.remove();
            removedCount++;
          });
        } catch (e) {
          // Invalid selector, skip
        }
      });

      // Remove overlays
      if (rule.overlaySelectors) {
        rule.overlaySelectors.forEach(selector => {
          try {
            document.querySelectorAll(selector).forEach(el => {
              el.remove();
              removedCount++;
            });
          } catch (e) {
            // Invalid selector, skip
          }
        });
      }

      // Remove scroll lock classes
      if (rule.scrollLockClasses) {
        rule.scrollLockClasses.forEach(cls => {
          document.body?.classList.remove(cls);
          document.documentElement?.classList.remove(cls);
        });
      }
    });

    return removedCount;
  }

  function nukeAllPopups() {
    // First, run normal removal
    removeConsentPopups();

    // Then aggressive mode with generic patterns
    if (!window.GENERIC_PATTERNS) return;

    const patterns = window.GENERIC_PATTERNS;

    // Find all elements
    document.querySelectorAll('*').forEach(el => {
      const id = el.id || '';
      const classes = el.className?.toString() || '';

      // Check ID patterns
      const matchesId = patterns.idPatterns.some(p => p.test(id));

      // Check class patterns
      const matchesClass = patterns.classPatterns.some(p => p.test(classes));

      // Check if it's an overlay
      const isOverlay = patterns.overlayPatterns.some(p =>
        p.test(id) || p.test(classes)
      );

      // Remove if matches and looks like a popup (fixed/absolute position, high z-index)
      if (matchesId || matchesClass || isOverlay) {
        const style = window.getComputedStyle(el);
        const position = style.position;
        const zIndex = parseInt(style.zIndex) || 0;

        // If it's positioned and has high z-index, likely a popup
        if ((position === 'fixed' || position === 'absolute') && zIndex > 100) {
          el.remove();
        }
        // Also remove if it looks like an overlay
        else if (isOverlay && (position === 'fixed' || position === 'absolute')) {
          el.remove();
        }
      }
    });

    // Also fix scroll after nuking
    fixScroll();

    // Inject CSS to hide common patterns
    injectHidingCSS();
  }

  function fixScroll() {
    const body = document.body;
    const html = document.documentElement;

    if (!body || !html) return;

    // Remove known scroll lock classes
    const classesToRemove = [
      ...(window.SCROLL_LOCK_CLASSES || []),
      // Also check rule-specific classes
      ...(window.CONSENT_RULES || []).flatMap(r => r.scrollLockClasses || [])
    ];

    classesToRemove.forEach(cls => {
      body.classList.remove(cls);
      html.classList.remove(cls);
    });

    // Reset inline styles that block scroll
    const resetStyles = {
      overflow: '',
      overflowX: '',
      overflowY: '',
      position: '',
      top: '',
      left: '',
      right: '',
      width: '',
      height: ''
    };

    // Only reset if they look like scroll-blocking values
    if (body.style.overflow === 'hidden' || body.style.overflow === 'clip') {
      body.style.overflow = '';
    }
    if (body.style.overflowY === 'hidden' || body.style.overflowY === 'clip') {
      body.style.overflowY = '';
    }
    if (body.style.position === 'fixed' || body.style.position === 'relative') {
      // Check if body was positioned to prevent scroll
      const top = body.style.top;
      if (top && top !== '0px' && top !== 'auto') {
        // Restore scroll position
        const scrollY = -parseInt(top) || 0;
        body.style.position = '';
        body.style.top = '';
        body.style.left = '';
        body.style.right = '';
        body.style.width = '';
        window.scrollTo(0, scrollY);
      } else {
        body.style.position = '';
      }
    }

    // Same for html element
    if (html.style.overflow === 'hidden' || html.style.overflow === 'clip') {
      html.style.overflow = '';
    }
    if (html.style.overflowY === 'hidden' || html.style.overflowY === 'clip') {
      html.style.overflowY = '';
    }

    // Remove any dynamically added style tags that block scroll
    document.querySelectorAll('style').forEach(style => {
      if (style.textContent?.includes('body') &&
          style.textContent?.includes('overflow') &&
          style.textContent?.includes('hidden')) {
        // Check if it looks like a consent-related style block
        if (style.textContent.includes('cookie') ||
            style.textContent.includes('consent') ||
            style.textContent.includes('gdpr')) {
          style.remove();
        }
      }
    });
  }

  function setupMutationObserver() {
    if (observer) {
      observer.disconnect();
    }

    observer = new MutationObserver((mutations) => {
      let shouldCheck = false;

      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Quick check if it might be a consent popup
              if (mightBeConsentPopup(node)) {
                shouldCheck = true;
                break;
              }
            }
          }
        }
        if (shouldCheck) break;
      }

      if (shouldCheck) {
        // Debounce to avoid running too often
        clearTimeout(window._consentCheckTimeout);
        window._consentCheckTimeout = setTimeout(() => {
          // Same gate as init(): only unlock scroll if a late-injected popup
          // was actually removed.
          const removed = removeConsentPopups();
          if (removed) {
            fixScroll();
            notifyRemoved(removed);
          }
        }, 100);
      }
    });

    observer.observe(document.documentElement || document.body, {
      childList: true,
      subtree: true
    });
  }

  function mightBeConsentPopup(element) {
    const id = element.id?.toLowerCase() || '';
    const classes = element.className?.toString().toLowerCase() || '';
    const tagName = element.tagName?.toLowerCase();

    // Check known IDs/classes
    const suspiciousTerms = ['cookie', 'consent', 'gdpr', 'privacy', 'onetrust',
                            'cookiebot', 'didomi', 'truste', 'quantcast', 'klaro',
                            'osano', 'iubenda', 'usercentrics', 'fc-consent',
                            'fc-dialog', 'googlefc', 'fundingchoices',
                            'sourcepoint', 'sp_message', 'sp-message'];

    for (const term of suspiciousTerms) {
      if (id.includes(term) || classes.includes(term)) {
        return true;
      }
    }

    // Check for iframe (some consent frameworks use iframes)
    if (tagName === 'iframe') {
      const src = element.src?.toLowerCase() || '';
      for (const term of suspiciousTerms) {
        if (src.includes(term)) {
          return true;
        }
      }
    }

    return false;
  }

  function injectHidingCSS() {
    const styleId = 'fck-consent-hide-styles';
    if (document.getElementById(styleId)) return;

    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      /* Generic consent popup hiding */
      [class*="cookie-banner"],
      [class*="cookie-consent"],
      [class*="cookie-notice"],
      [class*="cookie-popup"],
      [class*="consent-banner"],
      [class*="consent-popup"],
      [class*="gdpr-banner"],
      [class*="gdpr-popup"],
      [id*="cookie-banner"],
      [id*="cookie-consent"],
      [id*="cookie-notice"],
      [id*="consent-banner"],
      [id*="gdpr-banner"] {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
      }
    `;
    document.head?.appendChild(style);
  }

  // --- Removal notification (badge + popup) ---------------------------------
  // We deliberately do NOT render anything into the page — the whole point of
  // this extension is to take clutter OUT of the DOM, not add our own. The
  // content script only reports a count to the service worker, which owns the
  // toolbar badge and the count the popup reads.

  let removedTotal = 0; // running total for this page (top frame only)

  function notifyRemoved(count) {
    // Report only from the top document. A popup removed from the top frame is
    // already counted here; iframe sub-removals (all_frames: true) would
    // double-count the same popup.
    if (window.top !== window) return;
    if (!count) return;

    removedTotal += count;

    // Best-effort, fire-and-forget. Swallow both the sync "extension context
    // invalidated" throw (during reload/teardown) and the async no-receiver
    // rejection (worker briefly unavailable).
    try {
      const p = chrome.runtime.sendMessage({ action: 'removed', total: removedTotal });
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {
      // nothing to do
    }
  }

  // Initialize if auto mode is enabled (checked at top of script)
})();
