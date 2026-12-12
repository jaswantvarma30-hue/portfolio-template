/* Brightline lead engine, redrawn as an n8n editor in a Mac browser window. Scroll runs the workflow.
   Counts are illustrative; no company or person names appear anywhere. */
window.PFN8N = (() => {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (t) => t * t * (3 - 2 * t);

  const IC = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>',
    code: '<path d="M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4"/>',
    pen: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/>',
    merge: '<path d="M6 4v5a6 6 0 0 0 6 6h6M6 20v-4M15 12l3 3-3 3"/>',
    filter: '<path d="M4 5h16l-6 7.5V18l-4 2v-7.5z"/>',
    dedupe: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2M11.5 14h5"/>',
    poc: '<circle cx="10" cy="8" r="3.6"/><path d="M3.5 19.5a6.5 6.5 0 0 1 9.6-5.7"/><circle cx="17" cy="16.5" r="2.8"/><path d="m19.2 18.7 2 2"/>',
    card: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 15.6a3.2 3.2 0 0 1 6 0M14 10h3.5M14 13.5h2.5"/>',
    shuffle: '<path d="M4 7h3l9 10h4M4 17h3l2.6-2.9M13.5 9.8 16 7h4M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
    sheet: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M4.5 9h15M4.5 14.5h15M10 3.5v17"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
    wait: '<path d="M7 3.5h10M7 20.5h10M8 3.5V6a4 4 0 0 0 8 0V3.5M8 20.5V18a4 4 0 0 1 8 0v2.5"/>',
    reply: '<path d="M10 7.5 5 12l5 4.5M5 12h9a5 5 0 0 1 5 5v2"/>',
  };
  const svgI = (k, c) => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;

  // ---------- the workflow ----------
  const GROUPS = [
    ['Startup boards', '#e5534b', 212], ['Tech boards', '#e8a33a', 168], ['Campus boards', '#8b7cf6', 96], ['Company career pages', '#9aa0a6', 240],
    ['Remote boards', '#e8a33a', 131], ['Fresher boards', '#e9c33b', 77], ['Analytics boards', '#4d8df6', 189], ['Gig boards', '#3fb950', 127],
  ];
  const nodes = [], links = [], stickies = [];
  const node = (o) => { nodes.push(o); return o; };
  const link = (a, b, n, lab) => links.push({ a, b, n, lab });

  const trg = node({ id: 'trg', x: 90, y: 450, sz: 76, ic: 'clock', col: '#ff9f43', t: 0.05, l: 'Schedule Trigger', s: 'Weekdays, 8:00 AM', trig: true, log: 'Schedule Trigger' });
  GROUPS.forEach(([name, col, n], k) => {
    const sx = 300 + k * 36, sy = 30 + k * 104;
    stickies.push({ x: sx, y: sy, w: 268, h: 92, col, name });
    const t0 = 0.08 + k * 0.03;
    const a = node({ x: sx + 22, y: sy + 38, sz: 38, ic: 'globe', col: '#4d9bff', t: t0, mini: true });
    const b = node({ x: sx + 112, y: sy + 38, sz: 38, ic: 'code', col: '#f5a623', t: t0 + 0.01, mini: true });
    const c = node({ x: sx + 202, y: sy + 38, sz: 38, ic: 'pen', col: '#9d8cff', t: t0 + 0.02, mini: true, log: name, items: n });
    link(trg, a, 1); link(a, b, n); link(b, c, n);
    GROUPS[k].last = c;
  });
  const merge = node({ x: 930, y: 450, sz: 76, ic: 'merge', col: '#36b37e', t: 0.37, l: 'Merge', s: '8 sources', log: 'Merge · 8 sources', items: 1240 });
  GROUPS.forEach((g) => link(g.last, merge, g[2]));
  const filt = node({ x: 1070, y: 450, sz: 76, ic: 'filter', col: '#33b7a8', t: 0.44, l: 'Filter', s: 'Hiring for roles we place', log: 'Filter · roles we place', items: 312 });
  const dedu = node({ x: 1210, y: 450, sz: 76, ic: 'dedupe', col: '#a18cff', t: 0.51, l: 'Remove Duplicates', s: 'One row per company', log: 'Remove Duplicates', items: 186 });
  const poc = node({ x: 1350, y: 450, sz: 76, ic: 'poc', col: '#ff6d5a', t: 0.58, l: 'Find the right POC', s: 'Hiring manager or HR head', log: 'Find the right POC', items: 171 });
  const cont = node({ x: 1490, y: 450, sz: 76, ic: 'card', col: '#54c7ec', t: 0.65, l: 'Contact details', s: 'Snov.ai · Lusha · verify', log: 'Contact details · verified', items: 158 });
  link(merge, filt, 1240); link(filt, dedu, 312); link(dedu, poc, 186); link(poc, cont, 171);
  // branch 1: an owner for every lead
  const sw = node({ x: 1650, y: 300, sz: 76, ic: 'shuffle', col: '#ffb400', t: 0.7, l: 'Assign to team', s: 'Round robin, 7 reps', log: 'Assign to team · round robin', items: 158 });
  stickies.push({ x: 1772, y: 96, w: 214, h: 412, col: '#3fb950', name: 'Team sheet' });
  const REP = [23, 23, 23, 23, 22, 22, 22];
  link(cont, sw, 158);
  REP.forEach((n, k) => { const r = node({ x: 1800, y: 140 + k * 52, sz: 36, ic: 'sheet', col: '#31a853', t: 0.72 + k * 0.02, mini: true, rep: `Rep ${k + 1}`, log: k === 6 ? 'Team sheet · 7 owners' : null, items: k === 6 ? 158 : 0 }); link(sw, r, n); });
  // branch 2, at the same time: the first email
  const mail = node({ x: 1650, y: 660, sz: 76, ic: 'mail', col: '#ea4335', t: 0.73, l: 'Send intro email', s: 'Gmail · one per POC', log: 'Send intro email', items: 158 });
  const wait = node({ x: 1790, y: 660, sz: 76, ic: 'wait', col: '#b8b8b8', t: 0.79, l: 'Wait', s: '3 days', log: 'Wait · 3 days', items: 158 });
  const fol = node({ x: 1930, y: 660, sz: 76, ic: 'reply', col: '#ea4335', t: 0.86, l: 'Follow up', s: 'No reply yet', log: 'Follow up · no reply yet', items: 61 });
  link(cont, mail, 158); link(mail, wait, 158); link(wait, fol, 61);
  const WORLD = { w: 2060, h: 900 };
  const STEPS = [['Scrape', 0.08], ['Filter', 0.44], ['Dedupe', 0.51], ['Find POC', 0.58], ['Contacts', 0.65], ['Assign + email', 0.7]];

  // camera: [progress, centre x, centre y, zoom on a 1130px canvas]; zoom 0 means "fit everything"
  const CAM = [[0, 1030, 450, 0], [0.05, 330, 450, 0.8], [0.18, 440, 420, 0.84], [0.31, 620, 450, 0.72], [0.4, 960, 450, 0.98], [0.55, 1220, 450, 1.05], [0.66, 1420, 450, 0.98], [0.78, 1760, 430, 0.74], [0.9, 1030, 450, 0], [1, 1030, 450, 0]];

  const fmt = (n) => n.toLocaleString('en-IN');
  const port = (o, side) => ({ x: o.x + (side ? o.sz : 0), y: o.y + o.sz / 2 });
  const curve = (p, q) => { const dx = Math.max(36, (q.x - p.x) / 2); return `M${p.x} ${p.y}C${p.x + dx} ${p.y} ${q.x - dx} ${q.y} ${q.x} ${q.y}`; };

  function html() {
    const st = stickies.map((s) => `<div class="n8-sticky" style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px;--c:${s.col}"><b>${s.name}</b></div>`).join('');
    const ls = links.map((L, i) => `<path class="n8-ln" data-l="${i}" d="${curve(port(L.a, 1), port(L.b, 0))}"/>`).join('');
    const ns = nodes.map((o, i) => `<div class="n8-node${o.mini ? ' mini' : ''}${o.trig ? ' trig' : ''}" data-n="${i}" style="left:${o.x}px;top:${o.y}px;width:${o.sz}px;height:${o.sz}px">${svgI(o.ic, o.col)}<i class="ok"></i>${o.l ? `<p><b>${o.l}</b><span>${o.s}</span></p>` : ''}${o.rep ? `<em>${o.rep}</em>` : ''}</div>`).join('');
    const labs = links.map((L, i) => {
      if (L.a.mini && L.b.mini) return '';
      const p = port(L.a, 1), q = port(L.b, 0), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
      return `<span class="n8-cnt" data-c="${i}" style="left:${mx}px;top:${my}px">${fmt(L.n)} item${L.n === 1 ? '' : 's'}</span>`;
    }).join('');
    const side = ['M12 5v14M5 12h14', 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0', 'M12 3v12M7 8l5-5 5 5M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4']
      .map((d) => `<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></i>`).join('');
    return `<div class="n8-pin">
      <div class="n8-head"><p class="lab n8-k">(Brightline) The lead engine, built in n8n</p><h3 class="n8-t">Eight job boards in. An owner and a first email out, every weekday.</h3><p class="lab n8-sub">Scroll to run it. Counts are a sample day; no company or person is named.</p></div>
      <div class="n8-win" aria-label="An n8n workflow: scrape job boards, filter, remove duplicates, find the right contact, get contact details, then assign each lead to a rep and send the first email at the same time">
        <div class="n8-chrome"><span class="n8-dots"><i></i><i></i><i></i></span><span class="n8-tab on"><b class="n8-fav"></b>Hiring lead engine – n8n</span><span class="n8-tab">Leads · team sheet</span><span class="n8-tab sm">Mail campaigns</span></div>
        <div class="n8-urlbar"><span class="n8-navi">‹&nbsp; ›&nbsp; ↻</span><span class="n8-url">team.app.n8n.cloud/workflow/hiring-lead-engine</span></div>
        <div class="n8-app">
          <aside class="n8-side"><b class="n8-logo"><svg viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="6" cy="12" r="3.4"/><circle cx="20" cy="12" r="3.4"/><circle cx="34" cy="6" r="3.4"/><circle cx="34" cy="18" r="3.4"/><path d="M9.4 12h7.2M23.4 12c3 0 3.6-6 7.2-6M23.4 12c3 0 3.6 6 7.2 6"/></svg></b>${side}</aside>
          <div class="n8-main">
            <header class="n8-top"><p class="n8-crumb"><span>Personal</span><span>/</span><b>Hiring lead engine</b><em>+ Add tag</em></p><p class="n8-tabs"><span class="on">Editor</span><span>Executions</span><span>Evaluations</span></p><p class="n8-act"><span class="n8-active">Active<i></i></span><span class="n8-btn">Share</span><span class="n8-g">Saved</span></p></header>
            <div class="n8-canvas">
              <div class="n8-world" style="width:${WORLD.w}px;height:${WORLD.h}px">${st}<svg class="n8-svg" viewBox="0 0 ${WORLD.w} ${WORLD.h}" width="${WORLD.w}" height="${WORLD.h}">${ls}</svg>${labs}${ns}</div>
              <div class="n8-zoom"><i>⤢</i><i>+</i><i>−</i><i>↺</i></div>
              <div class="n8-run"><span class="n8-spin"></span><b>Test workflow</b></div>
              <div class="n8-done">✓ Workflow executed successfully · 158 leads assigned, 158 emails sent</div>
            </div>
            <div class="n8-logs"><p class="n8-lh"><b>Logs</b><span class="n8-tm">Not run yet</span></p><ol class="n8-lg"></ol></div>
          </div>
        </div>
      </div>
      <ol class="n8-steps lab">${STEPS.map(([s], i) => `<li data-s="${i}"><span>0${i + 1}</span>${s}</li>`).join('')}</ol>
    </div>`;
  }

  let el = null, world, canvas, nEls, lEls, cEls, runB, doneB, logOl, tmEl, stepEls, lastLog = '', lastState = '';
  function mount(afterRow) {
    if (!afterRow || el) return;
    el = document.createElement('li');
    el.className = 'xp-n8n';
    el.innerHTML = html();
    afterRow.after(el);
    world = el.querySelector('.n8-world'); canvas = el.querySelector('.n8-canvas');
    nEls = [...el.querySelectorAll('.n8-node')]; lEls = [...el.querySelectorAll('.n8-ln')];
    cEls = new Map([...el.querySelectorAll('.n8-cnt')].map((c) => [+c.dataset.c, c]));
    runB = el.querySelector('.n8-run b'); doneB = el.querySelector('.n8-done'); logOl = el.querySelector('.n8-lg'); tmEl = el.querySelector('.n8-tm');
    stepEls = [...el.querySelectorAll('.n8-steps li')];
    return el;
  }

  const stateOf = (o, p) => (p >= o.t ? 2 : p >= o.t - 0.03 ? 1 : 0);
  function camAt(p, cw, ch) {
    const fit = Math.min(cw / (WORLD.w + 80), ch / (WORLD.h + 60));
    const narrow = Math.pow(clamp(cw / 1130, 0.3, 1), 0.55);
    let i = 0; while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++;
    const A = CAM[i], B = CAM[i + 1], t = ss(clamp((p - A[0]) / (B[0] - A[0] || 1)));
    const za = A[3] ? A[3] * narrow : fit, zb = B[3] ? B[3] * narrow : fit;
    return { x: A[1] + (B[1] - A[1]) * t, y: A[2] + (B[2] - A[2]) * t, z: za + (zb - za) * t };
  }

  // progress 0..1 through the block; returns whether it is on screen
  function update() {
    if (!el) return false;
    const H = innerHeight, r = el.getBoundingClientRect();
    const on = r.top < H * 0.72 && r.bottom > H * 0.3;
    if (r.bottom < -50 || r.top > H + 50) return false;
    const p = clamp(-r.top / Math.max(1, r.height - H) * 1.04 - 0.02);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    const c = camAt(p, cw, ch);
    world.style.transform = `translate3d(${(cw / 2 - c.x * c.z).toFixed(1)}px,${(ch / 2 - c.y * c.z).toFixed(1)}px,0) scale(${c.z.toFixed(4)})`;
    const key = Math.round(p * 400);
    if (key === lastState) return on;
    lastState = key;
    nodes.forEach((o, i) => { const s = stateOf(o, p); if (o._s !== s) { o._s = s; nEls[i].classList.toggle('run', s === 1); nEls[i].classList.toggle('done', s === 2); } });
    links.forEach((L, i) => {
      const s = stateOf(L.a, p) === 2 ? (stateOf(L.b, p) === 1 ? 'flow' : 'done') : '';
      if (L._s !== s) { L._s = s; lEls[i].setAttribute('class', `n8-ln ${s}`); cEls.get(i)?.classList.toggle('on', !!s); }
    });
    const running = p > 0.035 && p < 0.88, finished = p >= 0.88;
    runB.textContent = running ? 'Executing workflow' : 'Test workflow';
    runB.parentNode.classList.toggle('busy', running);
    doneB.classList.toggle('on', finished);
    // logs: the latest finished steps, newest first
    const fin = nodes.filter((o) => o.log && p >= o.t).sort((a, b) => b.t - a.t).slice(0, 4);
    const lg = fin.map((o) => o.log).join('|');
    if (lg !== lastLog) {
      lastLog = lg;
      logOl.innerHTML = fin.map((o, k) => `<li class="${k === 0 ? 'new' : ''}"><i>✓</i><b>${o.log}</b><span>${o.items ? `${fmt(o.items)} item${o.items === 1 ? '' : 's'}` : '1 item'}</span><em>${(0.2 + ((o.t * 97) % 1.4)).toFixed(1)}s</em></li>`).join('');
    }
    tmEl.textContent = p < 0.035 ? 'Not run yet' : finished ? 'Succeeded in 41.6s' : `Running · ${(p / 0.88 * 41.6).toFixed(1)}s`;
    let cur = -1; STEPS.forEach(([, t], i) => { if (p >= t - 0.03) cur = i; });
    stepEls.forEach((s, i) => { s.classList.toggle('on', i === cur); s.classList.toggle('past', i < cur || finished); });
    return on;
  }
  return { mount, update };
})();
