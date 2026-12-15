const toggle = document.getElementById('enabled');
const hint = document.getElementById('hint');
const error = document.getElementById('error');

function display(enabled) {
  toggle.checked = enabled;
  hint.textContent = enabled
    ? 'Selects the sharpest option the player offers, even below HD. This can use more data.'
    : 'Automatic selection is off. Choose Auto in the player or reload the lesson to reset playback.';
}

browser.storage.local.get({ enabled: true }).then(({ enabled }) => {
  display(enabled);
  toggle.disabled = false;
}).catch(() => {
  hint.textContent = 'Could not load your preference. Reopen the extension to try again.';
});

toggle.addEventListener('change', async () => {
  const enabled = toggle.checked;
  toggle.disabled = true;
  error.hidden = true;
  try {
    await browser.storage.local.set({ enabled });
    display(enabled);
  } catch {
    display(!enabled);
    error.textContent = 'Could not save your preference. Please try again.';
    error.hidden = false;
  } finally {
    toggle.disabled = false;
  }
});
