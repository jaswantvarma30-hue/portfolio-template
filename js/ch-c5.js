/* Gigloft, rebuilt around the decks. Not the shared chapter template:
   1. The editor: a design editor where my cursor builds the slides one element at a time. Pick a slide,
      or grab any element and drag it: it snaps to the centre lines, like the real thing.
   2. The order: one order, gig to delivered files, as a track that scrolls sideways.
   3. What I did, then the last word presented as a slide.
   The decks, the client and the messages are sample data. */
(() => {
  'use strict';
  const snd = () => window.PFSound;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // each slide is a list of elements: [type, x%, y%, w%, h%, content]; x and y are the element's centre
  const SLIDES = [
    { name: 'Title', th: 'dk', els: [['shape', 80, 34, 30, 53, 'ring'], ['kick', 30, 26, 44, 6, 'Board review · sample'], ['title', 34, 47, 52, 22, 'Market entry'], ['sub', 30, 66, 44, 8, 'Where we go next, and why'], ['line', 13, 80, 10, 1, '']] },
    { name: 'Revenue', th: 'lt', els: [['kick', 26, 14, 40, 6, 'Section 02'], ['title', 40, 27, 68, 12, 'Revenue by channel'], ['bars', 36, 66, 56, 42, ''], ['note', 80, 50, 28, 24, 'Online grew fastest this year']] },
    { name: 'Markets', th: 'gr', els: [['title', 28, 22, 44, 14, 'Where we play'], ['map', 62, 60, 62, 56, ''], ['note', 20, 58, 28, 22, 'Three regions first, two more next year']] },
    { name: 'Roadmap', th: 'lt', els: [['kick', 22, 16, 32, 6, 'Section 04'], ['title', 26, 29, 40, 12, 'Roadmap'], ['steps', 50, 66, 84, 30, '']] },
  ];
  const elHTML = ([t, , , , , c]) => {
    if (t === 'bars') return `<div class="e-bars">${[0.45, 0.7, 0.58, 0.95].map((v, i) => `<i style="--v:${v}"><b>${['Retail', 'Partners', 'Direct', 'Online'][i]}</b></i>`).join('')}</div>`;
    if (t === 'map') return `<div class="e-map">${[[22, 40], [38, 28], [55, 52], [70, 34], [82, 62], [30, 70], [62, 74]].map(([x, y], i) => `<i class="${i < 3 ? 'hot' : ''}" style="left:${x}%;top:${y}%"></i>`).join('')}</div>`;
    if (t === 'steps') return `<div class="e-steps">${['Research', 'Pilot', 'Launch', 'Scale'].map((s, i) => `<span><i>${i + 1}</i><b>${s}</b></span>`).join('')}</div>`;
    if (t === 'shape') return '<div class="e-ring"></div>';
    if (t === 'line') return '<div class="e-line"></div>';
    return `<p>${c}</p>`;
  };
  const slideHTML = (s, all) => `<div class="ed-sl th-${s.th}">${s.els.map((e, i) => `<div class="el t-${e[0]}${all ? ' in' : ''}" data-i="${i}" style="--x:${e[1]};--y:${e[2]};--w:${e[3]};--h:${e[4]}">${elHTML(e)}</div>`).join('')}</div>`;

  const ORDER = [
    ['01', 'Gig', 'gig'],
    ['02', 'Brief', 'brief'],
    ['03', 'Design', 'design'],
    ['04', 'Revise', 'revise'],
    ['05', 'Deliver', 'deliver'],
    ['06', 'Fourteen months', 'total'],
  ];
  const card = (k) => ({
    gig: '<div class="oc-gig"><div class="g-h"><i>AM</i><p><b>Alex</b><span>Presentation designer</span></p></div><p class="g-t">I will design a premium presentation for your business, in Canva or PowerPoint</p><p class="g-tags"><span>PPT design</span><span>Canva</span><span>Editing</span></p></div>',
    brief: '<div class="oc-chat"><p class="b cl"><span>Client · sample</span>We need a deck for a board review on Friday. Here is our data and the outline.</p><p class="f"><i></i>data.xlsx</p><p class="f"><i></i>outline.docx</p><p class="b me"><span>Me</span>On it. First draft by Wednesday evening.</p></div>',
    design: `<div class="oc-design"><div class="d-grid">${SLIDES.map((s) => `<div class="d-th">${slideHTML(s, true)}</div>`).join('')}</div><p class="d-p"><span>Slides in progress</span><b><i></i></b></p></div>`,
    revise: `<div class="oc-rev"><div class="r-sl">${slideHTML(SLIDES[1], true)}<em class="pin p1">1</em><em class="pin p2">2</em></div><p class="r-c"><i>1</i>Make the chart bigger<b>Resolved ✓</b></p><p class="r-c"><i>2</i>Use our brand green<b>Resolved ✓</b></p></div>`,
    deliver: '<div class="oc-del"><p class="f wide"><i></i>Board review deck.pptx</p><p class="f wide"><i class="pdf"></i>Board review deck.pdf</p><p class="ok">Order delivered</p></div>',
    total: '<div class="oc-tot"><p class="t-k">About</p><p class="t-v">£12k</p><p class="t-s">earned from my own skills in fourteen months, before my first job in London.</p></div>',
  }[k]);

  function render(c, h) {
    const { esc, pad2, secHead, rowsHTML, heroTop, bigLines } = h;
    const RAIL = [['Design', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'], ['Elements', 'M12 3l3 6 6 1-4.5 4.3L18 21l-6-3.2L6 21l1.5-6.7L3 10l6-1z'], ['Text', 'M5 5h14M12 5v14M9 19h6'], ['Brand', 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.3-1-1.4-1-2.4 0-.9.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z'], ['Uploads', 'M12 16V5M7 10l5-5 5 5M5 19h14']];
    return `<article class="co co-c5 ty-main fx">
      <header class="co-hero fx-hero">
        ${heroTop(c, 'c5')}
        <figure class="co-fig ed">
          <div class="ed-bar"><p class="lab"><i></i>Board review deck · sample</p><p class="ed-mid lab"><span data-sn>Slide 1 of 4</span></p><p class="ed-r"><span class="lab">100%</span><b class="lab">Share</b></p></div>
          <div class="ed-body">
            <nav class="ed-rail" aria-hidden="true">${RAIL.map(([t, d]) => `<span><svg viewBox="0 0 24 24"><path d="${d}"/></svg><em>${t}</em></span>`).join('')}</nav>
            <div class="ed-cv" data-cur="Drag anything">
              <div class="ed-stage">
                <div class="ed-slide" data-slide></div>
                <i class="ed-gv" aria-hidden="true"></i><i class="ed-gh" aria-hidden="true"></i>
                <div class="ed-sel" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <div class="ed-me" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z"/></svg><b>Alex</b></div>
              </div>
            </div>
            <ol class="ed-pages">${SLIDES.map((s, i) => `<li><button type="button" data-p="${i}" aria-label="Slide ${i + 1}: ${s.name}"><span class="lab">${i + 1}</span><div class="ed-th">${slideHTML(s, true)}</div></button></li>`).join('')}</ol>
          </div>
          <p class="ed-foot lab g">Grab any element on the slide and drag it. It snaps to the centre lines.</p>
        </figure>
      </header>

      <section class="co-walk">${secHead(1, 'What I walked into', c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>

      <section class="fx-ord">
        <div class="or-pin" data-pin>
          <div class="or-head"><p class="lab g co-sl"><span>(02)</span> ${esc(c.weekLab)}</p><p class="or-prog lab"><span data-ost>01 Gig</span><i><i></i></i></p></div>
          <div class="or-track">${ORDER.map(([n, t, k]) => `<div class="or-c c-${k}"><p class="lab g">(${n}) ${t}</p>${card(k)}</div>`).join('')}</div>
        </div>
      </section>

      <section class="co-did">${secHead(3, 'What I did', c.heads.did)}<ol class="co-rows">${rowsHTML(c)}</ol></section>

      <section class="fx-end">
        <p class="lab co-sl"><span>(04)</span> ${esc(c.proudLab || 'Looking back')}</p>
        <div class="fe-slide"><blockquote class="big co-quote">${bigLines(c.proud, 22)}</blockquote><p class="fe-n lab"><span>Gigloft, 2020–21</span><span>05 / 05</span></p></div>
      </section>
    </article>`;
  }

  function bind(root, x) {
    const { on, sc, reduced, fine } = x;
    let alive = true;

    /* --- 1. the editor --- */
    const ed = root.querySelector('.ed'), stage = ed.querySelector('.ed-stage'), slot = ed.querySelector('[data-slide]'), me = ed.querySelector('.ed-me'), sel = ed.querySelector('.ed-sel');
    const gv = ed.querySelector('.ed-gv'), gh = ed.querySelector('.ed-gh'), sn = ed.querySelector('[data-sn]'), pages = [...ed.querySelectorAll('[data-p]')];
    let cur = -1, buildId = 0, autoplay = true, seen = false;
    const placeSel = (el) => {
      if (!el) { sel.classList.remove('on'); return; }
      const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
      sel.style.transform = `translate3d(${r.left - s.left - 4}px,${r.top - s.top - 4}px,0)`; sel.style.width = `${r.width + 8}px`; sel.style.height = `${r.height + 8}px`; sel.classList.add('on');
    };
    const guides = (x0, y0) => { gv.classList.toggle('on', Math.abs(x0 - 50) < 0.01); gh.classList.toggle('on', Math.abs(y0 - 50) < 0.01); };
    function show(i, build) {
      const id = ++buildId; cur = i;
      slot.innerHTML = slideHTML(SLIDES[i], !build);
      sn.textContent = `Slide ${i + 1} of ${SLIDES.length}`;
      pages.forEach((b, k) => b.classList.toggle('on', k === i));
      placeSel(null); guides(-1, -1);
      if (!build) { me.classList.remove('on'); return; }
      const els = [...slot.querySelectorAll('.el')];
      me.classList.add('on');
      let k = 0;
      const next = () => {
        if (id !== buildId || !alive) return;
        if (k >= els.length) {
          placeSel(null); guides(-1, -1);
          if (autoplay && !reduced) setTimeout(() => { if (id === buildId && alive && autoplay && seen) show((i + 1) % SLIDES.length, true); }, 1600);
          return;
        }
        const el = els[k], e = SLIDES[i].els[k], s = stage.getBoundingClientRect(), sl = slot.getBoundingClientRect();
        const cx = sl.left - s.left + (e[1] / 100) * sl.width, cy = sl.top - s.top + (e[2] / 100) * sl.height;
        me.style.transform = `translate3d(${cx.toFixed(0)}px,${cy.toFixed(0)}px,0)`;
        setTimeout(() => {
          if (id !== buildId || !alive) return;
          el.classList.add('in'); snd()?.note?.(k + i);
          setTimeout(() => { if (id === buildId) { placeSel(el); guides(e[1], e[2]); } }, 120);
          k++; setTimeout(next, reduced ? 0 : 620);
        }, reduced ? 0 : 520);
      };
      setTimeout(next, 300);
    }
    show(0, false);
    slot.querySelectorAll('.el').forEach((el) => el.classList.remove('in'));
    pages.forEach((b) => on(b, 'click', () => { autoplay = false; show(+b.dataset.p, true); }));
    const eio = new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was && autoplay) show(cur < 0 ? 0 : cur, true); }, { root: sc, threshold: 0.35 });
    eio.observe(stage);

    // drag any element; it snaps to the slide's centre lines
    let drag = null;
    on(slot, 'pointerdown', (e) => {
      const el = e.target.closest('.el'); if (!el) return;
      e.preventDefault(); autoplay = false; buildId++; me.classList.remove('on');
      slot.querySelectorAll('.el').forEach((n) => n.classList.add('in'));
      const i = +el.dataset.i, d = SLIDES[cur].els[i], r = slot.getBoundingClientRect();
      drag = { el, d, r, sx: e.clientX, sy: e.clientY, x0: +getComputedStyle(el).getPropertyValue('--x') || d[1], y0: +getComputedStyle(el).getPropertyValue('--y') || d[2] };
      slot.setPointerCapture?.(e.pointerId); el.classList.add('grab'); placeSel(el); snd()?.click?.();
    });
    on(slot, 'pointermove', (e) => {
      if (!drag) return;
      const { el, r, d } = drag;
      let nx = drag.x0 + ((e.clientX - drag.sx) / r.width) * 100, ny = drag.y0 + ((e.clientY - drag.sy) / r.height) * 100;
      nx = clamp(nx, d[3] / 2, 100 - d[3] / 2); ny = clamp(ny, d[4] / 2, 100 - d[4] / 2);
      if (Math.abs(nx - 50) < 2.2) nx = 50;
      if (Math.abs(ny - 50) < 3) ny = 50;
      el.style.setProperty('--x', nx.toFixed(2)); el.style.setProperty('--y', ny.toFixed(2));
      guides(nx, ny); placeSel(el);
    });
    const drop = () => { if (!drag) return; drag.el.classList.remove('grab'); drag = null; guides(-1, -1); };
    on(slot, 'pointerup', drop); on(slot, 'pointercancel', drop);

    /* --- 2. the order, sideways --- */
    const ord = root.querySelector('.fx-ord'), pin = ord.querySelector('.or-pin'), track = ord.querySelector('.or-track'), ost = ord.querySelector('[data-ost]'), bar = ord.querySelector('.or-prog i i');
    const cards = [...track.children];
    let span = 0, lastC = -1;
    const size = () => { span = Math.max(0, track.scrollWidth - pin.clientWidth); ord.style.height = `${sc.clientHeight + span * 1.1}px`; };
    const ordFrame = () => {
      const r = ord.getBoundingClientRect(), top = sc.getBoundingClientRect().top + 64;
      const p = clamp((top - r.top) / Math.max(1, ord.offsetHeight - sc.clientHeight));
      track.style.transform = `translate3d(${(-p * span).toFixed(1)}px,0,0)`;
      bar.style.transform = `scaleX(${p.toFixed(3)})`;
      const c = Math.min(cards.length - 1, Math.round(p * (cards.length - 1)));
      if (c !== lastC) { lastC = c; ost.textContent = `${ORDER[c][0]} ${ORDER[c][1]}`; cards.forEach((el, k) => el.classList.toggle('on', k === c)); if (c === 5) snd()?.pick?.(); }
    };
    size(); ordFrame();
    on(sc, 'scroll', () => requestAnimationFrame(ordFrame), { passive: true });
    const ro = new ResizeObserver(() => { size(); ordFrame(); }); ro.observe(pin);

    x.track(() => { alive = false; buildId++; eio.disconnect(); ro.disconnect(); });
  }

  window.PFChapterViews = Object.assign(window.PFChapterViews || {}, { c5: { render, bind } });
})();
