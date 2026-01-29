document.addEventListener('DOMContentLoaded', () => {
  const nukeBtn = document.getElementById('nuke');
  const fixScrollBtn = document.getElementById('fixScroll');
  const toggleAutoBtn = document.getElementById('toggleAuto');
  const statusEl = document.getElementById('status');

  // Load current auto mode state
  chrome.storage.sync.get(['autoMode'], (result) => {
    const autoMode = result.autoMode !== false; // default true
    updateToggleButton(autoMode);
  });

  // Nuke button
  nukeBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'nuke' });
      showStatus('Nuked!', 'success');
    } catch (e) {
      showStatus('Error: reload page', 'error');
    }
  });

  // Fix scroll button
  fixScrollBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'fixScroll' });
      showStatus('Scroll fixed!', 'success');
    } catch (e) {
      showStatus('Error: reload page', 'error');
    }
  });

  // Toggle auto mode
  toggleAutoBtn.addEventListener('click', async () => {
    const result = await chrome.storage.sync.get(['autoMode']);
    const currentMode = result.autoMode !== false;
    const newMode = !currentMode;

    await chrome.storage.sync.set({ autoMode: newMode });
    updateToggleButton(newMode);
    showStatus(newMode ? 'Auto mode ON' : 'Auto mode OFF', 'success');
  });

  function updateToggleButton(isActive) {
    if (isActive) {
      toggleAutoBtn.classList.add('active');
    } else {
      toggleAutoBtn.classList.remove('active');
    }
  }

  function showStatus(message, type) {
    statusEl.textContent = message;
    statusEl.className = 'status ' + type;
    setTimeout(() => {
      statusEl.textContent = '';
      statusEl.className = 'status';
    }, 2000);
  }
});
