/* The light switch: the new colours grow out of the switch in a circle until they fill the page.
   It's a view transition, so the browser animates a picture of each page on the GPU.
   Without view transitions, or with reduced motion, js/v8.js just switches the colours. */
(() => {
  const doc = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const st = document.createElement('style');
  st.textContent = `
  html.sw-on::view-transition-old(root), html.sw-on::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
  html.sw-on::view-transition-new(root) { z-index: 1; }
  html.sw-cut *, html.sw-cut *::before, html.sw-cut *::after { transition: none !important; }
  `;
  document.head.appendChild(st);
  let busy = false;

  // returns true when the circle is playing, 'busy' while one already is, false when it can't play
  window.PFCircle = (apply) => {
    if (busy) return 'busy';
    if (calm.matches || !document.startViewTransition) return false;
    const sw = document.getElementById('lights')?.querySelector('i');
    if (!sw) return false;
    const b = sw.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const r = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    busy = true;
    let grow = null;
    // the colours change at once inside the circle, rather than fading as they usually do
    doc.classList.add('sw-cut', 'sw-on');
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      grow = doc.animate({ clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${r}px at ${cx}px ${cy}px)`] },
        { duration: 720, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
    vt.finished.finally(() => {
      grow?.cancel();
      doc.classList.remove('sw-on');
      requestAnimationFrame(() => requestAnimationFrame(() => doc.classList.remove('sw-cut')));
      busy = false;
    });
    return true;
  };
})();
