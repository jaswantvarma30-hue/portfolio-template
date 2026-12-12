/* Brightline, rebuilt around what I did there. Not the shared chapter template:
   1. The 600 wall: one tile for each company I onboarded. It fills as you arrive, swells under the pointer,
      and a click sends a ripple across it.
   2. The climb: four roles in two and a half years, as a staircase you climb by scrolling.
   3. The n8n lead engine, running: press execute and leads come in from job boards, duplicates drop out,
      contacts are found, reps assigned and first emails sent.
   4. What I changed, then a last word in Brightline red.
   Every company, lead and count in the illustrations is sample data, except the ~400 itself. */
(() => {
  'use strict';
  const snd = () => window.PFSound;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const N = 600;
  const ROLES = ['Full stack', 'Backend', 'Frontend', 'Data analyst', 'QA and testing', 'DevOps', 'Support engineering'];
  const hash = (i) => ((i * 2654435761) >>> 0) % 1000;
  const SHORT = ['Partnerships', 'Asst. Manager', 'Sales Ops', 'Growth'];

  // the workflow canvas, in viewBox units (1200 x 560)
  const SRC = Array.from({ length: 8 }, (_, k) => [92, 52 + k * 65]);
  const MAIN = [['merge', 330, 'Merge', '8 inputs'], ['dedupe', 530, 'Remove duplicates', 'Each company once'], ['contact', 730, 'Find contact', 'Snov.ai · Lusha'], ['assign', 930, 'Assign rep', 'To the right rep'], ['email', 1118, 'Send first email', 'First touch, sent']];
  const MY = 280;
  const ICO = {
    src: '<path d="M4 6h16v12H4z"/><path d="M4 10h16"/>',
    merge: '<path d="M5 5l7 7-7 7"/><path d="M12 12h8"/>',
    dedupe: '<path d="M6 6h9v9H6z"/><path d="M9 9h9v9H9z"/>',
    contact: '<circle cx="12" cy="9" r="4"/><path d="M4 20c1-4 4-6 8-6s7 2 8 6"/>',
    assign: '<path d="M4 12h12"/><path d="M12 6l6 6-6 6"/>',
    email: '<path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/>',
  };
  const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

  function render(c, h) {
    const { esc, pad2, secHead, rowsHTML, heroTop, bigLines } = h;
    const tiles = Array.from({ length: N }, (_, i) => `<i class="t${hash(i) % 4}"></i>`).join('');
    const pct = (x, y) => `left:${(x / 1200) * 100}%;top:${(y / 560) * 100}%`;
    const srcPaths = SRC.map(([x, y], k) => `<path class="ng-p" data-k="${k}" d="M${x + 62} ${y} C ${x + 150} ${y}, ${MAIN[0][1] - 150} ${MY}, ${MAIN[0][1] - 78} ${MY}"/>`).join('');
    const mainPaths = MAIN.slice(1).map((m, i) => `<path class="ng-p" d="M${MAIN[i][1] + 78} ${MY} L ${m[1] - 78} ${MY}"/>`).join('');
    return `<article class="co co-c2 ty-main mx">
      <header class="co-hero mx-hero">
        ${heroTop(c, 'c2')}
        <figure class="co-fig mw">
          <div class="mw-head">
            <p class="lab"><span class="g">(Fig. 01)</span> Companies onboarded, one tile each</p>
            <p class="mw-count"><b data-n>0</b><span class="lab">Unique companies<br>Jan – Jun 2023</span></p>
          </div>
          <div class="mw-wall" role="img" aria-label="A wall of about 400 tiles, one for each company I onboarded">${tiles}</div>
          <div class="mw-foot lab"><span class="g">Move across the wall. Click it to send a ripple. Tiles are illustrative.</span><button type="button" class="mw-re lab" data-re>Replay ↻</button></div>
          <div class="mw-tip lab" aria-hidden="true"></div>
        </figure>
      </header>

      <section class="co-walk">${secHead(1, 'What I walked into', c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>

      <section class="mx-climb">
        <div class="mc-pin" data-pin>
          <div class="mc-copy">
            <p class="lab g co-sl"><span>(02)</span> Four roles in two and a half years</p>
            <div class="mc-roles">${c.ladder.map(([w, t, d], i) => `<div class="mc-r" data-i="${i}"><p class="lab mc-w"><span class="g">(${pad2(i + 1)} of 04)</span> ${esc(w)}</p><h3 class="mc-t">${esc(t)}</h3><p class="mc-d">${esc(d)}</p></div>`).join('')}</div>
          </div>
          <div class="mc-stair" aria-hidden="true">
            ${c.ladder.map((_, i) => `<div class="mc-s" style="--i:${i}"><span class="lab">${pad2(i + 1)}</span><em class="lab">${SHORT[i]}</em></div>`).join('')}
            <i class="mc-me"><i class="mc-hop"><b class="lab">Me</b></i></i>
          </div>
        </div>
      </section>

      <section class="mx-eng">${secHead(3, 'The n8n lead engine', 'The engine that finds the companies.', 'A sample run. Press execute and watch the leads go through.')}
        <div class="ng-wrap"><div class="ng">
          <div class="ng-bar"><span class="lab"><i></i> lead-engine · workflow</span><button type="button" class="ng-go lab" data-go data-cur="Run it"><i></i><span>Execute workflow</span></button></div>
          <div class="ng-cv">
            <svg class="ng-svg" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-hidden="true">${srcPaths}${mainPaths}</svg>
            ${SRC.map(([x, y], k) => `<div class="ng-n src" style="${pct(x, y)}">${ico('src')}<p><b>Job board ${k + 1}</b></p></div>`).join('')}
            ${MAIN.map(([k, x, t, s]) => `<div class="ng-n main" data-n="${k}" style="${pct(x, MY)}">${ico(k)}<p><b>${t}</b><span>${s}</span></p></div>`).join('')}
            <div class="ng-dots" aria-hidden="true"></div>
          </div>
          <div class="ng-stats">
            <div><b data-s="in">0</b><span class="lab">Leads in</span></div>
            <div><b data-s="dup">0</b><span class="lab">Duplicates out</span></div>
            <div><b data-s="sent">0</b><span class="lab">First emails sent</span></div>
            <p class="lab g">Also in the stack: ${c.tools.filter((t) => !/n8n|Scrapers|Snov|Lusha/.test(t)).map(esc).join(' · ')}</p>
          </div>
        </div></div>
      </section>

      <section class="co-did">${secHead(4, 'What I changed', c.heads.did)}<ol class="co-rows">${rowsHTML(c)}</ol></section>

      <section class="mx-end">
        <p class="lab co-sl"><span>(05)</span> ${esc(c.proudLab || 'Looking back')}</p>
        <blockquote class="big co-quote">${bigLines(c.proud, 22)}</blockquote>
      </section>
    </article>`;
  }

  function bind(root, x) {
    const { on, sc, reduced, fine } = x;
    let alive = true;

    /* --- 1. the wall --- */
    const fig = root.querySelector('.mw'), wall = fig.querySelector('.mw-wall'), tiles = [...wall.children], cnt = fig.querySelector('[data-n]'), tip = fig.querySelector('.mw-tip');
    const order = tiles.map((_, i) => i).sort((a, b) => hash(a * 7 + 3) - hash(b * 7 + 3));
    let fillId = 0, filled = false;
    const cols = () => getComputedStyle(wall).gridTemplateColumns.split(' ').length;
    function fill() {
      const id = ++fillId; filled = true;
      tiles.forEach((t) => t.classList.remove('on'));
      const t0 = performance.now(), D = reduced ? 1 : 2600; let lit = 0;
      const step = (now) => {
        if (id !== fillId || !alive) return;
        const p = clamp((now - t0) / D), k = Math.round(ease(p) * N);
        for (; lit < k; lit++) { tiles[order[lit]].classList.add('on'); if (lit % 75 === 0) snd()?.note?.((lit / 75) % 8); }
        cnt.textContent = p >= 1 ? '~400' : String(k);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    const wio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !filled) setTimeout(() => alive && fill(), 500); }, { root: sc, threshold: 0.25 });
    wio.observe(wall);
    on(fig.querySelector('[data-re]'), 'click', fill);

    // the pointer swells the tiles around it, and names the one under it
    let near = [], fr = 0, mx = 0, my = 0;
    const field = () => {
      fr = 0;
      const r = wall.getBoundingClientRect(), C = cols(), pitch = r.width / C, R = 3.6;
      const cx = (mx - r.left) / pitch, cy = (my - r.top) / pitch, rows = Math.ceil(N / C), next = [];
      for (let yy = Math.max(0, Math.floor(cy - R)); yy <= Math.min(rows - 1, Math.ceil(cy + R)); yy++) {
        for (let xx = Math.max(0, Math.floor(cx - R)); xx <= Math.min(C - 1, Math.ceil(cx + R)); xx++) {
          const i = yy * C + xx; if (i >= N) continue;
          const d = Math.hypot(xx + 0.5 - cx, yy + 0.5 - cy); if (d > R) continue;
          next.push(i); tiles[i].style.setProperty('--z', (1 + Math.pow(1 - d / R, 1.6) * 0.65).toFixed(3)); tiles[i].classList.add('nb');
        }
      }
      near.forEach((i) => { if (!next.includes(i)) { tiles[i].classList.remove('nb'); tiles[i].style.removeProperty('--z'); } });
      near = next;
      wall.querySelector('.hi')?.classList.remove('hi');
      const hi = Math.floor(cy) * C + Math.floor(cx), t = tiles[hi];
      if (t && cx >= 0 && cx < C && t.classList.contains('on')) {
        t.classList.add('hi');
        tip.innerHTML = `<b>Company ${String(hi + 1).padStart(3, '0')}</b><span>Hiring for ${ROLES[hash(hi) % ROLES.length]} roles</span>`;
        const fr2 = fig.getBoundingClientRect();
        tip.style.transform = `translate3d(${(mx - fr2.left + 18).toFixed(0)}px,${(my - fr2.top + 18).toFixed(0)}px,0)`; tip.classList.add('on');
      } else tip.classList.remove('on');
    };
    if (fine && !reduced) {
      on(wall, 'pointermove', (e) => { mx = e.clientX; my = e.clientY; fr = fr || requestAnimationFrame(field); });
      on(wall, 'pointerleave', () => { near.forEach((i) => { tiles[i].classList.remove('nb'); tiles[i].style.removeProperty('--z'); }); near = []; wall.querySelector('.hi')?.classList.remove('hi'); tip.classList.remove('on'); });
    }
    // a click sends a ripple out from where it lands
    on(wall, 'click', (e) => {
      if (reduced) return;
      const r = wall.getBoundingClientRect(), C = cols(), pitch = r.width / C;
      const cx = (e.clientX - r.left) / pitch, cy = (e.clientY - r.top) / pitch;
      tiles.forEach((t, i) => { t.classList.remove('rp'); t.style.setProperty('--rd', `${(Math.hypot((i % C) + 0.5 - cx, Math.floor(i / C) + 0.5 - cy) * 40).toFixed(0)}ms`); });
      void wall.offsetWidth; tiles.forEach((t) => t.classList.add('rp'));
      snd()?.click?.();
    });

    /* --- 2. the climb --- */
    const climb = root.querySelector('.mx-climb'), stair = climb.querySelector('.mc-stair'), roles = [...climb.querySelectorAll('.mc-r')], steps = [...climb.querySelectorAll('.mc-s')], hop = climb.querySelector('.mc-hop');
    let last = -1;
    const climbFrame = () => {
      const r = climb.getBoundingClientRect(), top = sc.getBoundingClientRect().top, H = sc.clientHeight;
      const p = clamp((top - r.top + H * 0.15) / Math.max(1, r.height - H));
      const a = Math.min(3, Math.floor(p * 4.2));
      if (a === last) return;
      last = a; stair.style.setProperty('--a', a);
      roles.forEach((el, i) => { el.classList.toggle('on', i === a); el.classList.toggle('past', i < a); });
      steps.forEach((el, i) => { el.classList.toggle('on', i === a); el.classList.toggle('past', i < a); });
      if (!reduced) { hop.classList.remove('go'); void hop.offsetWidth; hop.classList.add('go'); }
      snd()?.note?.(a * 2);
    };
    on(sc, 'scroll', () => requestAnimationFrame(climbFrame), { passive: true });
    climbFrame();

    /* --- 3. the engine --- */
    const ng = root.querySelector('.ng'), cv = ng.querySelector('.ng-cv'), dotsEl = ng.querySelector('.ng-dots'), go = ng.querySelector('[data-go]');
    const srcP = [...ng.querySelectorAll('.ng-p[data-k]')];
    const nodes = Object.fromEntries([...ng.querySelectorAll('.ng-n.main')].map((n) => [n.dataset.n, n]));
    const stat = Object.fromEntries([...ng.querySelectorAll('[data-s]')].map((b) => [b.dataset.s, b]));
    const REP = ['r0', 'r1', 'r2'];
    let run = 0, ran = false;
    const pulse = (k) => { const n = nodes[k]; n.classList.remove('hit'); void n.offsetWidth; n.classList.add('hit'); };
    function execute() {
      const id = ++run; ran = true;
      ng.classList.add('running'); go.querySelector('span').textContent = 'Running…';
      const L = 48, leads = Array.from({ length: L }, (_, i) => ({ k: i % 8, t0: i * 0.13, dup: (i * 7) % 10 < 3 && i > 2, rep: REP[i % 3], st: 0 }));
      dotsEl.innerHTML = leads.map((l) => `<i class="${l.rep}"></i>`).join('');
      const els = [...dotsEl.children];
      const s = { in: 0, dup: 0, sent: 0 };
      Object.values(stat).forEach((b) => (b.textContent = '0'));
      const len = srcP.map((p) => p.getTotalLength());
      const X = Object.fromEntries(MAIN.map(([k, xx]) => [k, xx]));
      const put = (el, xx, yy) => { el.style.left = `${(xx / 1200) * 100}%`; el.style.top = `${(yy / 560) * 100}%`; };
      const T = { a: 0.9, seg: 0.42, wait: 0.3, drop: 0.7 };
      const t00 = performance.now();
      const frame = (now) => {
        if (id !== run || !alive) return;
        const t = reduced ? 999 : (now - t00) / 1000; let done = 0;
        leads.forEach((l, i) => {
          const el = els[i], lt = t - l.t0;
          if (lt < 0) return;
          el.classList.add('on');
          if (lt < T.a) { const pt = srcP[l.k].getPointAtLength(ease(lt / T.a) * len[l.k]); put(el, pt.x, pt.y); return; }
          if (l.st < 1) { l.st = 1; s.in++; stat.in.textContent = s.in; pulse('merge'); }
          let u = lt - T.a;
          if (u < T.seg) { put(el, X.merge + (X.dedupe - X.merge) * (u / T.seg), MY); return; }
          u -= T.seg;
          if (l.dup) {
            if (l.st < 2) { l.st = 2; s.dup++; stat.dup.textContent = s.dup; el.classList.add('dup'); pulse('dedupe'); }
            if (u < T.drop) { put(el, X.dedupe + (u / T.drop) * 20, MY + ease(u / T.drop) * 120); el.style.opacity = String(1 - u / T.drop); return; }
            el.classList.remove('on'); done++; return;
          }
          if (l.st < 2) { l.st = 2; pulse('dedupe'); }
          const legs = [['dedupe', 'contact', T.wait], ['contact', 'assign', 0.12], ['assign', 'email', 0]];
          for (const [a, b, w] of legs) {
            if (u < T.seg) { put(el, X[a] + (X[b] - X[a]) * ease(u / T.seg), MY); return; }
            u -= T.seg;
            if (b === 'contact' && l.st < 3) { l.st = 3; pulse('contact'); }
            if (b === 'assign' && l.st < 4) { l.st = 4; pulse('assign'); el.classList.add('rep'); }
            if (u < w) { put(el, X[b], MY); return; }
            u -= w;
          }
          if (l.st < 5) { l.st = 5; s.sent++; stat.sent.textContent = s.sent; pulse('email'); if (s.sent % 4 === 1) snd()?.note?.(s.sent % 8); }
          el.classList.remove('on'); done++;
        });
        if (done < L) requestAnimationFrame(frame);
        else { ng.classList.remove('running'); go.querySelector('span').textContent = 'Run it again'; snd()?.pick?.(); }
      };
      requestAnimationFrame(frame);
    }
    on(go, 'click', execute);
    const nio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !ran) setTimeout(() => { if (!ran && alive) execute(); }, 700); }, { root: sc, threshold: 0.45 });
    nio.observe(cv);

    on(window, 'resize', () => { last = -1; climbFrame(); });
    x.track(() => { alive = false; run++; fillId++; wio.disconnect(); nio.disconnect(); });
  }

  window.PFChapterViews = Object.assign(window.PFChapterViews || {}, { c2: { render, bind } });
})();
