/* Kitepoint, rebuilt around the climb. Not the shared chapter template:
   1. The climb: a night ridge with the year as a trail, from joining to Top Performer of the Month.
      It climbs itself when it comes into view, and you can drag the climber back and forth.
   2. The pitch: how a college came on board, played out as four short scenes you can step through.
   3. My team against its target: 100%, 110%, 120%, with the seven of us.
   4. The medal: a medal you can spin, then the certificate (placeholder).
   The colleges, emails and slides are sample data; the certificate is a placeholder image. */
(() => {
  'use strict';
  const snd = () => window.PFSound;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  // the trail, in viewBox units (1200 x 500): where each milestone sits on the ridge
  const MS = [
    [70, 440, 'Jan 2022', 'Joined, business development'],
    [330, 352, 'Three months in', 'Made team lead'],
    [560, 286, '100%', 'Team target met'],
    [760, 214, '110%', 'Beat it'],
    [930, 150, '120%', 'Our best month'],
    [1080, 74, 'Oct 2022', 'Top Performer of the Month'],
  ];
  const trailD = () => {
    const p = MS.map(([x, y]) => [x, y]); let d = `M${p[0][0]} ${p[0][1]}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += ` C ${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)}, ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)}, ${c[0]} ${c[1]}`;
    }
    return d;
  };
  const RIDGE = 'M0 500 L0 456 L70 450 L190 380 L250 392 L330 362 L440 300 L490 318 L560 294 L655 226 L700 240 L760 222 L840 160 L880 172 L930 158 L1000 104 L1030 112 L1080 64 L1140 106 L1200 128 L1200 500 Z';
  const FAR = 'M0 500 L0 400 L130 340 L230 372 L360 286 L450 318 L580 236 L680 276 L800 190 L900 236 L1010 166 L1120 216 L1200 190 L1200 500 Z';

  const SCENES = [
    ['Reach out', 'mail'],
    ['Propose', 'doc'],
    ['Present', 'screen'],
    ['Sign', 'check'],
  ];
  const MAIL = 'Hello, I am Alex from Kitepoint. We would like to offer your students an internship partnership, with tracks in tech. Could I take 20 minutes to walk your team through it?';

  function render(c, h) {
    const { esc, pad2, secHead, rowsHTML, heroTop, award } = h;
    const pct = (x, y) => `left:${(x / 1200) * 100}%;top:${(y / 500) * 100}%`;
    const stars = Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${(i * 53) % 46}%;--d:${(i % 7) * 0.4}s"></i>`).join('');
    return `<article class="co co-c3 ty-main dx">
      <header class="co-hero dx-hero">
        ${heroTop(c, 'c3')}
        <figure class="co-fig cl">
          <div class="cl-head"><p class="lab"><span class="g">(Fig. 01)</span> 2023 at Kitepoint, as a climb</p><button type="button" class="cl-go lab" data-go>Climb again ↻</button></div>
          <div class="cl-cv" data-cur="Drag the climber">
            <div class="cl-stars" aria-hidden="true">${stars}</div>
            <svg class="cl-svg" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="clR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2f7a"/><stop offset="1" stop-color="#0a0d26"/></linearGradient><linearGradient id="clF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1d55"/><stop offset="1" stop-color="#0a0d26"/></linearGradient><linearGradient id="clT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0758dc"/><stop offset="1" stop-color="#b28cff"/></linearGradient></defs>
              <path class="cl-far" d="${FAR}" fill="url(#clF)"/>
              <path class="cl-ridge" d="${RIDGE}" fill="url(#clR)"/>
              <path class="cl-ghost" d="${trailD()}"/>
              <path class="cl-trail" d="${trailD()}" stroke="url(#clT)"/>
            </svg>
            ${MS.map(([x, y, k, t], i) => `<div class="cl-m m${i}${i === MS.length - 1 ? ' sum' : ''}${/%/.test(k) ? '' : ' tx'}" style="${pct(x, y)}"><i></i><p><b>${esc(k)}</b><span class="lab">${esc(t)}</span></p></div>`).join('')}
            <div class="cl-me" aria-hidden="true"><i></i></div>
          </div>
          <p class="cl-foot lab g">Drag along the ridge to climb it yourself. The path is a story, not a chart.</p>
        </figure>
      </header>

      <section class="co-walk">${secHead(1, 'What I walked into', c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>

      <section class="dx-pitch">${secHead(2, c.weekLab, c.heads.week, 'Sample college and messages. Tap a step, or let it play.')}
        <div class="pc">
          <ol class="pc-tabs">${SCENES.map(([t], i) => `<li><button type="button" data-sc="${i}"><span class="lab g">(${pad2(i + 1)})</span><b>${t}</b><i><i></i></i></button></li>`).join('')}</ol>
          <div class="pc-stage">
            <div class="pc-s"><div class="pm"><p class="pm-r lab"><span class="g">To</span> Administrator, College C</p><p class="pm-r lab"><span class="g">Subject</span> An internship partnership for your students</p><p class="pm-b" data-type></p><p class="pm-f"><span class="lab g">Day 1 · outreach</span><b class="lab">Send ↗</b></p></div></div>
            <div class="pc-s"><div class="pd"><p class="lab g">Proposal · College C</p><h4>Internship partnership</h4><ul><li><i></i>Internships for your students</li><li><i></i>Tracks in tech</li><li><i></i>A session for your faculty and students</li></ul><p class="pd-f lab"><span>Day 3 · sent</span><b>Opened ✓</b></p></div></div>
            <div class="pc-s"><div class="pp"><div class="pp-slide"><p class="lab">Kitepoint · live session</p><h4>tech</h4><div class="pp-bars"><i></i><i></i><i></i><i></i></div><em class="lab">● Live</em></div><div class="pp-hall">${Array.from({ length: 36 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div></div></div>
            <div class="pc-s"><div class="pg"><p class="lab g">Re: An internship partnership</p><p class="pg-q">“Partnership agreed. Let us begin with this year’s students.”</p><p class="lab g">Administrator, College C</p><span class="pg-st lab">Signed</span></div></div>
          </div>
        </div>
      </section>

      <section class="co-climb dx-team">${secHead(3, 'My team against its target', 'Past the target, then further.')}
        <ol>${c.climb.map(([v, l], i) => `<li style="--h:${v / 130};--i:${i}"><b>${v}%</b><i></i><span class="lab">${esc(l)}</span></li>`).join('')}</ol>
        <div class="dx-seven"><p class="lab g">A team of six, measured against its monthly target. The dashed line marks 100%.</p><div>${Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div></div>
      </section>

      <section class="co-did">${secHead(4, 'What I changed', c.heads.did)}<ol class="co-rows">${rowsHTML(c)}</ol></section>

      <section class="dx-medal">
        <div class="md-copy"><p class="lab g co-sl"><span>(05)</span> The medal</p><h3>Top Performer<br>of the Month.</h3><p class="lab g">Drag it to spin. March 2022.</p></div>
        <div class="md-stage" data-cur="Drag to spin">
          <div class="md-ribbon" aria-hidden="true"><i></i><i></i></div>
          <div class="md-coin" role="img" aria-label="A silver medal for Top Performer of the Month, March 2022">
            ${Array.from({ length: 14 }, (_, i) => `<i class="md-e" style="--z:${(i - 6.5) * 1.15}px"></i>`).join('')}
            <div class="md-f front"><svg viewBox="0 0 200 200"><defs><path id="mdA" d="M100 100 m-74 0 a74 74 0 1 1 148 0"/><path id="mdB" d="M100 100 m-80 0 a80 80 0 0 0 160 0"/></defs><circle cx="100" cy="100" r="88" class="r1"/><circle cx="100" cy="100" r="62" class="r2"/><text class="t"><textPath href="#mdA" startOffset="50%" text-anchor="middle">TOP PERFORMER</textPath></text><text class="t"><textPath href="#mdB" startOffset="50%" text-anchor="middle">OF THE MONTH</textPath></text><path class="st" d="M100 58l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z"/></svg><i class="md-sh"></i></div>
            <div class="md-f back"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="r1"/><circle cx="100" cy="100" r="62" class="r2"/><text x="100" y="92" class="b1" text-anchor="middle">OCTOBER</text><text x="100" y="124" class="b2" text-anchor="middle">2023</text></svg><i class="md-sh"></i></div>
          </div>
          <div class="md-floor" aria-hidden="true"></div>
        </div>
      </section>

      ${award(6, c.award)}
    </article>`;
  }

  function bind(root, x) {
    const { on, sc, reduced, fine } = x;
    let alive = true;

    /* --- 1. the climb --- */
    const cl = root.querySelector('.cl'), cv = cl.querySelector('.cl-cv'), trail = cl.querySelector('.cl-trail'), me = cl.querySelector('.cl-me'), ms = [...cl.querySelectorAll('.cl-m')];
    const L = trail.getTotalLength();
    // where along the trail each milestone sits
    const at = MS.map(([mx]) => { let lo = 0, hi = L; for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (trail.getPointAtLength(mid).x < mx) lo = mid; else hi = mid; } return hi / L; });
    trail.style.strokeDasharray = `${L} ${L}`;
    let prog = 0, passed = -1;
    const paint = (p) => {
      prog = p;
      trail.style.strokeDashoffset = String(L * (1 - p));
      const pt = trail.getPointAtLength(p * L);
      me.style.left = `${(pt.x / 1200) * 100}%`; me.style.top = `${(pt.y / 500) * 100}%`;
      let k = -1; at.forEach((a, i) => { if (p >= a - 0.004) k = i; });
      if (k !== passed) {
        if (k > passed) snd()?.note?.(k + 1);
        passed = k; ms.forEach((m, i) => m.classList.toggle('on', i <= k));
        cl.classList.toggle('summit', k === MS.length - 1);
      }
    };
    paint(0);
    let climbId = 0, climbed = false;
    function climb() {
      const id = ++climbId; climbed = true;
      const t0 = performance.now(), D = reduced ? 1 : 4200;
      const step = (now) => { if (id !== climbId || !alive) return; const t = clamp((now - t0) / D); paint(t < 1 ? 0.5 - Math.cos(t * Math.PI) / 2 : 1); if (t < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    const cio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !climbed) setTimeout(() => alive && !climbed && climb(), 600); }, { root: sc, threshold: 0.35 });
    cio.observe(cv);
    on(cl.querySelector('[data-go]'), 'click', () => { paint(0); climb(); });
    // drag the climber: the trail follows the pointer's x
    let dragging = false;
    const scrub = (e) => { const r = cv.getBoundingClientRect(), vx = ((e.clientX - r.left) / r.width) * 1200; let lo = 0, hi = L; for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; if (trail.getPointAtLength(mid).x < vx) lo = mid; else hi = mid; } paint(clamp(hi / L)); };
    on(cv, 'pointerdown', (e) => { dragging = true; climbId++; climbed = true; cv.setPointerCapture?.(e.pointerId); cv.classList.add('drag'); scrub(e); });
    on(cv, 'pointermove', (e) => { if (dragging) scrub(e); });
    const up = () => { dragging = false; cv.classList.remove('drag'); };
    on(cv, 'pointerup', up); on(cv, 'pointercancel', up);

    /* --- 2. the pitch, four scenes --- */
    const pc = root.querySelector('.pc'), tabs = [...pc.querySelectorAll('[data-sc]')], scenes = [...pc.querySelectorAll('.pc-s')], typer = pc.querySelector('[data-type]');
    let cur = -1, timer = 0, typeId = 0, playing = false;
    const HOLD = [6200, 3600, 3800, 3600];
    function show(i, auto) {
      cur = i; clearTimeout(timer);
      tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i); b.style.setProperty('--hold', `${HOLD[k]}ms`); });
      scenes.forEach((s, k) => s.classList.toggle('on', k === i));
      if (i === 0) {
        const id = ++typeId; typer.textContent = '';
        if (reduced) typer.textContent = MAIL;
        else { let n = 0; const ty = () => { if (id !== typeId || !alive) return; n += 2; typer.textContent = MAIL.slice(0, n); if (n < MAIL.length) setTimeout(ty, 28); }; ty(); }
      }
      if (i === 3) snd()?.pick?.(); else snd()?.note?.(i * 2);
      pc.classList.toggle('auto', !!auto);
      if (auto && !reduced) timer = setTimeout(() => { if (alive) show((i + 1) % 4, true); }, HOLD[i]);
    }
    tabs.forEach((b) => on(b, 'click', () => show(+b.dataset.sc, false)));
    const pio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !playing) { playing = true; show(0, true); } }, { root: sc, threshold: 0.4 });
    pio.observe(pc);

    /* --- 4. the medal: drag to spin, it carries on and settles into a slow turn --- */
    const stage = root.querySelector('.md-stage'), coin = stage.querySelector('.md-coin');
    let ry = -24, rx = 6, vy = 0.35, dragM = false, lx = 0, ly = 0, lt = 0, raf = 0, seen = false;
    const draw = () => {
      coin.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      const s = Math.sin((ry * Math.PI) / 180);
      coin.style.setProperty('--shx', `${(50 - s * 60).toFixed(1)}%`);
    };
    const spin = () => {
      raf = 0; if (!alive) return;
      if (!dragM) { vy += (0.35 - vy) * 0.02; rx += (6 - rx) * 0.06; ry += vy; }
      draw();
      if (seen) raf = requestAnimationFrame(spin);
    };
    const mio = new IntersectionObserver(([e]) => { seen = e.isIntersecting && !reduced; if (seen && !raf) raf = requestAnimationFrame(spin); }, { root: sc, threshold: 0.05 });
    mio.observe(stage); draw();
    on(stage, 'pointerdown', (e) => { dragM = true; lx = e.clientX; ly = e.clientY; lt = performance.now(); stage.setPointerCapture?.(e.pointerId); stage.classList.add('drag'); });
    on(stage, 'pointermove', (e) => {
      if (!dragM) return;
      const now = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly;
      ry += dx * 0.6; rx = clamp(rx - dy * 0.3, -28, 28); vy = (dx * 0.6) / Math.max(8, now - lt) * 16;
      lx = e.clientX; ly = e.clientY; lt = now; if (reduced) draw();
    });
    const rel = () => { if (!dragM) return; dragM = false; stage.classList.remove('drag'); vy = clamp(vy, -40, 40); if (Math.abs(vy) > 8) snd()?.glitch?.(); };
    on(stage, 'pointerup', rel); on(stage, 'pointercancel', rel);

    x.track(() => { alive = false; climbId++; typeId++; clearTimeout(timer); cio.disconnect(); pio.disconnect(); mio.disconnect(); if (raf) cancelAnimationFrame(raf); });
  }

  window.PFChapterViews = Object.assign(window.PFChapterViews || {}, { c3: { render, bind } });
})();
