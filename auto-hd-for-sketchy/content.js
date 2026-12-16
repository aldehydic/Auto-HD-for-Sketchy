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
  const playerSelector = 'video-js, .video-js, .jwplayer, .plyr';
  const menuSelector = [
    '.vjs-quality-menu-wrapper .vjs-menu-content',
    '.vjs-quality-selector .vjs-menu-content',
    '.vjs-quality-menu-button .vjs-menu-content',
    '.jw-settings-submenu-quality',
    '.plyr__menu [data-plyr="quality"]:not(button)'
  ].join(', ');
  const itemSelector = '[role="menuitemradio"], .vjs-menu-item, .jw-settings-content-item, button[data-plyr="quality"]';
  const insertedSelector = 'video, video-js, .vjs-menu-content, .jw-settings-submenu-quality, [data-plyr="quality"]';
  const rootFor = el => el?.closest?.(playerSelector) || document;
  let manual = new WeakSet();
  let applied = new WeakMap();
  let sources = new WeakMap();
  let pending = false;
  let queued = false;

  // A provider can announce metadata after the first menu has already appeared.
  // Remember which choice was applied so repeated events leave playback alone.
  function choose(key, root, value, action) {
    if (manual.has(root)) return;
    let choices = applied.get(root);
    if (!choices) applied.set(root, choices = new WeakMap());
    if (choices.get(key) === value) return;
    action();
    choices.set(key, value);
  }
  function selectMenu(menu) {
    const root = rootFor(menu);
    if (manual.has(root)) return;
    const items = Array.from(menu.querySelectorAll(itemSelector))
      .filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true')
      .map(el => {
        const label = el.querySelector('.vjs-menu-item-text') || el;
        return { el, height: resolution(label.textContent) };
      });
    const best = items[bestIndex(items)];
    if (!best) return;
    choose(menu, root, best.el, () => {
      const el = best.el;
      if (el.getAttribute('aria-checked') !== 'true' &&
          el.getAttribute('aria-pressed') !== 'true' &&
          !el.classList.contains('vjs-selected') &&
          !el.classList.contains('jw-settings-item-active')) el.click();
    });
  }
  function selectHls(hls, root) {
    if (!hls?.levels?.length) return;
    const i = bestIndex(hls.levels);
    if (i >= 0) choose(hls, root, hls.levels[i], () => {
      if (hls.nextLevel !== i) hls.nextLevel = i;
    });
  }
  function selectPlayers() {
    const menus = document.querySelectorAll(menuSelector);
    const withMenu = new Set();
    for (const menu of menus) {
      withMenu.add(rootFor(menu));
      attempt(() => selectMenu(menu));
    }
    // Avoid locking player APIs behind a menu that lets the user choose Auto.
    if (!page || withMenu.has(document) || manual.has(document)) return;
    const skip = root => manual.has(root) || withMenu.has(root);
    attempt(() => {
      for (const player of Object.values(page.videojs?.getPlayers?.() || {})) {
        attempt(() => {
          if (!player || player.isDisposed?.()) return;
          const root = rootFor(player.el?.());
          if (skip(root)) return;
          const levels = player.qualityLevels?.();
          if (levels?.length) {
            const i = bestIndex(levels);
            if (i >= 0) choose(player, root, levels[i], () => {
              for (let j = 0; j < levels.length; j++) {
                if (levels[j].enabled !== (j === i)) levels[j].enabled = j === i;
              }
            });
            if (i >= 0) return;
          }
          const reps = player.tech?.({ IWillNotUseThisInPlugins: true })?.vhs?.representations?.();
          if (!reps?.length) return;
          const i = bestIndex(reps);
          if (i >= 0) choose(player, root, score(reps[i]), () => {
            reps.forEach((rep, j) => {
              if (rep.enabled() !== (j === i)) rep.enabled(j === i);
            });
          });
        });
      }
    });
    for (const el of document.querySelectorAll('.jwplayer[id]')) {
      attempt(() => {
        if (skip(el)) return;
        const player = page.jwplayer?.(el.id);
        const levels = player?.getQualityLevels();
        if (!levels?.length) return;
        const i = bestIndex(levels);
        if (i >= 0) choose(el, el, score(levels[i]), () => {
          if (player.getCurrentQuality() !== i) player.setCurrentQuality(i);
        });
      });
    }
    for (const video of document.querySelectorAll('video')) {
      const root = rootFor(video);
      if (skip(root)) continue;
      attempt(() => {
        const raw = video.wrappedJSObject;
        selectHls(raw?.hls, root);
        const plyr = raw?.plyr;
        const options = plyr?.options?.quality || plyr?.config?.quality?.options;
        if (options?.length) {
          const max = Math.max(...Array.from(options, Number).filter(Number.isFinite));
          if (max > 0) choose(plyr, root, max, () => {
            if (plyr.quality !== max) plyr.quality = max;
          });
        }
      });
    }
    if (!menus.length) attempt(() => selectHls(page.hls, rootFor(page.hls?.media)));
  }

  function schedule() {
    if (!enabled) return;
    pending = true;
    if (queued || document.visibilityState === 'hidden') return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      if (!enabled || document.visibilityState === 'hidden') return;
      pending = false;
      selectPlayers();
    });
  }
  function rememberChoice(event) {
    if (!enabled || !event.isTrusted) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    const item = event.target.closest?.(itemSelector);
    if (!item || item.disabled || item.getAttribute('aria-disabled') === 'true') return;
    const menu = item.closest(menuSelector);
    if (menu) manual.add(rootFor(menu));
  }
  function checkSource(video) {
    const root = rootFor(video);
    // Brightcove IDs survive rendition changes and media URL refreshes.
    const id = root.getAttribute?.('data-video-id') || video.getAttribute('data-video-id') ||
      video.currentSrc || video.getAttribute('src') || video.srcObject || video;
    const last = sources.get(root);
    if (last && last !== id) {
      manual.delete(root);
      applied.delete(root);
    }
    sources.set(root, id);
  }
  function mediaEvent(event) {
    if (!enabled || event.target.localName !== 'video') return;
    checkSource(event.target);
    schedule();
  }
  // Ignore progress text, captions, class changes and unrelated page updates.
  const observer = new MutationObserver(records => {
    let changed = false;
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.attributeName !== 'data-video-id') {
          if (record.target.closest(menuSelector)) changed = true;
          continue;
        }
        const video = record.target.matches('video') ? record.target : record.target.querySelector('video');
        if (video) checkSource(video);
        changed = true;
        continue;
      }
      for (const node of record.addedNodes) {
        if (node.nodeType === 1 && (node.matches(insertedSelector) || (node.childElementCount && node.querySelector(insertedSelector)))) {
          if (node.matches('video')) checkSource(node);
          else node.querySelectorAll('video').forEach(checkSource);
          changed = true;
        } else if (record.target.closest?.(menuSelector)) {
          changed = true;
        }
      }
    }
    if (changed) schedule();
  });
  function setEnabled(value) {
    if (value === enabled) return;
    enabled = value;
    if (!enabled) {
      observer.disconnect();
      pending = false;
      manual = new WeakSet();
      applied = new WeakMap();
      sources = new WeakMap();
      return;
    }
    document.querySelectorAll('video').forEach(checkSource);
    observer.observe(document, { subtree: true, childList: true, attributeFilter: ['data-video-id', 'aria-disabled', 'disabled'] });
    schedule();
  }
  document.addEventListener('click', rememberChoice, true);
  document.addEventListener('keydown', rememberChoice, true);
  for (const name of ['loadstart', 'loadedmetadata', 'canplay']) {
    document.addEventListener(name, mediaEvent, true);
  }
  document.addEventListener('visibilitychange', () => { if (pending) schedule(); });
  browser.storage.local.get({ enabled: true }).then(settings => {
    if (preferenceChanged) return;
    setEnabled(settings.enabled === true);
  }).catch(() => { /* Leave playback alone when storage is unavailable. */ });
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.enabled) {
      preferenceChanged = true;
      setEnabled(changes.enabled.newValue !== false);
    }
  });
})();
