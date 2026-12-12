/* Juniper Goods, rebuilt around the call. Not the shared chapter template:
   1. Answer the call: a phone rings with a customer who left a cart. Pick up and the call plays out:
      the cart is recovered, an upsell added and a follow-up set, the three parts of the job.
   2. The sales board: a year of monthly boards, with my row staying near the top.
   3. What I did, then the year printed out as a receipt.
   The customer, the call, the reps and their ranks are all illustrations with sample data. */
(() => {
  'use strict';
  const snd = () => window.PFSound;
  const SPEED = 12; // the call clock runs 12 times faster than real time

  const SCRIPT = [
    [0.4, 'me', 'Hi, this is Alex from Juniper Goods. I saw a hair oil left in your cart. Can I help with anything?'],
    [3.2, 'cu', 'I wasn’t sure it would suit dry hair.'],
    [5.4, 'me', 'Happy to help with that. A lot of customers with dry hair pair it with the shampoo. Shall I add one?'],
    [7.6, 'cart', 'shampoo'],
    [8.0, 'cu', 'Sure, add it.'],
    [9.8, 'me', 'Done, your order is placed. I’ll check in next month to see how it’s going.'],
    [10.6, 'cart', 'placed'],
    [12.0, 'cart', 'follow'],
    [13.4, 'end'],
  ];
  const REPS = ['Rep A', 'Rep B', 'Rep C', 'Rep D', 'Rep E', 'Rep F', 'Rep G'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MY_RANK = [3, 2, 1, 2, 3, 5, 2, 1, 3, 4, 2, 1];
  const board = MONTHS.map((_, m) => {
    const others = REPS.map((r, i) => [r, ((i + 3) * 7919 + m * 104729) % 97]).sort((a, b) => b[1] - a[1]).map(([r]) => r);
    others.splice(MY_RANK[m] - 1, 0, 'Me');
    return others; // index = rank - 1
  });

  function render(c, h) {
    const { esc, pad2, secHead, rowsHTML, heroTop, bigLines } = h;
    const rows = ['Me', ...REPS];
    return `<article class="co co-c4 ty-main wx">
      <header class="co-hero wx-hero">
        ${heroTop(c, 'c4')}
        <figure class="co-fig wc" data-phase="ring">
          <div class="wc-phone">
            <div class="wc-scr">
              <p class="wc-st lab"><span data-pst>Incoming call</span><b data-tm>00:00</b></p>
              <div class="wc-av"><i></i><i></i><b>CB</b></div>
              <p class="wc-who"><b>Customer B</b><span class="lab">Cart left at checkout · sample</span></p>
              <div class="wc-wave" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div>
              <div class="wc-btns"><button type="button" class="wc-no" aria-label="Decline" data-no><i></i></button><button type="button" class="wc-yes" aria-label="Answer the call" data-yes data-cur="Answer"><i></i></button></div>
              <p class="wc-done lab"><b>Order placed</b><button type="button" class="lab" data-again>Call again ↻</button></p>
            </div>
          </div>
          <div class="wc-side">
            <p class="lab"><span class="g">(Fig. 01)</span> One call, start to finish · sample</p>
            <div class="wc-chat" aria-live="polite"><p class="wc-hint">Answer the call. It rings until you do.</p></div>
            <div class="wc-cart">
              <p class="lab g">Cart · Customer B</p>
              <ul><li class="on"><i></i>Hair oil<b>1</b></li><li data-c="shampoo"><i></i>Shampoo<b>1</b><em class="lab">Added on the call</em></li></ul>
              <p class="wc-cs lab"><span data-cs>Left at checkout</span><em data-fu>Follow-up · next month</em></p>
            </div>
            <div class="wc-chips">${[['cart', 'Cart recovered'], ['up', 'Upsell added'], ['ret', 'Follow-up set']].map(([k, t]) => `<span class="lab" data-chip="${k}"><i></i>${t}</span>`).join('')}</div>
          </div>
        </figure>
      </header>

      <section class="co-walk">${secHead(1, 'What I walked into', c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>

      <section class="wx-board">${secHead(2, 'The sales board', 'Top 3, most months.', 'An illustration: the reps, ranks and bars are not real. Hover to pause, or pick a month.')}
        <div class="lb2" data-cur="Pick a month">
          <div class="lb2-top"><p class="lab">Monthly sales board · 2022</p><p class="lb2-m"><b data-mon>Jan</b></p></div>
          <ol class="lb2-rows">${rows.map((r) => `<li data-r="${r}"${r === 'Me' ? ' class="me"' : ''}><span class="lb2-n lab">01</span><b>${r}</b><span class="lb2-bar"><i></i></span><em class="lab">${r === 'Me' ? 'Top 3' : ''}</em></li>`).join('')}</ol>
          <div class="lb2-months">${MONTHS.map((m, i) => `<button type="button" class="lab" data-m="${i}">${m}</button>`).join('')}</div>
        </div>
      </section>

      <section class="co-did">${secHead(3, 'What I did', c.heads.did)}<ol class="co-rows">${rowsHTML(c)}</ol></section>

      <section class="wx-rc">
        <div class="rc-copy"><p class="lab g co-sl"><span>(04)</span> ${esc(c.proudLab || 'Looking back')}</p><h3 class="big co-big">${bigLines('A year, on one receipt.')}</h3></div>
        <div class="rc-printer" aria-label="The year at Juniper Goods, printed as a receipt">
          <i class="rc-slot"></i>
          <div class="rc-paper"><div class="rc-in">
            <p class="rc-c">Juniper SKIN SCIENCE<br>LONDON · 2022</p>
            <p class="rc-sep"></p>
            ${[['Abandoned-cart calls', '✓'], ['Customers brought back', '✓'], ['Upsells', '✓'], ['A new city', '✓'], ['Months in the top 3', 'MOST']].map(([k, v]) => `<p class="rc-r"><span>${k}</span><b>${v}</b></p>`).join('')}
            <p class="rc-sep"></p>
            <p class="rc-r rc-t"><span>RESULT</span><b>TOP 3</b></p>
            <p class="rc-sep"></p>
            <p class="rc-q">“${esc(c.proud)}”</p>
            <p class="rc-bar" aria-hidden="true">${Array.from({ length: 38 }, (_, i) => `<i style="width:${1 + ((i * 7) % 4)}px"></i>`).join('')}</p>
            <p class="rc-c">THANK YOU · ONE YEAR</p>
          </div></div>
        </div>
      </section>
    </article>`;
  }

  function bind(root, x) {
    const { on, sc, reduced } = x;
    let alive = true;

    /* --- 1. the call --- */
    const wc = root.querySelector('.wc'), chat = wc.querySelector('.wc-chat'), tm = wc.querySelector('[data-tm]'), pst = wc.querySelector('[data-pst]');
    const cs = wc.querySelector('[data-cs]'), chip = (k) => wc.querySelector(`[data-chip="${k}"]`);
    let callId = 0, ringT = 0;
    const setPhase = (p) => { wc.dataset.phase = p; };
    function ring() {
      callId++; setPhase('ring'); pst.textContent = 'Incoming call'; tm.textContent = '00:00';
      chat.innerHTML = '<p class="wc-hint">Answer the call. It rings until you do.</p>';
      wc.querySelectorAll('.wc-cart li[data-c], [data-chip]').forEach((el) => el.classList.remove('on'));
      wc.querySelector('.wc-cart').classList.remove('placed', 'follow'); cs.textContent = 'Left at checkout';
      clearInterval(ringT); ringT = setInterval(() => { if (alive && wc.dataset.phase === 'ring' && wc.closest('.case.on')) snd()?.hover?.(); }, 1600);
    }
    function answer() {
      if (wc.dataset.phase !== 'ring') return;
      const id = ++callId; clearInterval(ringT);
      setPhase('talk'); pst.textContent = 'On call'; chat.innerHTML = '';
      snd()?.open?.();
      const t0 = performance.now();
      const clock = () => { if (id !== callId || !alive || wc.dataset.phase !== 'talk') return; const s = ((performance.now() - t0) / 1000) * SPEED; tm.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; requestAnimationFrame(clock); };
      requestAnimationFrame(clock);
      SCRIPT.forEach(([t, who, txt]) => setTimeout(() => {
        if (id !== callId || !alive) return;
        if (who === 'me' || who === 'cu') {
          const b = document.createElement('p'); b.className = `wc-b ${who}`; b.innerHTML = `<span class="lab">${who === 'me' ? 'Me' : 'Customer B'}</span>${txt}`;
          chat.append(b); while (chat.children.length > 4) chat.firstChild.remove();
          snd()?.note?.(who === 'me' ? 4 : 1);
        } else if (who === 'cart') {
          const cart = wc.querySelector('.wc-cart');
          if (txt === 'shampoo') { cart.querySelector('[data-c="shampoo"]').classList.add('on'); chip('up').classList.add('on'); }
          if (txt === 'placed') { cart.classList.add('placed'); cs.textContent = 'Order placed ✓'; chip('cart').classList.add('on'); snd()?.pick?.(); }
          if (txt === 'follow') { cart.classList.add('follow'); chip('ret').classList.add('on'); }
        } else if (who === 'end') { setPhase('done'); pst.textContent = 'Call ended'; snd()?.close?.(); }
      }, reduced ? 0 : t * 1000));
    }
    on(wc.querySelector('[data-yes]'), 'click', answer);
    on(wc.querySelector('[data-no]'), 'click', () => { wc.classList.remove('nope'); void wc.offsetWidth; wc.classList.add('nope'); });
    on(wc.querySelector('[data-again]'), 'click', ring);
    ring();
    // if nobody answers after a while in view, it picks itself up
    let auto = 0;
    const cio = new IntersectionObserver(([e]) => { clearTimeout(auto); if (e.isIntersecting && wc.dataset.phase === 'ring') auto = setTimeout(() => alive && answer(), 5200); }, { root: sc, threshold: 0.4 });
    cio.observe(wc);

    /* --- 2. the board --- */
    const lb = root.querySelector('.lb2'), rowsEl = [...lb.querySelectorAll('.lb2-rows li')], mon = lb.querySelector('[data-mon]'), mbtn = [...lb.querySelectorAll('[data-m]')];
    let m = -1, playT = 0, paused = false, started = false;
    function month(i) {
      m = i; mon.textContent = MONTHS[i];
      mbtn.forEach((b, k) => b.classList.toggle('on', k === i));
      board[i].forEach((r, rank) => {
        const li = rowsEl.find((el) => el.dataset.r === r);
        li.style.setProperty('--y', rank); li.style.setProperty('--w', (0.96 - rank * 0.1 + (((rank + 1) * (i + 3) * 13) % 7) / 100).toFixed(3));
        li.querySelector('.lb2-n').textContent = String(rank + 1).padStart(2, '0');
        li.classList.toggle('t3', rank < 3);
        if (r === 'Me') li.querySelector('em').textContent = rank < 3 ? 'Top 3' : '';
      });
      if (MY_RANK[i] === 1) snd()?.note?.(6);
    }
    const tick = () => { clearTimeout(playT); if (!alive || reduced) return; playT = setTimeout(() => { if (!paused) month((m + 1) % 12); tick(); }, 1500); };
    month(0);
    mbtn.forEach((b) => on(b, 'click', () => { month(+b.dataset.m); paused = true; }));
    on(lb, 'pointerenter', () => { paused = true; });
    on(lb, 'pointerleave', () => { paused = false; });
    const bio = new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; tick(); } }, { root: sc, threshold: 0.3 });
    bio.observe(lb);

    /* --- 4. the receipt prints as it comes into view --- */
    const rc = root.querySelector('.rc-printer'), paper = rc.querySelector('.rc-paper'), inner = rc.querySelector('.rc-in');
    let printed = false;
    const rio = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || printed) return; printed = true; rio.disconnect();
      const H = inner.offsetHeight, t0 = performance.now(), D = reduced ? 1 : 2600; let lastStep = -1;
      const step = (now) => {
        if (!alive) return;
        const p = Math.min(1, (now - t0) / D), st = Math.floor(p * 26);
        if (st !== lastStep) { lastStep = st; paper.style.height = `${Math.round((st / 26) * H)}px`; if (st % 3 === 0) snd()?.hover?.(); }
        if (p < 1) requestAnimationFrame(step); else { paper.style.height = 'auto'; rc.classList.add('done'); }
      };
      requestAnimationFrame(step);
    }, { root: sc, threshold: 0.35 });
    rio.observe(rc);

    x.track(() => { alive = false; callId++; clearInterval(ringT); clearTimeout(auto); clearTimeout(playT); cio.disconnect(); bio.disconnect(); rio.disconnect(); });
  }

  window.PFChapterViews = Object.assign(window.PFChapterViews || {}, { c4: { render, bind } });
})();
