/* The cursor: a dot that sits exactly on the pointer, and a ring that follows it on a spring and changes
   with the page. Each section gives the ring its own shape:
     intro       an orbit, like the logo, with a small moon going round it
     about       a lens that inverts what it passes over (over a photo it opens to an outline)
     work        a small window
     how I work  a crosshair with a live coordinate readout
     systems     a block, turned on its corner
     experience  an orbit again, white on the blue
     toolkit     a key cap
     profile     a liquid drop that wobbles, like the page under it
   Over a button or link the ring wraps itself around it and pulls it a little; over a big card it becomes
   a pill that says what a click does. Entering a section flashes its name beside the cursor.
   Wherever it is, a short comet tail of dots trails it while it moves.
   Mouse only; touch screens and reduced-motion settings keep the normal cursor. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const doc = document.documentElement, body = document.body;
  const el = (tag, cls, parent) => { const e = document.createElement(tag); e.className = cls; (parent || root).appendChild(e); return e; };
  const root = document.createElement('div'); root.className = 'jc'; root.setAttribute('aria-hidden', 'true');
  body.appendChild(root);
  const ring = el('div', 'jc-ring'), tagTxt = el('span', 'jc-tt lab', ring);
  const sat = el('i', 'jc-sat'), dot = el('i', 'jc-dot'), rip = el('i', 'jc-rip');
  const cross = el('div', 'jc-x'); for (let i = 0; i < 4; i++) el('i', '', cross);
  const sec = el('div', 'jc-sec lab'), xy = el('div', 'jc-xy lab'), side = el('div', 'jc-side lab');
  const trail = Array.from({ length: 6 }, () => el('i', 'jc-tr'));
  doc.classList.add('pf-cur');

  /* the shape each section asks for */
  const SHAPES = {
    work: { w: 54, h: 22, rot: -16, sat: 1 },
    about: { w: 64, h: 64, fill: 1 },
    selected: { w: 40, h: 30, r: 7, chrome: 1 },
    process: { w: 30, h: 30, cross: 1 },
    systems: { w: 26, h: 26, r: 4, rot: 45 },
    experience: { w: 50, h: 20, rot: -16, sat: 1 },
    toolkit: { w: 32, h: 32, r: 9, key: 1 },
    contact: { w: 74, h: 74, fill: 1, blob: 1 },
  };
  const BASE = { w: 34, h: 34, r: 999, rot: 0, fill: 0, sat: 0, cross: 0, blob: 0, tail: 1, chrome: 0, key: 0, dot: 1 };
  const shapeFor = (id) => ({ ...BASE, ...(SHAPES[id] || {}) });

  let mx = -100, my = -100, seen = false, down = false;
  let cx = -100, cy = -100, vx = 0, vy = 0;                 // ring centre and its velocity
  const S = { ...BASE };                                       // the ring's current shape, eased towards a target
  let T = shapeFor(''), mode = 'section', section = null, sectionId = '', tone = 'light', media = false;
  let hot = null, labelW = 0, pop = 0, theta = 0, t0 = performance.now();
  const pulls = new Map();                                     // elements pulled towards the cursor
  const hist = [];

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!seen) { seen = true; cx = mx; cy = my; root.classList.add('on'); }
  }, { passive: true });
  // leaving the window hides it; the next move brings it back where the pointer is
  const hide = () => { seen = false; root.classList.remove('on'); };
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) hide(); });
  addEventListener('blur', hide);
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') down = true; });
  addEventListener('pointerup', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = false;
    rip.style.setProperty('--x', `${cx}px`); rip.style.setProperty('--y', `${cy}px`);
    rip.classList.remove('go'); void rip.offsetWidth; rip.classList.add('go');
    setTimeout(() => sense(document.elementFromPoint(mx, my)), 80);   // a click can change what's under it (sound on, a case opening)
  });

  /* what's under the pointer: the section, and whether it's something you can click */
  const SMALL = 'a, button, [role="button"], .lights, .jb-btn, input[type="checkbox"], select';
  const MEDIA = 'img, picture, video, canvas, figure';
  let mediaTick = 0;
  function sense(target) {
    if (!target || !target.closest) return;
    // section, and its tone (the blue Experience page wants a white cursor)
    const s = body.classList.contains('case-on') ? null : target.closest('main > section, body > section');
    if (s !== section) {
      section = s; const id = s ? s.id : '';
      if (id !== sectionId) { sectionId = id; flash(s); pop = 0.28; }   // a small bounce as it changes shape
    }
    tone = body.classList.contains('case-on') ? 'light' : (section?.dataset.tone || 'light');
    // text you can type in
    if (target.closest('input:not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]')) { setHot(null, 'ibeam', ''); return; }
    const labelled = target.closest('[data-cur]');
    const small = target.closest(SMALL);
    if (small) {
      const b = small.getBoundingClientRect();
      if (b.width <= 280 && b.height <= 110 && !small.closest('.wk-tile, .sys li, .xp-row')) { setHot(small, 'magnet', labelled && labelled.contains(small) || labelled === small ? labelled.dataset.cur : ''); return; }
    }
    if (labelled) { setHot(labelled, 'tag', labelled.dataset.cur); return; }
    setHot(null, 'section', heroHint(target));
  }
  // the old cursor's hint in the intro, kept: click anywhere for sound, until sound is on
  const heroHint = (target) => (window.SITE && !SITE.Sound.isOn() && !SITE.Sound.userOff?.() && target.closest('.hero') && !target.closest('#portrait') ? 'Click anywhere for sound' : '');
  function setHot(node, m, txt) {
    hot = node; mode = m;
    if (m === 'tag') {
      if (tagTxt.textContent !== txt) { tagTxt.textContent = txt; labelW = tagTxt.scrollWidth; }
      side.classList.remove('on');
    } else {
      if (txt && side.textContent !== txt) side.textContent = txt;
      side.classList.toggle('on', !!txt && m !== 'ibeam');
    }
  }
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') sense(e.target); });
  // scrolling moves the page under a still pointer
  let scrolled = false;
  addEventListener('scroll', () => { scrolled = true; }, { passive: true });

  /* entering a section: its name slides in beside the cursor, then goes */
  let secT = 0;
  function flash(s) {
    clearTimeout(secT);
    const name = s ? (s.querySelector('.sec-l, .ct-l')?.textContent || '').trim() : '';
    sec.classList.remove('on');
    if (!name || !seen) return;
    sec.innerHTML = '';
    [...name].forEach((ch, i) => { const c = document.createElement('span'); c.textContent = ch; c.style.transitionDelay = `${i * 18}ms`; sec.appendChild(c); });
    void sec.offsetWidth; sec.classList.add('on');
    secT = setTimeout(() => sec.classList.remove('on'), 1500);
  }

  const ease = (a, b, k) => a + (b - a) * k;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k60 = dt * 60;
    if (scrolled) { scrolled = false; if (seen) sense(document.elementFromPoint(mx, my)); }
    if (!seen && !pulls.size) return;
    // the filled lens inverts what's under it: over a photo (and a face) it opens into an outline instead.
    // checked at the pointer and round the lens's edge, every few frames
    if (seen && mode === 'section' && SHAPES[sectionId]?.fill && ++mediaTick % 4 === 0) {
      const R = (SHAPES[sectionId].w / 2) * 0.9;
      const D = R * 0.7;
      media = [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [D, D], [-D, D], [D, -D], [-D, -D]].some(([dx, dy]) => !!document.elementFromPoint(mx + dx, my + dy)?.closest(MEDIA));
    }

    // what the ring wants to be right now
    let tx = mx, ty = my;
    if (mode === 'magnet' && hot && hot.isConnected) {
      const b = hot.getBoundingClientRect();
      const pad = 9;
      T = { ...BASE, w: b.width + pad * 2, h: b.height + pad * 2, r: Math.min(14, (b.height + pad * 2) / 2), dot: 0.35 };
      // pulled most of the way to the button's centre, still leaning towards the pointer
      tx = b.left + b.width / 2 + (mx - (b.left + b.width / 2)) * 0.18;
      ty = b.top + b.height / 2 + (my - (b.top + b.height / 2)) * 0.18;
      if (!hot.closest('.ui-win, .case')) pull(hot, (mx - (b.left + b.width / 2)) * 0.2, (my - (b.top + b.height / 2)) * 0.28);
    } else if (mode === 'tag') {
      T = { ...BASE, w: labelW + 34, h: 36, r: 18, fill: 1, dot: 0 };
    } else if (mode === 'ibeam') {
      T = { ...BASE, w: 2, h: 26, r: 1, fill: 1, dot: 0, tail: 0 };
    } else {
      T = shapeFor(sectionId);
      if (media && T.fill) { T.fill = 0; T.w *= 1.18; T.h *= 1.18; }
      if (down) { T.w *= 0.78; T.h *= 0.78; }
    }
    if (T.r >= 999) T.r = Math.max(T.w, T.h) / 2;

    // the ring follows on a spring: quick, with a little overshoot
    const stiff = mode === 'magnet' ? 0.24 : 0.17, damp = mode === 'magnet' ? 0.6 : 0.68;
    vx = (vx + (tx - cx) * stiff * k60) * Math.pow(damp, k60);
    vy = (vy + (ty - cy) * stiff * k60) * Math.pow(damp, k60);
    cx += vx * k60; cy += vy * k60;
    const kk = 1 - Math.pow(1 - 0.16, k60);
    for (const key in BASE) S[key] = ease(S[key], T[key], kk);
    // keep the rotation the short way round
    S.rot = ease(S.rot, T.rot, kk);

    // squash and stretch with speed, when it's a free ring
    const sp = Math.hypot(vx, vy), free = mode === 'section' ? 1 : 0;
    const st = Math.min(0.32, sp * 0.014) * free, ang = Math.atan2(vy, vx);
    pop *= Math.pow(0.86, k60); const pp = pop * Math.sin((0.28 - pop) * 30);

    // a liquid wobble in the profile section
    const tt = (now - t0) / 1000;
    const w = Math.max(2, S.w), h = Math.max(2, S.h), r = Math.min(S.r, w / 2, h / 2);
    let br;
    if (S.blob > 0.02) {
      const q = (i) => 1 + S.blob * 0.26 * Math.sin(tt * (1.7 + i * 0.37) + i * 1.9);
      br = `${(w / 2) * q(0)}px ${(w / 2) * q(1)}px ${(w / 2) * q(2)}px ${(w / 2) * q(3)}px / ${(h / 2) * q(4)}px ${(h / 2) * q(5)}px ${(h / 2) * q(6)}px ${(h / 2) * q(7)}px`;
    } else br = `${r}px`;
    const tf = `translate3d(${cx}px, ${cy}px, 0) rotate(${ang}rad) scale(${1 + st + pp}, ${1 - st * 0.55 + pp}) rotate(${-ang}rad) rotate(${S.rot}deg) translate(-50%, -50%)`;
    ring.style.width = `${w}px`; ring.style.height = `${h}px`; ring.style.borderRadius = br; ring.style.transform = tf;
    ring.style.setProperty('--fill', S.fill.toFixed(3));
    ring.style.setProperty('--chrome', S.chrome.toFixed(3));
    ring.style.setProperty('--key', S.key.toFixed(3));
    tagTxt.style.opacity = mode === 'tag' ? Math.max(0, (S.fill - 0.6) / 0.4).toFixed(3) : '0';

    // the dot: exactly on the pointer
    const ds = S.dot * (down ? 0.6 : 1);
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0) scale(${ds.toFixed(3)})`;

    // the moon on the orbit
    theta += dt * (sectionId === 'experience' ? 3.4 : 1.6);
    const ox = (w / 2) * Math.cos(theta), oy = (h / 2) * Math.sin(theta), rr = (S.rot * Math.PI) / 180;
    sat.style.transform = `translate3d(${cx + ox * Math.cos(rr) - oy * Math.sin(rr)}px, ${cy + ox * Math.sin(rr) + oy * Math.cos(rr)}px, 0) scale(${S.sat.toFixed(3)})`;

    // the comet tail, everywhere
    hist.unshift([cx, cy]); if (hist.length > 24) hist.pop();
    trail.forEach((d, i) => {
      const p = hist[Math.min(hist.length - 1, (i + 1) * 3)] || [cx, cy];
      d.style.transform = `translate3d(${p[0]}px, ${p[1]}px, 0) scale(${(S.tail * (1 - i / trail.length) * Math.min(1, sp * 0.12)).toFixed(3)})`;
    });

    // the crosshair and its readout in How I work
    cross.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    cross.style.opacity = S.cross.toFixed(3);
    if (S.cross > 0.05 && section) {
      const b = section.getBoundingClientRect();
      xy.textContent = `X ${((mx - b.left) / b.width).toFixed(2)}  Y ${((my - b.top) / b.height).toFixed(2)}`;
    }
    xy.style.opacity = S.cross.toFixed(3);
    xy.style.transform = `translate3d(${cx + 26}px, ${cy + 16}px, 0)`;

    // labels that ride beside the cursor
    sec.style.transform = `translate3d(${cx + w / 2 + 14}px, ${cy + h / 2 + 4}px, 0)`;
    side.style.transform = `translate3d(${mx + 18}px, ${my + 20}px, 0)`;

    root.classList.toggle('acc', tone === 'accent');
    root.classList.toggle('tag', mode === 'tag');
    root.classList.toggle('mag', mode === 'magnet');

    // let go of anything pulled
    for (const [n, p] of pulls) {
      if (n === hot && mode === 'magnet') continue;
      p.x *= Math.pow(0.8, k60); p.y *= Math.pow(0.8, k60);
      if (Math.abs(p.x) + Math.abs(p.y) < 0.1) { n.style.translate = ''; pulls.delete(n); } else n.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`;
    }
  }
  function pull(n, x, y) {
    const p = pulls.get(n) || { x: 0, y: 0 };
    p.x = ease(p.x, Math.max(-10, Math.min(10, x)), 0.25); p.y = ease(p.y, Math.max(-8, Math.min(8, y)), 0.25);
    pulls.set(n, p); n.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`;
  }
  requestAnimationFrame(frame);
})();
