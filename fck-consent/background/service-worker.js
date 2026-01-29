/**
 * Service Worker - handles installation and messaging
 */

// Set default settings on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['autoMode'], (result) => {
    if (result.autoMode === undefined) {
      chrome.storage.sync.set({ autoMode: true });
    }
  });
});

// Handle messages (if needed for cross-tab communication)
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Currently unused, but available for future features
  return true;
});
