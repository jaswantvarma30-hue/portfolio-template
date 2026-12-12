import { HeroGL } from './hero-gl.js';
import { EndGL } from './end-gl.js?v=13';

// Hero, in WebGL: the photo tears into sliding pixel blocks under the pointer, the cards curl with
// the scroll and bend through the lens at the top and bottom of the screen.
const canvas = document.querySelector('#heroGL');
const portrait = document.querySelector('#portrait');
const N_CARDS = document.querySelectorAll('#scene .card').length;
const SITE = window.SITE;
try {
  if (!SITE) throw new Error('page script missing');
  const fx = new HeroGL(canvas, { photo: 'assets/portrait.webp', onTear: (v) => SITE.Sound.glitch(v) });
  await fx.load(Array.from({ length: N_CARDS }, (_, i) => `assets/cards/${i}.webp`));
  window.heroGlitch = fx;
  let photoOp = 0;
  SITE.onFrame((now, dt, sy, scrollV) => {
    if (!SITE.Orbit.visible || document.body.classList.contains('case-on')) return;
    const cr = canvas.getBoundingClientRect(), pr = portrait.getBoundingClientRect();
    const photo = { left: pr.left - cr.left, top: pr.top - cr.top, width: pr.width, height: pr.height };
    photo.right = photo.left + photo.width; photo.bottom = photo.top + photo.height;
    photoOp = +getComputedStyle(portrait).opacity;
    const cx = cr.width / 2, cy = cr.height / 2;
    const cards = SITE.Orbit.gl.map((c) => ({ ...c, x: cx + c.x, y: cy + c.y }));
    fx.render(dt, { cards, photo, scrollV, photoOp, origin: cr });
  });
  document.body.classList.add('gl-on');
} catch (err) {
  console.warn('WebGL hero unavailable, showing the still photo and cards.', err);
}

// The liquid layer: a section drags like a thick liquid under the pointer (mouse only). The last page has
// it, and so do About and How I work. Each section is photographed exactly as it looks at that moment;
// the photo is retaken whenever the section changes (scrolling, counters, light switch), and the liquid
// only shows once the photo matches the screen again.
function liquid(sec, { once = false, live } = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'end-gl'; cv.setAttribute('aria-hidden', 'true');
  sec.appendChild(cv); sec.classList.add('gl-fx');
  const fx = new EndGL(sec, cv, once ? { forceWords: true, noPrune: true } : {
    freeze: '.fit-in',
    // the words follow a smoothed scroll; photograph them where they're about to land, then put them back
    before: () => SITE.wordsAt?.(scrollY), after: () => SITE.wordsAt?.(SITE.sy?.() ?? scrollY),
  });
  let busy = false, stale = true, near = false, gen = 0, t = 0, shotY = -1, retry = 0, dark = document.body.classList.contains('dark');
  const grab = async () => {
    if (busy || !near || document.hidden) return;
    // a page photographed once is only photographed where it is shown, filling the screen: taken any
    // earlier (still sliding in, or parked just below) it came out half empty, and the liquid then showed
    // that empty photo in place of the page
    if (once && !live(sec.getBoundingClientRect())) return;
    busy = true; stale = false; const g = gen; shotY = scrollY;
    try { await document.fonts?.ready; await fx.capture(); } catch (err) { console.warn('Liquid layer unavailable on this browser.', err); fx.ready = false; fx.broken = true; }
    busy = false;
    if (g !== gen) { fx.ready = false; later(60); }
    // a picture that didn't make it into the photo (Safari can be slow with them) is shown as itself
    // meanwhile; the photo is retaken a little later, when the browser has it ready
    else if (fx.missing && retry < 3) { retry++; setTimeout(() => { if (g === gen) dirty(150); }, 1200 * retry); }
    else if (!fx.missing) retry = 0;
  };
  const later = (ms) => { clearTimeout(t); t = setTimeout(grab, ms); };
  const dirty = (ms) => { if (fx.broken) return; gen++; stale = true; fx.ready = false; if (near) later(ms); };
  new IntersectionObserver(([en]) => { near = en.isIntersecting; if (near && stale) later(120); }, { rootMargin: '300px 0px' }).observe(sec);
  addEventListener('resize', () => dirty(350));
  // the light switch: retaken just after the circle has filled the page, so it grows smoothly
  new MutationObserver(() => { const d = document.body.classList.contains('dark'); if (d !== dark) { dark = d; dirty(900); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (!once) {
    // anything that changes on screen makes the photo stale: the (smoothed) scroll moves the reveals,
    // counters tick, classes flip
    // moving the mouse over a stale section retakes the photo straight away
    sec.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && stale && !busy && !fx.broken) later(0); }, { passive: true });
    // scrolling makes it stale; it's retaken as soon as the page stops
    addEventListener('scroll', () => { if (near && scrollY !== shotY) dirty(50); }, { passive: true });
    new MutationObserver((list) => {
      if (list.some((m) => !(m.target === sec && m.type === 'attributes') && m.target !== cv)) dirty(250);
    }).observe(sec, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  }
  SITE.onFrame((now, dt) => {
    if (!near) { fx.live = false; fx.frame(dt); return; }
    fx.live = live(sec.getBoundingClientRect());
    if (once && fx.live && stale && !busy) later(0);
    fx.frame(dt);
  });
  return fx;
}

if (SITE && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const on = (sel, o) => { const el = document.querySelector(sel); if (!el) return null; try { return liquid(el, o); } catch (err) { console.warn('Liquid layer unavailable here.', err); return null; } };
  // last page: shot once, live while it fills the screen
  window.endFx = on('#contact', { once: true, live: (r) => r.top < innerHeight * 0.3 && r.bottom > innerHeight * 0.6 });
  // About and How I work: live wherever they're on screen
  const seen = (r) => r.top < innerHeight && r.bottom > 0;
  window.aboutFx = on('#about', { live: seen });
  window.processFx = on('#process', { live: seen });
}
