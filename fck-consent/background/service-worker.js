/**
 * Service Worker - install defaults + removal badge/count
 */

const BADGE_BG = '#20bf6b';
const BADGE_FG = '#ffffff';

// Session storage clears on browser restart and is never written to disk — the
// right place for an ephemeral per-tab count the popup can read.
const countKey = (tabId) => 'removed_' + tabId;

// Set default settings on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['autoMode'], (result) => {
    if (result.autoMode === undefined) {
      chrome.storage.sync.set({ autoMode: true });
    }
  });
});

// Content scripts report how many popups have been removed on their page.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.action === 'removed' && sender.tab?.id != null) {
    const tabId = sender.tab.id;
    const total = Number(message.total) || 0;
    updateBadge(tabId, total);
    chrome.storage.session.set({ [countKey(tabId)]: total });
  }
  return true;
});

function updateBadge(tabId, total) {
  const text = total > 0 ? String(total) : '';
  chrome.action.setBadgeText({ tabId, text });
  if (total > 0) {
    chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_BG });
    // setBadgeTextColor exists in Chrome 110+; guard for older builds.
    if (chrome.action.setBadgeTextColor) {
      chrome.action.setBadgeTextColor({ tabId, color: BADGE_FG });
    }
  }
}

// Clear the badge + stored count when a tab starts loading a new page, so a
// stale count never carries over from the previous page.
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    chrome.action.setBadgeText({ tabId, text: '' });
    chrome.storage.session.remove(countKey(tabId));
  }
});

// Tidy up when a tab is closed.
chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.session.remove(countKey(tabId));
});
