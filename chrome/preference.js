(() => {
  let enabled;
  function notify() {
    if (typeof enabled === 'boolean') {
      document.dispatchEvent(new CustomEvent('auto-hd-for-sketchy:enabled', { detail: enabled }));
    }
  }
  // The page and isolated scripts can start in either order.
  document.addEventListener('auto-hd-for-sketchy:ready', notify);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.enabled) return;
    enabled = changes.enabled.newValue !== false;
    notify();
  });
  chrome.storage.local.get({ enabled: true }).then(settings => {
    if (enabled !== undefined) return;
    enabled = settings.enabled === true;
    notify();
  }).catch(() => { /* Leave playback alone if storage is unavailable. */ });
})();
