/**
 * Consent Rules - Easily extensible set of rules for consent popup detection
 *
 * Each rule has:
 * - name: identifier for the consent framework
 * - selectors: CSS selectors for the popup elements to remove
 * - overlaySelectors: CSS selectors for backdrop/overlay elements
 * - scrollLockClasses: classes that block scrolling (removed from body/html)
 * - scrollLockElements: selectors for elements that may have scroll-blocking styles
 */

const CONSENT_RULES = [
  // CookieBot
  {
    name: "CookieBot",
    selectors: [
      "#CybotCookiebotDialog",
      "#CybotCookiebotDialogBodyUnderlay",
      "[data-cookiebanner]",
      ".cookiebanner",
      "#cookiebanner"
    ],
    overlaySelectors: [
      "#CybotCookiebotDialogBodyUnderlay"
    ],
    scrollLockClasses: [
      "cookiebanner-body-scrolling-disabled"
    ]
  },

  // OneTrust
  {
    name: "OneTrust",
    selectors: [
      "#onetrust-consent-sdk",
      "#onetrust-banner-sdk",
      ".onetrust-pc-dark-filter",
      "#onetrust-pc-sdk"
    ],
    overlaySelectors: [
      ".onetrust-pc-dark-filter"
    ],
    scrollLockClasses: []
  },

  // Quantcast / GDPR Consent
  {
    name: "Quantcast",
    selectors: [
      ".qc-cmp-showing",
      ".qc-cmp2-container",
      "#qc-cmp2-main",
      "#qc-cmp2-container"
    ],
    overlaySelectors: [
      ".qc-cmp2-overlay"
    ],
    scrollLockClasses: [
      "qc-cmp2-showing"
    ]
  },

  // Didomi
  {
    name: "Didomi",
    selectors: [
      "#didomi-host",
      "#didomi-popup",
      ".didomi-popup-container",
      ".didomi-notice-banner"
    ],
    overlaySelectors: [
      ".didomi-popup-backdrop",
      ".didomi-screen-medium"
    ],
    scrollLockClasses: [
      "didomi-popup-open"
    ]
  },

  // TrustArc / TRUSTe
  {
    name: "TrustArc",
    selectors: [
      "#truste-consent-track",
      "#truste-consent-content",
      "#consent_blackbar",
      ".truste_box_overlay",
      "#truste-consent-button"
    ],
    overlaySelectors: [
      ".truste_overlay",
      ".truste_box_overlay"
    ],
    scrollLockClasses: []
  },

  // Cookielaw / OptAnon
  {
    name: "CookieLaw",
    selectors: [
      ".optanon-alert-box-wrapper",
      "#optanon",
      "#optanon-popup-bg",
      "#optanon-popup-wrapper",
      ".cookie-settings-overlay"
    ],
    overlaySelectors: [
      "#optanon-popup-bg"
    ],
    scrollLockClasses: [
      "optanon-alert-box-open"
    ]
  },

  // Osano
  {
    name: "Osano",
    selectors: [
      ".osano-cm-window",
      ".osano-cm-dialog",
      ".osano-cm-drawer"
    ],
    overlaySelectors: [
      ".osano-cm-overlay"
    ],
    scrollLockClasses: [
      "osano-cm-window--open"
    ]
  },

  // Cookie Notice (WordPress plugin)
  {
    name: "CookieNotice",
    selectors: [
      "#cookie-notice",
      ".cookie-notice-container",
      "#cn-notice-text",
      ".cn-button"
    ],
    overlaySelectors: [],
    scrollLockClasses: []
  },

  // GDPR Cookie Consent (WordPress)
  {
    name: "GDPRCookieConsent",
    selectors: [
      "#gdpr-cookie-message",
      ".gdpr-cookie-consent-bar",
      "#moove_gdpr_cookie_info_bar"
    ],
    overlaySelectors: [
      ".gdpr-cookie-consent-modal-backdrop"
    ],
    scrollLockClasses: []
  },

  // Complianz
  {
    name: "Complianz",
    selectors: [
      "#cmplz-cookiebanner-container",
      ".cmplz-cookiebanner",
      ".cc-banner"
    ],
    overlaySelectors: [
      ".cmplz-overlay"
    ],
    scrollLockClasses: [
      "cmplz-blocked"
    ]
  },

  // Termly
  {
    name: "Termly",
    selectors: [
      "#termly-code-snippet-support",
      "[data-termly-banner]",
      ".termly-consent-banner"
    ],
    overlaySelectors: [],
    scrollLockClasses: []
  },

  // Klaro
  {
    name: "Klaro",
    selectors: [
      ".klaro",
      ".cookie-notice",
      ".cn-body"
    ],
    overlaySelectors: [
      ".cookie-modal-overlay"
    ],
    scrollLockClasses: [
      "klaro-open"
    ]
  },

  // Iubenda
  {
    name: "Iubenda",
    selectors: [
      "#iubenda-cs-banner",
      ".iubenda-cs-container",
      ".iubenda-ibadge"
    ],
    overlaySelectors: [
      ".iubenda-cs-overlay"
    ],
    scrollLockClasses: []
  },

  // Cookie Consent by Insites
  {
    name: "CookieConsentInsites",
    selectors: [
      ".cc-window",
      ".cc-banner",
      ".cc-floating",
      ".cc-revoke"
    ],
    overlaySelectors: [
      ".cc-overlay"
    ],
    scrollLockClasses: []
  },

  // Usercentrics
  {
    name: "Usercentrics",
    selectors: [
      "#usercentrics-root",
      "[data-usercentrics]",
      ".uc-banner"
    ],
    overlaySelectors: [
      ".uc-overlay"
    ],
    scrollLockClasses: []
  },

  // Cookiebot-like banners
  {
    name: "CookiebotLike",
    selectors: [
      "[aria-label*='cookie' i][role='dialog']",
      "[aria-label*='consent' i][role='dialog']",
      "[aria-describedby*='cookie' i]"
    ],
    overlaySelectors: [],
    scrollLockClasses: []
  },

  // Admiral (GDPR)
  {
    name: "Admiral",
    selectors: [
      "[id^='admiral-']",
      ".admiral-cmp"
    ],
    overlaySelectors: [],
    scrollLockClasses: []
  },

  // Sourcepoint (used by The Guardian via sourcepoint.theguardian.com,
  // Bild, Le Monde, Bloomberg, and many EU publishers)
  {
    name: "Sourcepoint",
    selectors: [
      "[id^='sp_message_container']",
      ".sp_message_container",
      "iframe[id^='sp_message_iframe']",
      "iframe[src*='sourcepoint']",
      "iframe[src*='/wrapperMessagingWithoutDetection']",
      ".message-container",
      "div.sp-message-open"
    ],
    overlaySelectors: [
      "[id^='sp_message_overlay']",
      ".sp_veil",
      ".message-overlay"
    ],
    scrollLockClasses: [
      "sp-message-open",
      "sp-lock-scroll"
    ]
  },

  // Google Funding Choices / Google CMP (used by AdSense sites)
  // Verified DOM: div.fc-consent-root > div.fc-dialog-container > div.fc-dialog.fc-choice-dialog
  // Scroll lock is inline `body { overflow: hidden }` — handled by fixScroll().
  {
    name: "GoogleFundingChoices",
    selectors: [
      ".fc-consent-root",
      ".fc-dialog-container",
      ".fc-dialog",
      ".fc-choice-dialog",
      ".fc-ab-root",
      ".fc-ab-dialog",
      "iframe[name='googlefcPresent']",
      "iframe[name='googlefcInactive']",
      "iframe[name='googlefcLoaded']",
      "iframe[name='__tcfapiLocator']"
    ],
    overlaySelectors: [
      ".fc-consent-root",
      ".fc-dialog-overlay"
    ],
    scrollLockClasses: []
  }
];

// Generic patterns for aggressive/nuke mode
const GENERIC_PATTERNS = {
  name: "GenericPatterns",
  idPatterns: [
    /cookie/i,
    /consent/i,
    /gdpr/i,
    /privacy/i,
    /ccpa/i
  ],
  classPatterns: [
    /cookie[-_]?(banner|notice|popup|modal|consent|bar|message|overlay)/i,
    /consent[-_]?(banner|notice|popup|modal|cookie|bar|message|overlay)/i,
    /gdpr[-_]?(banner|notice|popup|modal|consent|bar|message|overlay)/i,
    /privacy[-_]?(banner|notice|popup|modal|consent|bar|message|overlay)/i
  ],
  // Elements that look like overlays
  overlayPatterns: [
    /overlay/i,
    /backdrop/i,
    /underlay/i,
    /modal[-_]?bg/i
  ]
};

// Classes commonly used to block scroll
const SCROLL_LOCK_CLASSES = [
  "modal-open",
  "no-scroll",
  "noscroll",
  "overflow-hidden",
  "fixed",
  "body-fixed",
  "body-no-scroll",
  "is-locked",
  "scroll-locked",
  "prevent-scroll",
  "disable-scroll",
  "has-modal",
  "modal-active"
];

// Make available globally for content script
if (typeof window !== 'undefined') {
  window.CONSENT_RULES = CONSENT_RULES;
  window.GENERIC_PATTERNS = GENERIC_PATTERNS;
  window.SCROLL_LOCK_CLASSES = SCROLL_LOCK_CLASSES;
}
