/* Alex Morgan — portfolio v8. One loop, quiet motion, one accent. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const EMAIL = 'hello@example.com';
  const body = document.body;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* ================= data ================= */
  const LOGO = {
    c1: 'assets/logos/c1.svg', c2: 'assets/logos/c2.svg', c3: 'assets/logos/c3.svg',
    c4: 'assets/logos/c4.svg', c5: 'assets/logos/c5.svg',
  };
  const logoImg = (k, alt = '') => k === 'c1'
    ? `<span class="cd-word"><img src="${LOGO.c1}" alt="" width="52" height="52">Northwind</span>`
    : `<img src="${LOGO[k]}" alt="${esc(alt)}">`;

  // The work that orbits the photo. Every card opens a case study.
  const CARDS = [
    { k: 'proj', c: 'c-lt', key: 'lt', shot: 'lt', yr: '2025', foot: 'Ops<br>tracker' },
    { k: 'role', c: 'c-black', key: 'c1', logo: 'c1', yr: '2025', foot: 'Operations<br>lead' },
    { k: 'num', c: 'c-accent', key: 'c2', big: '350+', yr: '2025', foot: 'Positions closed<br>at Hirewell' },
    { k: 'sys', c: 'c-stone', key: 's1', mid: '40 min<br>to seconds', yr: '01', foot: 'Enrolment<br>automation' },
    { k: 'proj', c: 'c-cc', key: 'cc', shot: 'cc', yr: '2025', foot: 'Ops crash<br>course' },
    { k: 'role', c: 'c-white', key: 'c2', logo: 'c2', yr: '2023–25', foot: 'Growth<br>operations' },
    { k: 'sys', c: 'c-white', key: 's2', mini: 'kb', yr: '02', foot: 'At-risk<br>learners' },
    { k: 'num', c: 'c-black', key: 'c2', scr: 0, big: '~400', yr: '2023', foot: 'Companies<br>onboarded' },
    { k: 'proj', c: 'c-jp', key: 'jp', shot: 'jp', yr: '2025', foot: 'Job<br>portal' },
    { k: 'role', c: 'c-sand', key: 'c3', logo: 'c3', yr: '2022', foot: 'Team lead<br>in 3 months' },
    { k: 'sys', c: 'c-sand', key: 's3', mini: 'mt', yr: '03', foot: 'Batch<br>management' },
    { k: 'num', c: 'c-white', key: 'lt', big: '18', yr: '2025', foot: 'Modules in one<br>tracker' },
    { k: 'proj', c: 'c-bk', key: 'bk', shot: 'bk', yr: '2025', foot: 'Cabin<br>booking' },
    { k: 'role', c: 'c-white', key: 'c4', logo: 'c4', yr: '2021', foot: 'Sales and<br>retention' },
    { k: 'sys', c: 'c-black', key: 's4', ui: true, yr: '04', foot: 'Role-based<br>views' },
    { k: 'role', c: 'c-sand', key: 'c5', logo: 'c5', yr: '2020', foot: 'Decks and<br>data visuals' },
  ];
  const KIND = { proj: 'Project', role: 'Role', num: 'Number', sys: 'System' };

  const STOPS = [
    { co: 'Northwind', logo: 'c1', key: 'c1', when: 'May 2025 – Present', kind: 'Now · hybrid, London', role: 'Operations Lead', stat: ['18', 'modules in the Ops Tracker I built'], pts: ['Workflows, automations and AI-powered operations tools.', 'Built the in-house At-Risk Learner Management System.'] },
    { co: 'Brightline', logo: 'c2', key: 'c2', scr: 2, when: 'Jul 2024 – May 2025', kind: 'Stop 4 of 4 at Brightline', role: 'Associate Manager, Growth', stat: ['350+', 'positions closed at Hirewell'], pts: ['Ran funnels with stakeholders and partnered with performance marketing agencies.', 'Built the n8n lead engine. A 6-member team measured on people placed.'] },
    { co: 'Brightline', logo: 'c2', key: 'c2', scr: 1, when: 'Dec 2023 – Jul 2024', kind: 'Stop 3 of 4 at Brightline', role: 'Sales Operations Management', stat: ['SOPs', 'that shortened conversion timelines'], pts: ['Owned the backend funnel: qualification, onboarding, handovers.'] },
    { co: 'Brightline', logo: 'c2', key: 'c2', scr: 3, when: 'Jul 2023 – Dec 2023', kind: 'Stop 2 of 4 at Brightline', role: 'Assistant Manager', stat: null, pts: ['Moved partly into operations: SOPs and scrapers.', 'Legal documentation and accounting coordination.', 'Compliance and people processes with function heads.'] },
    { co: 'Brightline', logo: 'c2', key: 'c2', scr: 0, when: 'Jan 2023 – Jun 2023', kind: 'Stop 1 of 4 at Brightline', role: 'Corporate Partnerships', stat: ['~400', 'unique companies onboarded'], pts: ['Placement partnerships and presales with companies hiring for tech roles.', 'Outreach with MEV, Snov.ai and Lusha.'] },
    { co: 'Kitepoint', logo: 'c3', key: 'c3', when: 'Jan 2022 – Dec 2022', kind: 'Sales, then team lead', role: 'Business Development to Team Lead', stat: ['120%', 'of target, leading a team of six'], pts: ['Pitched internship partnerships and tech courses to colleges.', 'Team lead in three months. Top Performer of the Month, March 2022.'] },
    { co: 'Juniper Goods', logo: 'c4', key: 'c4', when: 'Jan 2021 – Jan 2022', kind: 'On-site, London', role: 'Business Development Associate', stat: ['Top 3', 'on the sales numbers, most months'], pts: ['Customer retention, abandoned-cart calls and upselling.', 'My first job after moving to London.'] },
    { co: 'Gigloft', logo: 'c5', key: 'c5', when: 'Jan 2020 – Feb 2021', kind: 'Freelance · remote', role: 'Presentation and Data Consultant', stat: ['14 mos', 'of client decks and data visuals'], pts: ['A side hustle: presentations and design work, sold through my own gigs.', 'Canva, PowerPoint and editing. A steady side income earned.'] },
  ];

  const SKILLS = [
    ['Operations and systems', ['Operations management', 'Workflow design', 'SOPs and process frameworks', 'Role-based access and dashboards', 'KPIs and KRAs', 'Resource planning', 'Escalation management']],
    ['Automation and tools', ['Power Automate', 'AWS Pinpoint', 'FreshSales', 'CRM systems', 'AI-driven process design', 'MEV', 'Snov.ai', 'Lusha']],
    ['Growth and sales', ['Business growth', 'Business development', 'Sales enablement', 'Cold outreach', 'Strategic partnerships', 'Negotiation', 'Presales and live demos']],
    ['People and admin', ['People management', 'Department management', 'Growth management', 'Admin processes', 'Legal and accounting coordination']],
    ['Communication', ['Presentation skills', 'PowerPoint', 'Windows Presentation Foundation', 'Visual communication', 'Market research']],
  ];

  const SYS = [
    { n: '01', key: 's1', tag: 'Power Automate + LMS', name: 'Enrolment automation', d: 'Enrolment, onboarding, batch allocation and LMS user creation went from about 40 minutes per learner to 1 to 10 seconds.' },
    { n: '02', key: 's2', tag: 'AI + rules', name: 'At-risk learners', d: 'Flags learners early, then tracks each case through escalation, re-escalation and resolution.' },
    { n: '03', key: 's3', tag: 'Scheduling', name: 'Batch management', d: 'Matches instructors to batches by module, language and time slot, and forecasts a hire when nobody fits.' },
    { n: '04', key: 's4', tag: 'Access control', name: 'Role-based views', d: 'One Ops Tracker, six roles. Each team sees what it needs, and contact details stay masked for everyone else.' },
  ];
  const J = window.PFCases;

  /* ================= sound ================= */
  const Sound = (() => {
    // Music and sound effects switch separately. A visitor's own "off" is remembered across visits.
    let ctx = null, master, sfx, mus, on = false, fx = false, nbuf = null;
    const pref = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
    const keep = (k, v) => { try { v ? localStorage.removeItem(k) : localStorage.setItem(k, 'off'); } catch { /* private mode */ } };
    let userOff = pref('pf-music') === 'off', fxOff = pref('pf-fx') === 'off';
    let trackBuf = null, trackLoading = null, trackNext = 0, trackSrcs = [], timer = 0;
    const XF = 2.5, MUS = 0.4;   // the music sits 20% lower than it first did
    const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98]; // C major, to sit with the theme
    function wake() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfx = ctx.createGain(); sfx.gain.value = 1.2; sfx.connect(master);   // effects 20% louder than they first were
      mus = ctx.createGain(); mus.gain.value = 0.0001; mus.connect(master);
    }
    const noise = () => {
      if (nbuf) return nbuf;
      nbuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return nbuf;
    };
    function blip(f, t = 0, dur = 0.12, vol = 0.035) {
      if (!fx || !ctx) return;
      const t0 = ctx.currentTime + t, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(sfx); o.start(t0); o.stop(t0 + dur + 0.02);
    }
    function tick(vol = 0.02) {
      if (!fx || !ctx) return;
      const t0 = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise(); f.type = 'highpass'; f.frequency.value = 4500;
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.022);
      s.connect(f).connect(g).connect(sfx); s.start(t0, Math.random() * 0.4); s.stop(t0 + 0.035);
    }
    function air(up) {
      if (!fx || !ctx) return;
      const t0 = ctx.currentTime, d = 0.45, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise(); f.type = 'bandpass'; f.Q.value = 1.1;
      f.frequency.setValueAtTime(up ? 480 : 2300, t0); f.frequency.exponentialRampToValueAtTime(up ? 2400 : 460, t0 + d);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      s.connect(f).connect(g).connect(sfx); s.start(t0); s.stop(t0 + d + 0.02);
    }
    function thump() {
      if (!fx || !ctx) return;
      const t0 = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(140, t0); o.frequency.exponentialRampToValueAtTime(52, t0 + 0.12);
      g.gain.setValueAtTime(0.09, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      o.connect(g).connect(sfx); o.start(t0); o.stop(t0 + 0.18);
    }
    function glitch(v) {
      if (!fx || !ctx) return;
      const t0 = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(), n = 3 + Math.floor(Math.random() * 3), st = 0.017, vol = 0.008 + 0.012 * v;
      o.type = 'square'; f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 0.7;
      for (let i = 0; i < n; i++) o.frequency.setValueAtTime(260 + Math.random() * 2400, t0 + i * st);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.004);
      g.gain.setValueAtTime(vol, t0 + n * st - 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + n * st);
      o.connect(f).connect(g).connect(sfx); o.start(t0); o.stop(t0 + n * st + 0.02);
      tick(0.01 + 0.01 * v);
    }
    function loadTrack() {
      if (trackBuf) return Promise.resolve(trackBuf);
      if (!trackLoading) trackLoading = fetch('assets/music/theme.mp3').then((r) => r.arrayBuffer()).then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej))).then((b) => (trackBuf = b));
      return trackLoading;
    }
    function playAt(t) {
      const src = ctx.createBufferSource(), g = ctx.createGain(), D = trackBuf.duration;
      src.buffer = trackBuf; src.connect(g).connect(mus);
      g.gain.setValueAtTime(1, t); g.gain.setValueAtTime(1, t + D - XF); g.gain.linearRampToValueAtTime(0.0001, t + D);
      src.start(t); src.stop(t + D + 0.05); trackSrcs.push(src);
      src.onended = () => { trackSrcs = trackSrcs.filter((x) => x !== src); };
      trackNext = t + D - XF;
    }
    const schedule = () => { if (trackBuf && on && ctx.currentTime > trackNext - 1) playAt(Math.max(trackNext, ctx.currentTime + 0.05)); };
    function startTrack() {
      clearInterval(timer);
      loadTrack().then(() => { if (!on) return; if (!trackSrcs.length) trackNext = ctx.currentTime + 0.05; schedule(); timer = setInterval(schedule, 250); }).catch(() => {});
    }
    function stopTrack() { clearInterval(timer); trackSrcs.forEach((x) => { try { x.stop(); } catch (e) { /* already stopped */ } }); trackSrcs = []; trackNext = 0; }
    const btn = $('#snd'), fxBtn = $('#sfx');
    const paintOne = (b, v, name) => { b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', `${name} ${v ? 'on' : 'off'}`); $('.snd-s', b).textContent = v ? 'on' : 'off'; };
    const paint = () => { paintOne(btn, on, 'Music'); paintOne(fxBtn, fx, 'Sound effects'); };
    // music
    function set(v, byUser) {
      wake(); if (!ctx) return;
      on = v; if (byUser) { userOff = !v; keep('pf-music', v); }
      const t = ctx.currentTime;
      mus.gain.cancelScheduledValues(t); mus.gain.setValueAtTime(Math.max(0.0001, mus.gain.value), t);
      if (on) { startTrack(); mus.gain.exponentialRampToValueAtTime(MUS, t + 2.4); }
      else { mus.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); setTimeout(() => { if (!on) stopTrack(); }, 700); }
      paint();
    }
    // sound effects
    function setFx(v, byUser) {
      wake(); if (!ctx) return;
      fx = v; if (byUser) { fxOff = !v; keep('pf-fx', v); }
      if (fx) { blip(NOTES[2], 0, 0.12, 0.04); blip(NOTES[5], 0.07, 0.2, 0.04); }
      paint();
    }
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(!on, true); });
    fxBtn.addEventListener('click', (e) => { e.stopPropagation(); setFx(!fx, true); });
    document.addEventListener('visibilitychange', () => { if (!mus || !on) return; mus.gain.setTargetAtTime(document.hidden ? 0.0001 : MUS, ctx.currentTime, 0.2); });
    paint();
    return {
      set, setFx, isOn: () => on || fx, userOff: () => userOff, fxOff: () => fxOff,
      hover: () => tick(0.018),
      note: (i) => blip(NOTES[((i % NOTES.length) + NOTES.length) % NOTES.length], 0, 0.16, 0.026),
      click: () => { thump(); tick(0.025); },
      open: () => { air(true); blip(NOTES[5], 0.06, 0.32, 0.026); },
      close: () => air(false),
      pick: () => { blip(NOTES[2], 0, 0.1, 0.03); blip(NOTES[3], 0.07, 0.16, 0.03); },
      glitch,
    };
  })();

  window.PFSound = Sound;   // the experience pages play the same blips

  // First tap anywhere turns the sound on, unless it was switched off on purpose.
  let primed = false;
  addEventListener('pointerdown', (e) => {
    if (primed || body.classList.contains('is-loading')) return;
    primed = true;
    // whichever switch was tapped handles itself; the other comes on unless the visitor turned it off before
    if (!e.target.closest('#snd') && !Sound.userOff()) Sound.set(true);
    if (!e.target.closest('#sfx') && !Sound.fxOff()) Sound.setFx(true);
  }, true);

  /* ================= small UI ================= */
  const toast = $('#toast'); let toastT = 0;
  function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 2200); }
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    Sound.click();
    try { await navigator.clipboard.writeText(EMAIL); say('Email copied. Talk soon.'); } catch { say(EMAIL); }
  }));

  // Clocks: London and the visitor's own time.
  const fmtA = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Europe/London' });
  const fmtB = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  function clocks() {
    const now = new Date();
    [[fmtA, 'clkA'], [fmtB, 'clkB']].forEach(([f, id]) => {
      const p = f.formatToParts(now), get = (t) => (p.find((x) => x.type === t) || {}).value || '';
      $('#' + id).textContent = `${get('hour')}:${get('minute')}`; $('#' + id + 'm').textContent = get('dayPeriod');
    });
  }
  clocks(); setInterval(clocks, 15000);

  // Lights off.
  const lights = $('#lights');
  function setLights(v, quiet) {
    const apply = () => {
      body.classList.toggle('dark', v); lights.setAttribute('aria-checked', v);
      $('meta[name="theme-color"]').setAttribute('content', v ? '#0c0c0d' : '#fbfbf9');
      try { localStorage.setItem('pf-lights', v ? 'off' : 'on'); } catch (e) { /* private mode */ }
    };
    if (quiet) { apply(); return; }
    // the new colours grow out of the switch in a circle (js/circle.js); without it, they just fade
    const circle = window.PFCircle?.(apply);
    if (circle === 'busy') return;
    if (!circle) apply();
    Sound.pick();
  }
  lights.addEventListener('click', () => setLights(!body.classList.contains('dark')));
  try { if (localStorage.getItem('pf-lights') === 'off') setLights(true, true); } catch (e) { /* private mode */ }

  // Menu and anchor links.
  const setMenu = (v) => { body.classList.toggle('menu-on', v); $('#burger').setAttribute('aria-expanded', v); $('#menu').setAttribute('aria-hidden', !v); };
  $('#burger').addEventListener('click', () => { setMenu(!body.classList.contains('menu-on')); Sound.click(); });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); const t = id === '#work' ? null : $(id);
    if (id.length < 2) return;
    e.preventDefault(); setMenu(false);
    const y = t ? t.getBoundingClientRect().top + scrollY : 0;
    scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }));

  // Hover ticks.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('a, button, .kit-cols li, .sys li, .co-row, .co-step');
    if (el && !el.contains(e.relatedTarget)) Sound.hover();
  });

  // Background grid, slightly bowed like a lens.
  const grid = $('#grid');
  function drawGrid() {
    const W = innerWidth, H = innerHeight, cols = W > 860 ? 6 : 3, pad = W > 860 ? 24 : 18, cw = (W - pad * 2) / cols;
    let d = '';
    for (let i = 1; i < cols; i++) { const x = pad + cw * i, bow = ((x - W / 2) / (W / 2)) * 16; d += `M${x.toFixed(1)} -20 Q${(x + bow).toFixed(1)} ${H / 2} ${x.toFixed(1)} ${H + 20} `; }
    [0.25, 0.5, 0.75].forEach((f) => { const y = H * f, bow = ((y - H / 2) / (H / 2)) * 22; d += `M-20 ${y.toFixed(1)} Q${W / 2} ${(y + bow).toFixed(1)} ${W + 20} ${y.toFixed(1)} `; });
    grid.setAttribute('viewBox', `0 0 ${W} ${H}`); grid.innerHTML = `<path d="${d}"/>`;
  }

  // Cursor label.
  const tip = $('#tip'); let tipTxt = '', tx = -200, ty = -200, tcx = -200, tcy = -200;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    const el = e.target.closest('[data-cur]');
    let txt = el ? el.dataset.cur : '';
    if (!txt && !primed && !Sound.isOn() && e.target.closest('.hero') && !e.target.closest('#portrait')) txt = 'Click anywhere for sound';
    if (txt !== tipTxt) { tipTxt = txt; if (txt) tip.textContent = txt; tip.classList.toggle('on', !!txt); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { tipTxt = ''; tip.classList.remove('on'); });

  /* ================= orbit ================= */
  const scene = $('#scene'), portrait = $('#portrait');
  const MINI = {
    lt: '<div class="cd-mini m-lt"><i class="sb"></i><div><div class="kp"><i></i><i></i><i></i></div><svg viewBox="0 0 60 22" preserveAspectRatio="none"><path d="M0 19 L10 15 L20 17 L30 10 L40 12 L50 5 L60 7"/></svg><div class="rw"><i></i><i></i><i></i></div></div></div>',
    cc: `<div class="cd-mini m-cc">${Array.from({ length: 30 }, (_, i) => `<i class="${i < 5 ? 'd' : i === 5 ? 'n' : ''}"></i>`).join('')}</div>`,
    jp: `<div class="cd-mini m-jp">${'<div class="jr"><i class="lg2"></i><span><i></i><i></i></span><b></b></div>'.repeat(3)}</div>`,
    bk: '<div class="cd-mini m-bk"><i class="f"></i><i class="k"></i><i class="f"></i><i class="s"></i><i class="k"></i><i class="f"></i><i></i></div>',
    kb: '<div class="cd-mini m-kb"><div><i></i><i></i><i></i></div><div><i></i><i class="a"></i></div><div><i></i></div></div>',
    mt: '<div class="cd-mini m-mt"><p><span><i style="width:100%"></i></span></p><p><span><i style="width:70%"></i></span></p><p><span><i style="width:50%"></i></span></p><p><span><i style="width:20%"></i></span></p></div>',
  };
  function cardHTML(c, i) {
    const k = `<div class="cd-k"><span>(${KIND[c.k]})</span><span>${c.yr}</span></div>`;
    const b = `<div class="cd-b"><span>${c.foot}</span><span>↗</span></div>`;
    if (c.logo) return `${k}<div class="cd-logo">${logoImg(c.logo)}</div>${b}`;
    if (c.big) return `${k}<div><div class="cd-big">${c.big}</div></div>${b}`;
    if (c.shot) return `${k}<div class="cd-shot"><div class="fit" data-w="820" data-h="620"><div class="fit-in" inert>${J.still(c.shot, 0).replace('class="ui-win ', 'class="ui-win lite ')}</div></div></div>${b}`;
    if (c.mini) return `${k}${MINI[c.mini]}${b}`;
    if (c.mid) return `${k}<div class="cd-mid">${c.mid}</div>${b}`;
    const w = [72, 100, 56, 88, 40, 64][i % 6];
    return `${k}<div class="cd-ui"><i class="a" style="width:${w}%"></i><i></i><i style="width:82%"></i><i></i><i style="width:46%"></i><i style="width:70%"></i></div>${b}`;
  }
  const cards = CARDS.map((c, i) => {
    const el = document.createElement('button');
    const title = J.CASES[c.key].title;
    el.type = 'button'; el.className = `card ${c.c}`; el.dataset.cur = `Open · ${title.split(',')[0]}`;
    el.setAttribute('aria-label', `${title}. Open the case study`);
    el.innerHTML = cardHTML(c, i);
    scene.appendChild(el);
    const o = { el, c, i, base: i * 2.39996, h: (i + 0.5) / CARDS.length, wob: Math.random() * 6.28, hov: 0, fw: 1, op: 0 };
    el.addEventListener('pointerenter', () => { o.hover = true; Sound.note(i); });
    el.addEventListener('pointerleave', () => { o.hover = false; });
    el.addEventListener('click', () => Case.open(c.key, c.scr || 0));
    return o;
  });

  let filter = 'all';
  $$('#filters button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    Sound.pick();
  }));

  const Orbit = {
    enterT: -1, rot: 0, fall: 0, slow: 1, mx: 0, my: 0, smx: 0, smy: 0,
    enter() { this.enterT = performance.now(); },
    gl: [], visible: true, keep: [],
    measure() {
      const pin = $('.hero-pin').getBoundingClientRect();
      this.keep = ['.hero-id', '.clients', '.filters', '.hero-hint'].map((q) => $(q)).filter((e) => e && e.offsetWidth).map((e) => {
        const r = e.getBoundingClientRect(); return { l: r.left - pin.left - 8, r: r.right - pin.left + 8, t: r.top - pin.top - 8, b: r.bottom - pin.top + 8 };
      });
    },
    update(now, dt, sy) {
      const W = innerWidth, H = innerHeight, mobile = W <= 860;
      const heroH = $('#work').offsetHeight;
      this.visible = sy <= heroH + 50;
      if (!this.visible) return;                         // off-screen: skip the work
      const gl = this.gl; gl.length = 0;
      const anyHover = cards.some((o) => o.hover);
      this.slow = lerp(this.slow, anyHover ? 0.12 : 1, 0.08);
      const sp = reduced ? 0 : 1;
      this.rot += dt * 0.09 * this.slow * sp;
      this.fall += dt * 0.011 * this.slow * sp;
      this.smx = lerp(this.smx, this.mx, 0.05); this.smy = lerp(this.smy, this.my, 0.05);
      const scrollRot = (sy / H) * 1.25, scrollFall = (sy / H) * 0.32;
      const Rx = mobile ? W * 0.44 : Math.min(W * 0.335, 640), Rz = mobile ? 180 : Math.min(W * 0.24, 420);
      const span = H * 1.3, cw = cards[0].el.offsetWidth || 130, P = 1500;
      const pw = portrait.getBoundingClientRect().width;
      const e0 = this.enterT < 0 ? 0 : (now - this.enterT) / 1000;
      cards.forEach((o, i) => {
        const ei = this.enterT < 0 ? 0 : easeOut(clamp((e0 - 0.35 - i * 0.045) / 1.3));
        const th = o.base + this.rot + scrollRot;
        const rm = lerp(2.3, 1, ei);
        let x = Math.sin(th) * Rx * rm, z = Math.cos(th) * Rz * rm - (1 - ei) * 600;
        let hh = (((o.h - this.fall - scrollFall) % 1) + 1) % 1;            // 0..1, cards drift upward as you scroll down
        let y = (0.5 - hh) * span;
        x += this.smx * 26 * (1 + z / 600); y += this.smy * 18 * (1 + z / 600);
        // Project by hand (vanishing point at 50% / 42%) so layering never depends on the browser's 3D sorting.
        const zz = z + o.hov * 60, s = P / (P - zz), vy = H * 0.08;
        const xs = x * s, yo = (y + vy) * s - vy, ys = H * 0.5 + yo;
        // Never in front of the face: front cards fade out while they cross the photo.
        let clear = 1;
        if (z > -60) {
          clear = sstep(pw * 0.34, pw * 0.5 + cw * 0.5, Math.abs(xs));
        }
        const edge = 1 - sstep(H * 0.36, H * 0.6, Math.abs(ys - H * 0.5));
        // keep the name, the client logos, the filters and the hint readable: cards fade as they cross them
        let keep = 1;
        if (this.keep.length) {
          const hw = cw * s * 0.5 + 6, hh = cw * 0.667 * s + 6, cx0 = W * 0.5 + xs;
          for (const k of this.keep) {
            const ix = Math.min(cx0 + hw, k.r) - Math.max(cx0 - hw, k.l), iy = Math.min(ys + hh, k.b) - Math.max(ys - hh, k.t);
            if (ix > 0 && iy > 0) keep = Math.min(keep, 1 - sstep(0.015, 0.22, (ix * iy) / (4 * hw * hh)));
          }
        }
        const depth = lerp(0.5, 1, (z / Rz + 1) / 2);
        const on = filter === 'all' || filter === o.c.k;
        o.fw = lerp(o.fw, on ? 1 : 0, 0.1);
        o.hov = lerp(o.hov, o.hover ? 1 : 0, 0.18);
        const op = clear * edge * keep * depth * lerp(0.1, 1, o.fw) * ei;
        const sc = lerp(0.84, 1, o.fw) * (1 + o.hov * 0.08);
        const ry = -Math.sin(th) * 24 * (1 - o.hov), rz = Math.sin(now / 1000 * 0.6 + o.wob) * 4 * (1 - o.hov), rx = Math.cos(now / 1000 * 0.4 + o.wob) * 6;
        o.el.style.transform = `translate3d(${xs.toFixed(1)}px,${yo.toFixed(1)}px,0) scale(${(s * sc).toFixed(4)}) perspective(900px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        const D = Math.PI / 180;
        gl.push({ i, x: xs, y: yo, w: cw, h: cw * 4 / 3, scale: s * sc, rx: rx * D, ry: ry * D, rz: rz * D, op, z: zz });
        const zi = Math.round(1000 + zz); if (zi !== o.zi) { o.zi = zi; o.el.style.zIndex = zi; }
        if (Math.abs(op - o.op) > 0.004) { o.op = op; o.el.style.opacity = op.toFixed(3); o.el.style.pointerEvents = op < 0.3 ? 'none' : ''; }
      });
    },
  };
  addEventListener('pointermove', (e) => { Orbit.mx = e.clientX / innerWidth - 0.5; Orbit.my = e.clientY / innerHeight - 0.5; }, { passive: true });

  // Rotating client logos, three at a time.
  const LOGOS = [
    `<img src="${LOGO.c1}" alt="" width="52" height="52" style="height:18px"><span class="tw">NORTHWIND</span>`,
    `<img src="${LOGO.c2}" alt="Brightline" width="178" height="80" style="height:22px">`,
    `<img src="${LOGO.c3}" alt="Kitepoint" width="212" height="44" style="height:17px">`,
    `<span class="tw">HIREWELL</span>`,
    `<img src="${LOGO.c4}" alt="Juniper Goods" width="315" height="164" style="height:30px">`,
    `<img src="${LOGO.c5}" alt="Gigloft" width="120" height="36" style="height:19px">`,
  ];
  const logoUl = $('#logos'); let logoSet = 0;
  logoUl.innerHTML = [0, 1, 2].map((k) => `<li>${LOGOS[k]}</li>`).join('');
  setInterval(() => {
    if (document.hidden) return;
    logoSet = (logoSet + 1) % 2;
    $$('li', logoUl).forEach((li, k) => {
      setTimeout(() => {
        li.classList.add('out');
        setTimeout(() => {
          li.innerHTML = LOGOS[logoSet * 3 + k]; li.classList.remove('out'); li.classList.add('pre');
          void li.offsetWidth; li.classList.remove('pre');
        }, 480);
      }, k * 90);
    });
  }, 3200);

  /* ================= case study ================= */
  const Case = (() => {
    const el = $('#case'), sc = $('#csScroll'); let cur = null, last = null, swapT = 0;
    function fill(key, scr) {
      const c = J.CASES[key], n = J.ORDER.indexOf(key), nk = J.ORDER[(n + 1) % J.ORDER.length];
      $('#csN').textContent = String(n + 1).padStart(2, '0');
      $('#csTot').textContent = J.ORDER.length;
      $('#csK').textContent = c.k;
      $('#csKick').textContent = `(${c.k}) ${c.meta[0][1]}`;
      $('#csT').textContent = c.title;
      $('#csLine').textContent = c.line;
      $('#csMeta').innerHTML = c.meta.map(([k, v]) => `<div><dt class="g">(${esc(k)})</dt><dd>${esc(v)}</dd></div>`).join('');
      // a role opens as that company's own page (js/chapters.js); projects and systems keep the shared layout
      const co = !!window.PFChapters?.has(key), cw = $('#csCo');
      el.classList.toggle('co-on', co);
      if (co) { el.dataset.co = key; cw.innerHTML = PFChapters.render(key); PFChapters.bind(cw, key, scr || 0, (node, s) => J.mount(node, key, s, (k) => go(k))); }
      else { delete el.dataset.co; cw.innerHTML = ''; J.mount($('#csWin'), key, scr || 0, (k) => go(k)); }
      $('#csStats').innerHTML = c.stats.map(([b, l]) => `<div><b>${esc(b)}</b><p class="lab">${esc(l)}</p></div>`).join('');
      $('#csHow').innerHTML = c.how.map((h) => `<li>${esc(h)}</li>`).join('');
      $('#csNextT').textContent = J.CASES[nk].title; $('#csTease').dataset.next = nk;
      sc.scrollTop = 0;
    }
    function open(key, scr) {
      if (!J.CASES[key]) return;
      if (cur) return go(key, scr);
      last = document.activeElement; cur = key; fill(key, scr);
      el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); body.classList.add('case-on');
      tip.classList.remove('on'); tipTxt = '';
      Sound.open();
      setTimeout(() => $('[data-cclose]', el).focus({ preventScroll: true }), 80);
    }
    function go(key, scr) {
      if (!J.CASES[key] || key === cur) return;
      cur = key; sc.classList.add('swap'); clearTimeout(swapT);
      swapT = setTimeout(() => { fill(key, scr); sc.classList.remove('swap'); }, 280);
      Sound.note(J.ORDER.indexOf(key));
    }
    const step = (d) => { const n = J.ORDER.indexOf(cur); go(J.ORDER[(n + d + J.ORDER.length) % J.ORDER.length]); };
    function close() {
      if (!cur) return; cur = null;
      el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); body.classList.remove('case-on');
      Sound.close(); last?.focus?.({ preventScroll: true });
    }
    $$('[data-cclose]', el).forEach((b) => b.addEventListener('click', close));
    $('#csPrev').addEventListener('click', () => step(-1));
    $('#csNext').addEventListener('click', () => step(1));
    $('#csTease').addEventListener('click', (e) => go(e.currentTarget.dataset.next));
    el.addEventListener('ui:screen', () => Sound.pick());
    // the links inside a company page to the work done there
    $('#csCo').addEventListener('click', (e) => { const t = e.target.closest('[data-case]'); if (t && !t.closest('.ui-win')) go(t.dataset.case); });
    $('#csCo').addEventListener('keydown', (e) => { const t = e.target.closest('[role="button"][data-case]'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); go(t.dataset.case); } });
    el.addEventListener('click', (e) => { if (e.target.closest('.ui-main button, .ui-main input')) Sound.click(); });
    addEventListener('keydown', (e) => {
      if (!cur) return;
      if (e.key === 'Escape') close();
      else if (!e.target.closest('input, textarea') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) step(e.key === 'ArrowRight' ? 1 : -1);
    });
    return { open, close, go, isOpen: () => !!cur };
  })();

  // Anything outside the overlay with data-case opens that case.
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-case]');
    if (!t || t.closest('#case') || t.closest('.card')) return;
    Case.open(t.dataset.case, +t.dataset.scr || 0);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest('[role="button"][data-case]');
    if (!t) return;
    e.preventDefault(); Case.open(t.dataset.case, +t.dataset.scr || 0);
  });

  /* ================= scaled stills ================= */
  const fitRO = new ResizeObserver((ents) => ents.forEach((en) => fitOne(en.target)));
  function fitOne(f) { f.style.setProperty('--s', (f.clientWidth / +f.dataset.w).toFixed(4)); }
  function addFits(root = document) {
    $$('.fit', root).forEach((f) => {
      if (f._fit) return fitOne(f);
      f._fit = 1; const w = +f.dataset.w, h = +f.dataset.h, inn = f.firstElementChild;
      f.style.aspectRatio = `${w} / ${h}`; inn.style.width = w + 'px'; inn.style.height = h + 'px';
      fitRO.observe(f); fitOne(f);
    });
  }

  /* ================= selected work ================= */
  const WORKS = ['lt', 'cc', 'jp', 'bk'];
  $('#wkGrid').innerHTML = WORKS.map((k, i) => {
    const c = J.CASES[k];
    return `<div class="wk-tile" role="button" tabindex="0" data-case="${k}" data-cur="Open case · ${esc(c.title)}" aria-label="${esc(c.title)}. Open the case study">
      <div class="wk-shot t${i}"><p class="wk-idx lab">(0${i + 1}) ${esc(c.url.split(' ')[0])}</p><div class="fit" data-w="1180" data-h="800"><div class="fit-in" inert>${J.still(k, 0)}</div></div></div>
      <div class="wk-meta"><p class="lab g">(0${i + 1}) Project · Northwind · ${c.screens.length} screens</p><p class="lab wk-o">Open case ↗</p><h3 class="wk-t">${esc(c.title)}</h3><p class="lab g wk-l">${esc(c.line)}</p></div>
    </div>`;
  }).join('');
  // The tools run on their own: while a tile is on screen, a small cursor walks its menu and opens one
  // screen after another, like someone using it. Hovering takes over and flips through faster.
  const tiles = $$('.wk-tile').map((t, ti) => {
    const key = t.dataset.case, c = J.CASES[key], n = c.screens.length, shot = $('.wk-shot', t), inn = $('.fit-in', t), idx = $('.wk-idx', t);
    const base = idx.textContent;
    const cur = document.createElement('span'); cur.className = 'wk-cur'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<svg viewBox="0 0 20 22"><path d="M3 2.2v15.6l4.2-4 2.9 6.6 2.6-1.1-2.9-6.5h5.9z"/></svg><i></i>';
    shot.appendChild(cur);
    let k = 0, seen = false, hover = false, tm = 0, fast = 0;
    const at = (x, y) => { cur.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`; };
    const show = (i) => {
      k = i; inn.innerHTML = J.still(key, i); $('.ui-main', inn)?.classList.add('in');
      idx.textContent = `${base} · ${c.screens[i].name}`;
    };
    const rest = () => { const w = shot.clientWidth, h = shot.clientHeight; at(w * (0.45 + Math.random() * 0.35), h * (0.45 + Math.random() * 0.35)); };
    const step = () => {
      clearTimeout(tm);
      if (!seen || hover || document.hidden || body.classList.contains('case-on')) return;
      const next = (k + 1) % n, btn = $(`[data-scr="${next}"]`, inn);
      if (btn) {
        const a = shot.getBoundingClientRect(), b = btn.getBoundingClientRect();
        at(b.left - a.left + Math.min(b.width * 0.3, 26), b.top - a.top + b.height * 0.55);
      }
      tm = setTimeout(() => {
        cur.classList.toggle('tap', false); void cur.offsetWidth; cur.classList.toggle('tap', true);
        tm = setTimeout(() => { show(next); tm = setTimeout(() => { rest(); tm = setTimeout(step, 1900); }, 520); }, 160);
      }, 900);
    };
    const play = (v) => {
      if (v === seen) return; seen = v; t.classList.toggle('auto', v && !hover);
      clearTimeout(tm);
      if (v) { rest(); tm = setTimeout(step, 900 + ti * 450); }
    };
    t.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      hover = true; clearTimeout(tm); t.classList.toggle('auto', false);
      clearInterval(fast); fast = setInterval(() => { show((k + 1) % n); Sound.hover(); }, 1300);
    });
    t.addEventListener('pointerleave', () => {
      if (!hover) return;
      hover = false; clearInterval(fast);
      if (seen) { t.classList.toggle('auto', true); rest(); tm = setTimeout(step, 1400); }
    });
    return { t, shot, play };
  });
  if (!reduced) {
    const wio = new IntersectionObserver((ents) => ents.forEach((en) => tiles.find((x) => x.t === en.target)?.play(en.isIntersecting)), { threshold: 0.35 });
    tiles.forEach((x) => wio.observe(x.t));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tiles.forEach((x) => { if (x.t.classList.contains('auto')) { x.play(false); x.play(true); } }); });
  }
  // and they drift a little against the scroll, so the screens sit at a different depth from the page
  function updateWorks() {
    if (reduced) return;
    const H = innerHeight;
    for (const x of tiles) {
      const r = x.shot.getBoundingClientRect();
      if (r.bottom < -50 || r.top > H + 50) continue;
      const p = clamp((r.top + r.height / 2) / H, -0.2, 1.2) - 0.5;
      x.shot.style.setProperty('--py', `${(p * 7).toFixed(2)}%`);
    }
  }

  /* ================= spreadsheet to system ================= */
  const L = J.L;
  $('#s2sSheet').innerHTML = J.sheet('Learner_Master_v7 (shared)', ['Learner', 'Batch', 'Counsellor', 'LMS', 'Fee', 'Attendance', 'Last call', 'Notes'], [
    [L(14), 'B-07', 'Counsellor A', '!pending', 'Paid?', '94%', '–', '#sales says paid'],
    [L(15), 'B-09', '?–', '?duplicate', 'EMI', '61%', '3 weeks ago', ''],
    [L(16), '?', 'Counsellor C', '!pending', '?', '88%', '–', '#who owns this'],
    [L(17), 'B-11', 'Counsellor D', 'done', 'Due', '?0%', '–', '#never joined?'],
    [L(18), '?', '–', '?failed', 'Due', '72%', '–', '#retry tomorrow'],
    [L(19), 'B-12', 'Counsellor B', '!pending', 'Paid', '79%', '?–', ''],
    [L(20), 'B-11', 'Counsellor C', 'done', 'Paid', '90%', 'Mon', ''],
    [L(21), 'B-12', '?–', '!pending', '?', '41%', '–', '#call?'],
    [L(22), 'B-07', 'Counsellor A', 'done', 'Paid', '85%', 'Fri', ''],
  ], '=IFERROR(VLOOKUP(A4, LMS_export!A:C, 3, FALSE), "check with ops")');
  $('#s2sApp').innerHTML = J.still('lt', 0);
  const s2s = $('#s2s');
  function updateS2S() {
    const r = s2s.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -100 || r.top > H + 100) return;
    s2s.style.setProperty('--p', (reduced ? 1 : easeOut(clamp((H * 0.9 - r.top) / (H * 0.75)))).toFixed(3));
  }

  /* ================= words ================= */
  const words = [];
  $$('[data-words]').forEach((el) => {
    const lines = $$('.ln', el); (lines.length ? lines : [el]).forEach((ln) => {
      const parts = ln.textContent.trim().split(/\s+/);
      ln.innerHTML = parts.map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
      $$('.w', ln).forEach((w, k) => words.push({ el: w, k, top: 0, v: -1 }));
    });
  });
  function measureWords() { words.forEach((w) => { w.el.style.transform = 'none'; }); words.forEach((w) => { w.top = w.el.getBoundingClientRect().top + scrollY; }); words.forEach((w) => { w.v = -1; }); }
  function updateWords(sy) {
    const H = innerHeight;
    for (const w of words) {
      const y = w.top - sy;
      const enter = clamp((H * 0.93 - y - w.k * H * 0.012) / (H * 0.18));
      const exit = clamp((y + H * 0.02) / (H * 0.11));
      const v = reduced ? 1 : easeOut(Math.min(enter, exit));
      if (Math.abs(v - w.v) < 0.004) continue;
      w.v = v;
      const s = w.el.style;
      s.opacity = v.toFixed(3);
      s.transform = v > 0.995 ? 'none' : `translate3d(0,${((1 - v) * 0.4).toFixed(3)}em,0)`;
      if (fine) s.filter = v > 0.995 ? 'none' : `blur(${((1 - v) * 9).toFixed(2)}px)`;
    }
  }

  /* ================= process, numbers ================= */
  const steps = $$('.step'), aboutFig = $('.about-fig'), about = $('#about');
  function updateProcess() {
    const H = innerHeight;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const p = reduced ? 1 : clamp((H * 0.92 - r.top - i * H * 0.04) / (H * 0.38));
      s.style.setProperty('--p', easeOut(p).toFixed(3));
    });
    const ra = about.getBoundingClientRect();
    aboutFig.style.setProperty('--p', clamp((H - ra.top) / (ra.height * 0.9)).toFixed(3));
  }
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    if (en.target.id === 'ba') { en.target.classList.add('on'); return; }
    const b = en.target, to = +b.dataset.to, pre = b.dataset.pre || '', suf = b.dataset.suf || '', t0 = performance.now(), D = reduced ? 1 : 1700;
    const run = (t) => { const p = clamp((t - t0) / D), v = 1 - Math.pow(2, -10 * p); b.textContent = pre + Math.round(to * (p >= 1 ? 1 : v)) + suf; if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }), { threshold: 0.4 });
  $$('.num b').forEach((b) => io.observe(b)); io.observe($('#ba'));

  /* ================= systems ================= */
  const sysUl = $('#sys'), peek = $('#peek');
  const sysStill = (k) => `<div class="fit" data-w="1180" data-h="760"><div class="fit-in" inert>${J.still(k, k === 's1' ? 1 : 0)}</div></div>`;
  sysUl.innerHTML = SYS.map((s) => `<li role="button" tabindex="0" data-case="${s.key}" data-cur="Open case · ${esc(s.name)}" aria-label="${esc(s.name)}. Open the case study"><p class="sy-n lab"><span class="g">(${s.n})</span>&nbsp; ${esc(s.tag)}</p><h3 class="sy-name">${esc(s.name)}</h3><p class="sy-d lab">${esc(s.d)}</p><p class="sy-o lab">Open ↗</p><div class="sy-m">${innerWidth <= 860 ? sysStill(s.key) : ''}</div></li>`).join('');
  addFits(sysUl);
  let px = -400, py = -400, ptx = -400, pty = -400, peekOn = false;
  $$('li', sysUl).forEach((li, i) => li.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    peek.innerHTML = sysStill(SYS[i].key); addFits(peek); $('.fit', peek).style.setProperty('--r', `${(i % 2 ? 1 : -1) * (1.2 + Math.random() * 1.2)}deg`);
    if (!peekOn) { px = ptx; py = pty; }
    peekOn = true; peek.classList.add('on');
  }));
  sysUl.addEventListener('pointerleave', () => { peekOn = false; peek.classList.remove('on'); });
  addEventListener('pointermove', (e) => { ptx = e.clientX + 34; pty = e.clientY - 140; }, { passive: true });

  /* ================= experience ================= */
  const xpRows = $('#xpRows'), xpCard = $('#xpCard');
  xpRows.innerHTML = STOPS.map((s, i) => `<li class="xp-row" data-i="${i}" role="button" tabindex="0" data-case="${s.key}" data-scr="${s.scr || 0}" data-cur="Open case · ${esc(s.co)}"><div class="xr-l"><p class="xr-t">${esc(s.role)}</p><p class="xr-m lab">${esc(s.when)}</p></div><div class="xr-r"><p class="xr-t">${esc(s.co)}</p><p class="xr-m lab">${esc(s.kind)}</p></div></li>`).join('')
    + `<li class="xp-row" data-i="-1"><div class="xr-l"><p class="xr-t">Your team?</p><p class="xr-m lab">Next stop</p></div><div class="xr-r"><p class="xr-t"><a href="#contact" data-cur="Let's talk">Let's talk ↗</a></p><p class="xr-m lab">Operations, growth or systems</p></div></li>`;
  const rows = $$('.xp-row', xpRows); let xpOn = -2, xpSwapT = 0;
  window.PFN8N?.mount(rows[4]);                         // the n8n lead engine sits after the last Brightline stop
  function xpCardHTML(i) {
    if (i < 0) return `<div class="xc-h"><span>Next stop</span><span>Open now</span></div><p style="margin:0">On-site, hybrid or remote. If your team runs on spreadsheets and goodwill, I'd like to hear about it.</p>`;
    const s = STOPS[i];
    const lg = s.logo === 'c1' ? `<span style="display:flex;gap:6px;align-items:center"><img src="${LOGO.c1}" alt="" style="height:14px">Northwind</span>` : `<img src="${LOGO[s.logo]}" alt="${esc(s.co)}">`;
    return `<div class="xc-h">${lg}<span>${esc(s.when)}</span></div>${s.stat ? `<div class="xc-s"><b>${esc(s.stat[0])}</b><span>${esc(s.stat[1])}</span></div>` : ''}<ul>${s.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul><p class="xc-o">Click the row to open the work ↗</p>`;
  }
  $('a', rows[rows.length - 1]).addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: $('#contact').getBoundingClientRect().top + scrollY, behavior: reduced ? 'auto' : 'smooth' }); });
  let xpV = 0, n8On = false;
  const xpSec = $('#experience');
  function updateXp(scrollV = 0) {
    const H = innerHeight, W = innerWidth;
    if (W <= 860) return;
    const st = $('#xpStage').getBoundingClientRect();
    if (st.bottom < 0 || st.top > H) { xpV = 0; return; }
    // signed, smoothed scroll speed: up makes a C, down makes its mirror, still is a straight list
    xpV = lerp(xpV, reduced ? 0 : clamp(scrollV / 1600, -1, 1), 0.1);
    let best = -2, bd = 1e9;
    rows.forEach((r) => {
      const b = r.getBoundingClientRect(), c = b.top + b.height / 2;
      const d = (c - H * 0.46) / (H * 0.5);
      if (d < -1.6 || d > 1.6) return;
      const wv = reduced ? 0 : (1 - Math.min(1, d * d)) * 34;
      const bow = 1 - Math.min(1.6, d * d);              // 1 in the middle, below 0 past the edges
      const cx = xpV * 110 * bow;                        // middle rows travel furthest
      const rz = -xpV * 6 * clamp(d, -1.2, 1.2);         // each line leans along the curve
      r.style.setProperty('--wv', wv.toFixed(1));
      r.style.setProperty('--cx', cx.toFixed(1));
      r.style.setProperty('--rz', rz.toFixed(2));
      r.style.setProperty('--o', (0.5 + 0.5 * (1 - sstep(0.12, 0.75, Math.abs(d)))).toFixed(3));
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = +r.dataset.i; }
    });
    if (best !== xpOn) {
      xpOn = best; rows.forEach((r) => r.classList.toggle('on', +r.dataset.i === best));
      xpCard.classList.add('swap'); clearTimeout(xpSwapT);
      xpSwapT = setTimeout(() => { xpCard.innerHTML = xpCardHTML(best); xpCard.classList.remove('swap'); }, 220);
      if (best >= 0) Sound.note(7 - best);
    }
  }

  /* ================= toolkit ================= */
  $('#kit').innerHTML = SKILLS.map(([h, items]) => `<div><h3>(${esc(h)})</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');

  /* ================= tone + nav ================= */
  const sections = $$('main > section');
  const navMap = { work: '', about: 'about', selected: 'work', process: 'work', systems: 'work', experience: 'experience', toolkit: 'experience', contact: 'contact' };
  let lastTop = '', lastFoot = '', lastNav = '';
  function updateTone() {
    const H = innerHeight; let topT = 'light', footT = 'light', nav = '';
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= 34 && r.bottom > 34) topT = s.dataset.tone;
      if (r.top <= H - 26 && r.bottom > H - 26) footT = s.dataset.tone;
      if (r.top <= H * 0.4 && r.bottom > H * 0.4) nav = navMap[s.id] || '';
    }
    if (topT !== lastTop) { lastTop = topT; body.classList.toggle('top-accent', topT === 'accent'); }
    if (footT !== lastFoot) { lastFoot = footT; body.classList.toggle('foot-accent', footT === 'accent'); }
    if (nav !== lastNav) { lastNav = nav; $$('.nav a').forEach((a) => a.classList.toggle('on', a.dataset.s === nav)); }
  }

  /* ================= loop ================= */
  let sy = scrollY, last = performance.now(), psy = scrollY, scrollV = 0;
  const cue = $('#cue'), hooks = [], heroEl = $('#work'); let wasHero = null;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    sy = reduced ? scrollY : lerp(sy, scrollY, 0.13);
    if (Math.abs(sy - scrollY) < 0.2) sy = scrollY;
    scrollV = lerp(scrollV, (sy - psy) / Math.max(dt, 0.001), 0.25); psy = sy;
    if (Math.abs(scrollV) < 0.5) scrollV = 0;
    Orbit.update(now, dt, sy);
    for (const f of hooks) f(now, dt, sy, scrollV);
    updateWords(sy);
    updateProcess();
    updateS2S();
    updateWorks();
    updateXp(scrollV);
    const n8 = window.PFN8N?.update(); if (n8 !== n8On) { n8On = n8; xpSec.classList.toggle('n8n-on', !!n8); }
    updateTone();
    cue.classList.toggle('gone', scrollY > 40);
    const inHero = scrollY < heroEl.offsetHeight - innerHeight * 0.92; if (inHero !== wasHero) { wasHero = inHero; body.classList.toggle('in-hero', inHero); }
    tcx = lerp(tcx, tx, 0.24); tcy = lerp(tcy, ty, 0.24);
    tip.style.transform = `translate3d(${(tcx + 16).toFixed(1)}px,${(tcy + 18).toFixed(1)}px,0)`;
    if (peekOn || peek.classList.contains('on')) {
      px = lerp(px, ptx, 0.16); py = lerp(py, pty, 0.16);
      const pw = 430, x = Math.min(px, innerWidth - pw - 16), y = clamp(py, 70, innerHeight - 330);
      peek.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  }

  function layout() { drawGrid(); addFits(); measureWords(); Orbit.measure(); }
  let rT = 0;
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 120); });

  /* ================= intro ================= */
  function intro() {
    const n = $('#inN'), jobs = ['assets/portrait.webp', LOGO.c2, LOGO.c3]
      .map((src) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = src; }));
    jobs.push(document.fonts ? document.fonts.ready : Promise.resolve());
    let k = 0, target = 0, shown = 0, done = false; const t0 = performance.now(), MIN = reduced ? 300 : 1500;
    jobs.forEach((p) => p.then(() => { k++; target = k / jobs.length; }));
    const finish = () => {
      if (done) return; done = true; n.textContent = '100';
      setTimeout(() => {
        scrollTo(0, 0); layout();
        body.classList.add('is-in'); body.classList.remove('is-loading');
        Orbit.enter();
        setTimeout(() => window.heroGlitch?.burst(0.9), 1250);
        setTimeout(() => Orbit.measure(), 2300);
        setTimeout(() => $('#intro')?.remove(), 1600);
      }, 260);
    };
    const step = () => {
      const el = performance.now() - t0, goal = Math.min(target, el / MIN);
      shown += (goal - shown) * 0.14; if (goal >= 1 && shown > 0.992) shown = 1;
      n.textContent = String(Math.round(shown * 100));
      if (shown >= 1 || el > 6000) return finish();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  layout();
  requestAnimationFrame(frame);
  intro();
  window.SITE = { Sound, Orbit, Case, onFrame: (f) => hooks.push(f), scrollV: () => scrollV, wordsAt: (y) => updateWords(y), sy: () => sy };
})();
