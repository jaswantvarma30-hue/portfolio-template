/* Northwind, rebuilt around what I actually did there. Not the shared chapter template:
   1. Run the flow: press run and 20 learners race from the sales form to the LMS, beside a lane done by hand.
   2. The Ops Tracker, taken apart: an exploded 3D stack of its screens that opens as you scroll.
   3. What I built: the shared rows with a floating preview.
   4. Status board: split-flap readouts, like an operations control room.
   5. Ops console: type a question (or tap one) and the console answers.
   6. The floor: a 3D model of the real floor that plays the team lead moment as you scroll (js/floor.js).
   Every screen is sample data. */
(() => {
  'use strict';
  const J = () => window.PFCases;
  const snd = () => window.PFSound;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  const LAYERS = [
    ['Dashboard', 'Revenue and key metrics, one look'],
    ['Learners', 'Every batch and learner in view'],
    ['Calling', 'Built-in CRM: who to call first, scored on attendance and feedback'],
    ['Batches', 'Batches, schedules and hosts'],
    ['Performance', 'Incentives and team performance'],
    ['Roles', 'Each role sees only what it should'],
  ];
  const BOARD = [
    ['Enrolment', '40 MIN > 1-10 S', 'live'],
    ['Learner data', 'ONE TRACKER', 'live'],
    ['Growth', '40-50% MOM', 'up'],
    ['SOPs', 'WRITTEN FROM ZERO', 'ok'],
    ['Team', 'CSM ASSOC COACHES AI', 'ok'],
    ['Reports to', 'BUSINESS HEAD', 'ok'],
  ];
  const CMD = {
    help: () => 'Try: <b>week</b> · <b>team</b> · <b>built</b> · <b>tools</b> · <b>growth</b> · <b>enrol</b> · <b>proud</b> · <b>tracker</b> · <b>clear</b>',
    whoami: () => 'Operations Lead at Northwind · reports to the business head',
    week: () => ['Mon  check    data sanity: cross-check the numbers, find the gaps', 'Tue  fix      work through the gaps with the team', 'Wed  build    ad hoc requests, and new automations', 'Thu  align    stakeholders, new initiatives and products', 'Fri  present  action items for the business head'].join('\n'),
    team: () => 'A senior CSM, a senior associate and success coaches on execution, tickets, day-to-day operations and learner comms. Plus an AI engineer who builds with me.',
    built: () => 'Ops Tracker · enrolment automation · job portal · cabin booking · batch operations · the delivery pipeline · an ops crash course',
    tools: () => 'Power Automate · LMS API · Python scraping · AI tools · built-in CRM · SOPs',
    growth: () => '40–50% month-on-month growth, which the new operations helped support. Counts stay private.',
    enrol: () => 'About 40 minutes per learner by hand. Now 1 to 10 seconds each, even for 20 learners at once.',
    proud: () => 'Friday 6 March, 8:45 PM. Our team lead stepped out of a cabin and, in front of the whole floor: “Your effort isn’t going unnoticed. Good job.”',
    tracker: () => 'Opening the Ops Tracker…',
  };

  function render(c, h) {
    const { esc, pad2, secHead, bigLines, rowsHTML, heroTop } = h;
    const lane = (k, label, nodes, unit) => `<div class="tf-lane ${k}"><p class="tf-k lab"><span class="g">(${k === 'hand' ? 'A' : 'B'})</span> ${label}</p><div class="tf-track"><i class="tf-rail"></i>${nodes.map(([t, x], i) => `<span class="tf-node n${i}" style="--x:${x}"><i></i><em class="lab">${t}</em></span>`).join('')}<div class="tf-toks"></div></div><p class="tf-r lab"><b data-clock>${unit}</b><span data-done>0 of 20</span></p></div>`;
    return `<article class="co co-c1 ty-main tx">
      <header class="co-hero tx-hero">
        ${heroTop(c, 'c1')}
        <figure class="co-fig tf" data-cur="Run the flow">
          <div class="tf-head"><p class="lab"><span class="g">(Fig. 01)</span> Enrolment to LMS, 20 learners</p><button type="button" class="tf-go lab" data-run><i></i><span>Enrol 20 learners</span></button></div>
          ${lane('hand', 'By hand', [['Sales form', 0], ['Copy, check, create', 0.5], ['LMS', 1]], '00:00:00')}
          ${lane('flow', 'With the flow', [['Sales form', 0], ['Power Automate', 0.5], ['LMS API', 1]], '0.0 s')}
          <p class="tf-out lab" data-out>Press run. One lane is me before the flow, the other is the flow I built.</p>
        </figure>
      </header>

      <section class="co-walk">${secHead(1, 'What I walked into', c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>

      <section class="tx-ex">
        <div class="ex-pin" data-pin>
          <div class="ex-copy">
            <p class="lab g co-sl"><span>(02)</span> The Ops Tracker, taken apart</p>
            <h3 class="big co-big">${bigLines('One tracker instead of five sheets.')}</h3>
            <ol class="ex-list">${LAYERS.map(([t, d], i) => `<li data-i="${i}"><span class="lab g">(${pad2(i + 1)})</span><b>${t}</b><p class="lab">${esc(d)}</p></li>`).join('')}</ol>
            <button type="button" class="ex-open lab" data-case="lt" data-cur="Open case · Ops Tracker">Open the Ops Tracker ↗</button>
          </div>
          <div class="ex-stage" aria-hidden="true"><div class="ex-rig">${LAYERS.map((_, i) => `<div class="ex-l" style="--i:${i}"><div class="fit" data-w="1180" data-h="760"><div class="fit-in" inert>${J()?.still ? J().still('lt', i) : ''}</div></div><span class="ex-n lab">${pad2(i + 1)}</span></div>`).join('')}</div></div>
        </div>
      </section>

      <section class="co-did">${secHead(3, 'What I built', 'Built from zero, one system at a time.', 'Hover a row to preview it. Rows marked Open take you to the case.')}<ol class="co-rows">${rowsHTML(c)}</ol>${c.more ? `<p class="co-more"><span class="lab g">Also built here</span>${c.more.map(([k, t]) => `<button type="button" class="lab" data-case="${k}" data-cur="Open case · ${esc(t)}">${esc(t)} ↗</button>`).join('')}</p>` : ''}</section>

      <section class="tx-board">${secHead(4, 'Status board', 'Everything I run, at a glance.')}
        <div class="sb" role="table" aria-label="Status board">
          <div class="sb-top lab"><span>Northwind ops · status</span><span>London <b data-clk>--:--:--</b></span></div>
          ${BOARD.map(([k, v, st]) => `<div class="sb-row" role="row"><span class="sb-k lab" role="cell">${esc(k)}</span><span class="sb-v" role="cell" aria-label="${esc(v)}">${[...v].map((ch) => `<i data-c="${ch === ' ' ? '&nbsp;' : esc(ch)}">${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('')}</span><span class="sb-s lab ${st}" role="cell">${st === 'live' ? 'Live' : st === 'up' ? 'Up' : 'OK'}</span></div>`).join('')}
        </div>
      </section>

      <section class="tx-term">${secHead(5, 'Ops console', 'Ask me anything about the job.')}
        <div class="term" data-cur="Type a command">
          <div class="term-bar"><i></i><i></i><i></i><span class="lab">c1-ops — zsh</span></div>
          <div class="term-out" aria-live="polite"></div>
          <label class="term-in"><span>c1-ops ~ %</span><input type="text" spellcheck="false" autocomplete="off" aria-label="Type a command, for example help"></label>
        </div>
        <p class="term-chips">${['week', 'team', 'built', 'growth', 'enrol', 'proud', 'tracker'].map((k) => `<button type="button" class="lab" data-cmd="${k}">${k}</button>`).join('')}</p>
      </section>

      <section class="tx-fl" data-pin aria-label="The floor at Northwind, Friday 6 March, 8:45 PM: the team lead recognises my work in front of everyone">
        <div class="fl-stage">
          <canvas aria-hidden="true"></canvas>
          <div class="fl-tags" aria-hidden="true"></div>
          <div class="fl-top"><p class="lab g co-sl"><span>(06)</span> Proudest moment</p><p class="lab g"><span>Tuesday, 20 October 2025</span> · 8:45 PM</p></div>
          <div class="fl-cap">
            <p class="cp" data-a="0" data-b="0.2">An ordinary evening on the floor.</p>
            <p class="cp" data-a="0.22" data-b="0.41">Our team lead stepped out of a cabin.</p>
            <p class="cp" data-a="0.42" data-b="0.555">He stopped at the front, and the whole floor looked up.</p>
            <p class="cp" data-a="0.56" data-b="0.72">In front of everyone, he spoke about the Ops Tracker.</p>
          </div>
          <div class="fl-end">
            <h3 class="fl-q"><span class="ln"><i>The best operations go unnoticed.</i></span><span class="ln"><i>That day, the whole floor noticed.</i></span></h3>
            <p class="lab g">(The floor, Northwind · 20 October 2025, 8:45 PM)</p>
          </div>
          <div class="fl-bar" aria-hidden="true"><i></i></div>
          <div class="fl-hint" aria-hidden="true"><p class="lab g">Scroll</p><i></i></div>
        </div>
      </section>
    </article>`;
  }

  function bind(root, x) {
    const { every, on, sc, reduced, fine } = x;

    /* --- 1. run the flow --- */
    const tf = root.querySelector('.tf');
    const lanes = { hand: tf.querySelector('.tf-lane.hand'), flow: tf.querySelector('.tf-lane.flow') };
    const out = tf.querySelector('[data-out]'), go = tf.querySelector('[data-run]');
    let run = 0, ranOnce = false;
    const pad = (n) => String(n).padStart(2, '0');
    const hms = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s % 60))}`;
    function start() {
      const id = ++run; ranOnce = true;
      tf.classList.add('running'); tf.classList.remove('done');
      go.querySelector('span').textContent = 'Running…';
      const toks = {};
      ['hand', 'flow'].forEach((k) => { const box = lanes[k].querySelector('.tf-toks'); box.innerHTML = Array.from({ length: 20 }, (_, i) => `<i style="--k:${i}"></i>`).join(''); toks[k] = [...box.children]; lanes[k].querySelector('[data-done]').textContent = '0 of 20'; });
      const flowD = Array.from({ length: 20 }, (_, i) => 0.9 + ((i * 37) % 13) / 10), flowS = flowD.map((_, i) => i * 0.19);
      const flowEnd = Math.max(...flowD.map((d, i) => d + flowS[i]));
      const HAND_PER = 12, HAND_SIM = 2400 / HAND_PER;    // 40 minutes per learner, shown at 200x
      let flowDone = 0, handDone = 0; const t0 = performance.now();
      const pos = (p) => (p < 0.45 ? ease(p / 0.45) * 0.5 : p < 0.55 ? 0.5 : 0.5 + ease((p - 0.55) / 0.45) * 0.5);
      const frame = (now) => {
        if (id !== run || !root.isConnected) return;
        const t = reduced ? 99 : (now - t0) / 1000;
        // flow lane: 20 learners, each in a second or two, a short pause at Power Automate
        let fd = 0;
        toks.flow.forEach((el, i) => { const p = clamp((t - flowS[i]) / flowD[i]); el.style.setProperty('--p', pos(p).toFixed(4)); el.classList.toggle('on', p > 0 && p < 1); if (p >= 1) { fd++; el.classList.add('in'); } });
        if (fd > flowDone) { for (let j = flowDone; j < fd; j++) snd()?.note?.(j % 8); flowDone = fd; lanes.flow.querySelector('[data-done]').textContent = `${fd} of 20`; lanes.flow.classList.add('hit'); setTimeout(() => lanes.flow.classList.remove('hit'), 160); }
        lanes.flow.querySelector('[data-clock]').textContent = `${Math.min(t, flowEnd).toFixed(1)} s`;
        // hand lane: one learner at a time, about 40 minutes each
        const hp = t / HAND_PER, cur = Math.floor(hp);
        toks.hand.forEach((el, i) => { const p = i < cur ? 1 : i === cur ? hp - cur : 0; el.style.setProperty('--p', p.toFixed(4)); el.classList.toggle('on', i === cur); if (p >= 1) el.classList.add('in'); });
        if (cur > handDone) { handDone = cur; lanes.hand.querySelector('[data-done]').textContent = `${Math.min(cur, 20)} of 20`; }
        lanes.hand.querySelector('[data-clock]').textContent = hms(t * HAND_SIM);
        if (t >= flowEnd && !tf.classList.contains('done')) {
          tf.classList.add('done');
          out.innerHTML = '<b>The flow: 1 to 10 seconds a learner, even 20 at once.</b> By hand it was about 40 minutes each, roughly 13 hours for 20. The hand lane runs 200 times faster here.';
          snd()?.pick?.();
        }
        if (t < 13.2) requestAnimationFrame(frame);
        else { tf.classList.remove('running'); go.querySelector('span').textContent = 'Run it again'; }
      };
      requestAnimationFrame(frame);
    }
    on(go, 'click', start);
    const tio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !ranOnce) setTimeout(() => { if (!ranOnce && root.isConnected) start(); }, 900); }, { root: sc, threshold: 0.5 });
    tio.observe(tf);

    /* --- 2. the exploded tracker --- */
    const ex = root.querySelector('.tx-ex'), rig = root.querySelector('.ex-rig'), items = [...root.querySelectorAll('.ex-list li')], ls = [...root.querySelectorAll('.ex-l')];
    const fitAll = () => root.querySelectorAll('.ex-l .fit').forEach((f) => { const inn = f.firstElementChild; inn.style.width = '1180px'; inn.style.height = '760px'; f.style.setProperty('--s', (f.clientWidth / 1180).toFixed(4)); });
    fitAll();
    let last = -1;
    const exFrame = () => {
      const r = ex.getBoundingClientRect(), top = sc.getBoundingClientRect().top, H = sc.clientHeight;
      const p = reduced ? 0.7 : clamp((top - r.top) / Math.max(1, r.height - H));
      rig.style.setProperty('--p', p.toFixed(4));
      const a = Math.min(LAYERS.length - 1, Math.floor(clamp((p - 0.12) / 0.8) * LAYERS.length));
      if (a !== last) { last = a; rig.style.setProperty('--a', a); items.forEach((li, i) => li.classList.toggle('on', i === a)); ls.forEach((l, i) => { l.classList.toggle('on', i === a); l.classList.toggle('up', i < a); }); }
    };
    on(sc, 'scroll', () => requestAnimationFrame(exFrame), { passive: true });
    const ro = new ResizeObserver(() => { fitAll(); exFrame(); }); ro.observe(ex);
    exFrame();

    /* --- 4. split-flap status board, and the London clock --- */
    const clk = root.querySelector('[data-clk]');
    const tick = () => { if (clk) clk.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour12: false }); };
    tick(); every(1000, tick);
    const board = root.querySelector('.sb');
    const FL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%>-';
    const flap = () => {
      if (reduced) return;
      [...board.querySelectorAll('.sb-v i')].forEach((el, i) => {
        const fin = el.dataset.c; if (fin === '&nbsp;' || fin === ' ' || fin === ' ') return;
        let n = 6 + (i % 7) + Math.floor(i / 12) * 2;
        const step = () => { if (!el.isConnected) return; if (n-- <= 0) { el.textContent = fin; el.classList.remove('f'); return; } el.textContent = FL[(Math.random() * FL.length) | 0]; el.classList.toggle('f'); setTimeout(step, 55); };
        setTimeout(step, i * 14);
      });
      snd()?.hover?.();
    };
    const bio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { bio.disconnect(); flap(); } }, { root: sc, threshold: 0.4 });
    bio.observe(board);
    on(board, 'pointerenter', () => { if (fine) flap(); });

    /* --- 5. the console --- */
    const term = root.querySelector('.term'), tout = term.querySelector('.term-out'), input = term.querySelector('input');
    const print = (cmd, ans) => {
      const d = document.createElement('div'); d.className = 'term-l';
      d.innerHTML = `<p><span>c1-ops ~ %</span> ${cmd.replace(/[<>&]/g, '')}</p><pre>${ans}</pre>`;
      tout.append(d); while (tout.children.length > 6) tout.firstChild.remove();
      tout.scrollTop = tout.scrollHeight;
    };
    const runCmd = (raw) => {
      const k = raw.trim().toLowerCase().split(/\s+/)[0]; if (!k) return;
      if (k === 'clear') { tout.innerHTML = ''; return; }
      const f = CMD[k] || CMD[{ help: 'help', who: 'whoami', me: 'whoami', proudest: 'proud', tracker: 'tracker', learner: 'tracker', growth: 'growth', tool: 'tools', stack: 'tools' }[k]];
      print(raw, f ? f() : `command not found: ${k.replace(/[<>&]/g, '')}. Try <b>help</b>`);
      snd()?.click?.();
      if (k === 'tracker') setTimeout(() => root.querySelector('.ex-open')?.click(), 700);
    };
    on(input, 'keydown', (e) => { if (e.key === 'Enter') { runCmd(input.value); input.value = ''; } });
    root.querySelectorAll('[data-cmd]').forEach((b) => on(b, 'click', () => runCmd(b.dataset.cmd)));
    on(term, 'click', () => { if (fine) input.focus({ preventScroll: true }); });
    const typeIn = async () => {
      for (const c of ['whoami', 'help']) {
        let s = '';
        for (const ch of c) { s += ch; input.value = s; await new Promise((r) => setTimeout(r, reduced ? 0 : 70)); }
        await new Promise((r) => setTimeout(r, reduced ? 0 : 220)); input.value = ''; print(c, CMD[c]());
      }
    };
    const cio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cio.disconnect(); typeIn(); } }, { root: sc, threshold: 0.5 });
    cio.observe(term);

    /* --- 6. the floor: three.js loads only when the section is near, and is torn down with the chapter --- */
    const fl = root.querySelector('.tx-fl'), flStage = fl.querySelector('.fl-stage');
    let flApi = null, flDead = false;
    // sticky offsets count from the scroller's padding edge, so pull the stage up by that padding to pin it under the 64px bar
    const flTop = () => { flStage.style.top = `${64 - (parseFloat(getComputedStyle(sc).paddingTop) || 0)}px`; };
    flTop(); on(window, 'resize', flTop);
    const flP = () => { const r = fl.getBoundingClientRect(), top = sc.getBoundingClientRect().top + 64, H = sc.clientHeight - 64; return clamp((top - r.top) / Math.max(1, r.height - H)); };
    const fio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; fio.disconnect();
      import(new URL('js/floor.js?v=3', document.baseURI).href)
        .then(({ mountFloor }) => { if (flDead || !fl.isConnected) return; flApi = mountFloor(fl, { getP: flP, reduced }); if (!flApi) flStage.classList.add('no-gl'); })
        .catch(() => flStage.classList.add('no-gl'));
    }, { root: sc, rootMargin: '120% 0px' });
    fio.observe(fl);

    on(window, 'resize', () => exFrame());
    // everything stops with the chapter
    x.track(() => { run++; tio.disconnect(); bio.disconnect(); cio.disconnect(); ro.disconnect(); fio.disconnect(); flDead = true; flApi?.destroy(); flApi = null; });
  }

  window.PFChapterViews = Object.assign(window.PFChapterViews || {}, { c1: { render, bind } });
})();
