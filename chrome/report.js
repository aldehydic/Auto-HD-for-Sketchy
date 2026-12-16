(() => {
  const api = globalThis.browser ?? chrome;
  // Only read video dimensions when the extension popup requests a sample.
  api.runtime.onMessage.addListener((message, sender) => {
    if (sender.id !== api.runtime.id || message?.type !== 'sample-video') return;
    let best = null;
    for (const video of document.querySelectorAll('video')) {
      const rect = video.getBoundingClientRect();
      if (!rect.width || !rect.height || video.error || getComputedStyle(video).visibility === 'hidden') continue;
      const height = video.readyState >= 1 ? video.videoHeight : 0;
      const state = video.ended ? 'Ended' : !height ? 'Waiting for video' :
        video.paused ? 'Paused' : video.readyState < 3 ? 'Buffering' : 'Playing';
      const rank = { Playing: 4, Buffering: 3, Paused: 2, Ended: 1 }[state] || 0;
      const score = rank * 1e9 + Math.min(rect.width * rect.height, 1e9 - 1);
      if (!best || score > best.score) best = { height, state, score };
    }
    // A tab can have several lesson frames. Let the popup compare them.
    api.runtime.sendMessage({ type: 'video-sample', request: message.request, best }).catch(() => {});
  });
})();
