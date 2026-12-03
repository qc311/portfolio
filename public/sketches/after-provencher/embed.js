// Embed helper for the portfolio page (not part of the original sketch).
// - A visible Pause / Play button sits in the bottom-left corner of the frame;
//   clicking the canvas does the same.
// - The sketch also stops while it is scrolled off screen (no label change).
// - Under prefers-reduced-motion it starts paused, with the button reading "Play".
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let paused = reduce;

  const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="0.6"/><rect x="9.5" y="2.5" width="3" height="11" rx="0.6"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.6v10.8a.6.6 0 0 0 .9.5l8.4-5.4a.6.6 0 0 0 0-1L5.4 2.1a.6.6 0 0 0-.9.5z"/></svg>';

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'toggle';

  const render = () => {
    btn.innerHTML = paused ? `${ICON_PLAY}<span>Play</span>` : `${ICON_PAUSE}<span>Pause</span>`;
    btn.setAttribute('aria-label', paused ? 'Play the sketch' : 'Pause the sketch');
    document.body.classList.toggle('is-paused', paused);
  };

  const apply = () => {
    if (typeof loop === 'function') { if (visible && !paused) loop(); else noLoop(); }
    render();
  };

  const toggle = () => { paused = !paused; apply(); };

  const start = () => {
    const c = document.querySelector('canvas');
    if (!c) return requestAnimationFrame(start);
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      apply();
    }).observe(c);
    c.addEventListener('click', toggle);
    btn.addEventListener('click', toggle);
    document.body.appendChild(btn);
    apply();
  };
  window.addEventListener('load', start);
})();
