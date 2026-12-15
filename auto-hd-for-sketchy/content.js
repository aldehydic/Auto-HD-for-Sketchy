/* Firefox's wrappedJSObject gives access to player APIs without injecting code. */
(() => {
  let enabled = false;
  let preferenceChanged = false;
  const page = window.wrappedJSObject;
  const attempt = fn => { try { return fn(); } catch (_) { return false; } };
  // Use vertical pixels. Ignore bitrates, frame rates and Auto labels.
  function resolution(label, allowBare = false) {
    const text = String(label || '').trim();
    const dimensions = text.match(/^\d{2,5}\s*[x×]\s*(\d{2,4})(?:p)?(?:\s|$)/i);
    const progressive = text.match(/^(\d{2,4})\s*p(?:\d{1,3})?(?:HD|UHD)?(?:\s|$)/i);
    const bare = allowBare && text.match(/^(\d{2,4})$/);
    return Number((dimensions || progressive || bare)?.[1]) || 0;
  }
  const score = item => Number(item.height) || resolution(item.label || item.name, true);
  const bestIndex = items => {
    let best = -1, value = 0;
    for (let i = 0; i < items.length; i++) {
      const current = score(items[i]);
      if (current > value) { best = i; value = current; }
    }
    return best;
  };
  function hlsQuality(hls) {
    if (!hls?.levels?.length) return false;
    const i = bestIndex(hls.levels);
    if (i < 0) return false;
    // nextLevel avoids repeatedly flushing the current buffer.
    if (hls.nextLevel !== i) hls.nextLevel = i;
    return true;
  }
  function selectQualityMenus() {
    let found = false;
    // Brightcove places the HD badge directly after the resolution text.
    // Read only the label, not the combined item text (which can be "720pHD").
    const menus = document.querySelectorAll('.vjs-quality-menu-wrapper .vjs-menu-content, .vjs-quality-selector .vjs-menu-content, .vjs-quality-menu-button .vjs-menu-content, .jw-settings-submenu-quality, .plyr__menu [data-plyr="quality"]');
    for (const menu of menus) {
      const candidates = Array.from(menu.querySelectorAll('[role="menuitemradio"], .vjs-menu-item, .jw-settings-content-item, button[data-plyr="quality"]'))
        .filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true')
        .map(el => {
          const label = el.querySelector('.vjs-menu-item-text');
          const text = (label ? label.textContent : el.textContent).trim();
          return { el, height: resolution(text) };
        });
      const i = bestIndex(candidates);
      if (i < 0) continue;
      found = true;
      const el = candidates[i].el;
      if (el.getAttribute('aria-checked') !== 'true' && !el.classList.contains('vjs-selected') && !el.classList.contains('jw-settings-item-active')) {
        // Video.js handles click events even with the settings menu closed.
        // Re-check selection each time: a permanent "clicked" flag prevents recovery.
        el.click();
      }
    }
    return found;
  }
  function apply() {
    if (!enabled || document.visibilityState === "hidden") return;
    if (attempt(selectQualityMenus)) return;
    if (!page) return;
    attempt(() => {
      if (!page.videojs?.getPlayers) return;
      for (const player of Object.values(page.videojs.getPlayers())) {
        if (!player || player.isDisposed?.()) continue;
        const levels = player.qualityLevels?.();
        if (levels?.length) {
          const i = bestIndex(levels);
          if (i >= 0) {
            for (let j = 0; j < levels.length; j++) {
              if (levels[j].enabled !== (j === i)) levels[j].enabled = j === i;
            }
          }
        }
        const vhs = player.tech?.({ IWillNotUseThisInPlugins: true })?.vhs;
        const reps = vhs?.representations?.();
        if (reps?.length) {
          const i = bestIndex(reps);
          if (i >= 0) {
            reps.forEach((rep, j) => {
              if (rep.enabled() !== (j === i)) rep.enabled(j === i);
            });
          }
        }
      }
    });
    attempt(() => {
      if (typeof page.jwplayer !== 'function') return;
      for (const el of document.querySelectorAll('.jwplayer[id]')) {
        attempt(() => {
          const player = page.jwplayer(el.id);
          const levels = player.getQualityLevels();
          const i = bestIndex(levels);
          if (i >= 0) {
            if (player.getCurrentQuality() !== i) player.setCurrentQuality(i);
          }
        });
      }
    });
    for (const video of document.querySelectorAll('video')) {
      attempt(() => {
        const raw = video.wrappedJSObject;
        hlsQuality(raw?.hls);
        const plyr = raw?.plyr;
        const options = plyr?.options?.quality || plyr?.config?.quality?.options;
        if (options?.length) {
          const max = Math.max(...Array.from(options, Number).filter(Number.isFinite));
          if (max > 0 && plyr.quality !== max) plyr.quality = max;
        }
      });
    }
    attempt(() => { hlsQuality(page.hls); });
  }
  browser.storage.local.get({ enabled: true }).then(settings => {
    if (preferenceChanged) return;
    enabled = settings.enabled === true;
    apply();
  }).catch(() => { /* Leave playback alone when storage is unavailable. */ });
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) {
      preferenceChanged = true;
      enabled = changes.enabled.newValue !== false;
      if (enabled) apply();
    }
  });
  document.addEventListener('visibilitychange', apply);
  document.addEventListener('loadedmetadata', apply, true);
  // Also catches player initialization, adaptive resets, and single-page lesson navigation.
  setInterval(apply, 2500);
})();


