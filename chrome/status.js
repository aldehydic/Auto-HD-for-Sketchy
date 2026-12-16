(() => {
  const api = globalThis.browser ?? chrome;
  const panel = document.getElementById('playback');
  const label = document.getElementById('state');
  const resolution = document.getElementById('resolution');
  let request = 0;
  let tabId, best, received;
  function show(state, height) {
    const value = height ? height + 'p' : '';
    if (label.textContent === state && resolution.textContent === value) return;
    panel.dataset.state = state;
    label.textContent = state;
    resolution.textContent = value;
  }
  api.runtime.onMessage.addListener((msg, sender) => {
    if (sender.id !== api.runtime.id || sender.tab?.id !== tabId ||
        msg?.type !== 'video-sample' || msg.request !== request) return;
    received = true;
    if (msg.best && (!best || msg.best.score > best.score)) {
      best = msg.best;
      show(best.state, best.height);
    }
  });
  async function sample() {
    const current = ++request;
    best = null;
    received = false;
    try {
      const [tab] = await api.tabs.query({active: true, currentWindow: true});
      if (current !== request) return;
      tabId = tab.id;
      api.tabs.sendMessage(tabId, {type: 'sample-video', request: current}).catch(() => {});
    } catch { /* Restricted tabs cannot receive extension messages. */ }
    setTimeout(() => {
      if (current === request && !best) show(received ? 'No visible video' : 'Open or reload a Sketchy lesson');
    }, 350);
  }
  sample();
  setInterval(sample, 1000);
})();
