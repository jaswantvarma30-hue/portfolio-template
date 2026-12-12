/* Folio bot: a small porcelain robot that pops up on the last page, waves hi, and answers questions about
   Alex. Answers come from Claude through /api/chat when that is set up on the host, and from the
   scripted notes below otherwise. Anything it can't answer gets a light redirect to LinkedIn or email. */
(() => {
  const MAIL = 'hello@example.com';
  const LI = 'https://www.linkedin.com/in/your-profile/';
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------------- what it knows (scripted) ---------------- */
  const K = [
    { id: 'hi', k: ['hi', 'hello', 'hey', 'yo', 'hola', 'good morning', 'good evening'], a: 'Hi there! I know Alex’s work, roles and tools. Pick a question below or type your own.', next: ['now', 'built', 'open'] },
    { id: 'bot', k: ['who are you', 'what are you', 'are you a bot', 'are you real', 'are you ai', 'your name'], a: 'I’m Folio bot, Alex’s small porcelain assistant. I know his work inside out. For anything personal, the real Alex is on {li} or at {mail}.', next: ['about', 'built'] },
    { id: 'about', k: ['who is', 'about him', 'about alex', 'tell me about', 'introduce', 'summary', 'background', 'profile', 'who s alex'], a: 'Alex Morgan is an Operations Lead at Northwind in London. He builds the systems, automations and processes that make teams faster, data cleaner and everyone less dependent on Excel. Five years across operations, growth and sales.', next: ['now', 'experience', 'built'] },
    { id: 'now', k: ['c1', 'current', 'currently', 'right now', 'what does he do', 'job', 'present', 'role now', 'working now', 'work at', 'operations lead'], a: 'He’s Operations Lead at Northwind (since May 2025, hybrid, London). He designs workflows, builds automations and AI-powered operations tools, and built the in-house At-Risk Learner Management System and a 18-module Ops Tracker.', next: ['built', 'enrol', 'atrisk'] },
    { id: 'built', k: ['built', 'build', 'projects', 'project', 'made', 'portfolio', 'tools he', 'apps', 'products', 'work samples', 'case studies'], a: 'Four tools at Northwind: the Ops Tracker (18 modules, each role sees only what it should), a 30-day ops crash course, Careers Board, a job board of hand-picked AI and data roles, and RoomDesk, an office cabin-booking app. Open any of them in the Work section and click around, it all works with sample data.', next: ['lt', 'bk', 'enrol'] },
    { id: 'lt', k: ['learner tracker', 'tracker', '18 modules', 'modules'], a: 'The Ops Tracker is one app for learner health, batches, calling, revenue and team performance. 18 modules, six roles, and contact details stay masked for anyone who doesn’t need them.', next: ['atrisk', 'roles', 'built'] },
    { id: 'cc', k: ['crash course', 'course', 'learnops', 'training', 'onboarding course'], a: 'Ops Academy is a 30-day course that teaches new ops hires how learner operations really run, one lesson per working day.', next: ['built', 'now'] },
    { id: 'jp', k: ['job portal', 'job board', 'careers', 'career s', 'placement portal'], a: 'Careers Board is a job board of hand-picked AI and data roles for learners, with an admin studio for the placement team.', next: ['built', 'c2'] },
    { id: 'bk', k: ['booknest', 'cabin', 'room booking', 'booking', 'meeting room'], a: 'RoomDesk is room booking for the office: see what’s free right now, book in two taps and keep a clean weekly calendar. The floor plan lights up when you hover a room.', next: ['built', 'lt'] },
    { id: 'enrol', k: ['enrolment', 'enrollment', 'power automate', 'lms', 'automation', 'automate', 'automations'], a: 'With Power Automate he joined enrolment, onboarding, batch allocation and LMS user creation into one flow. Enrolling a learner used to take about 40 minutes by hand. Now it takes 1 to 10 seconds, even for 20 learners at once.', next: ['n8n', 'atrisk', 'skills'] },
    { id: 'atrisk', k: ['at risk', 'at-risk', 'risk', 'escalation', 'learner success'], a: 'The At-Risk Learner system flags learners early using AI plus rules, then tracks every case through escalation, re-escalation and resolution.', next: ['ai', 'lt'] },
    { id: 'batch', k: ['batch', 'batches', 'instructor', 'scheduling', 'schedule'], a: 'His batch management matches instructors to batches by module, language and time slot, and forecasts a hire when nobody fits.', next: ['lt', 'built'] },
    { id: 'roles', k: ['role based', 'role-based', 'access control', 'permissions', 'masked', 'privacy'], a: 'One Ops Tracker, six roles. Each team sees what it needs, and contact details stay masked for everyone else.', next: ['lt', 'atrisk'] },
    { id: 'n8n', k: ['n8n', 'lead engine', 'lead gen', 'lead generation', 'scraping', 'scrape', 'workflow at c2', 'leads'], a: 'At Brightline he built a lead engine in n8n. It scrapes eight kinds of job boards, filters and de-duplicates the companies that are hiring, finds the right point of contact, pulls contact details through Snov.ai and Lusha, assigns each lead round-robin to the team, and sends an intro email with a follow-up three days later. Scroll the Experience section to watch it run.', next: ['c2', 'enrol'] },
    { id: 'c2', k: ['c2', 'c2hire', 'placed hq', 'growth', 'positions', '500'], a: 'Jan 2023 to May 2025 at Brightline, four roles, each bigger: Corporate Partnerships (placement partnerships and presales, close to 400 unique companies onboarded), Assistant Manager (moved partly into operations: SOPs, scrapers, legal and accounting coordination), Sales Operations Management (owned the backend funnel and wrote SOPs that shortened conversion timelines), then Associate Manager, Growth at Hirewell: funnels with stakeholders, performance marketing agencies and the n8n lead engine, with a 6-member team that closed 350+ positions.', next: ['n8n', 'team', 'experience'] },
    { id: 'experience', k: ['experience', 'years', 'career', 'history', 'previous', 'before', 'past', 'companies', 'worked'], a: 'About five years: freelance decks and data on Gigloft (2020–21), business development at Juniper Goods (2021–22) and Kitepoint (2022), four roles at Brightline (2023–25), and now Operations Lead at Northwind.', next: ['c2', 'c3', 'now'] },
    { id: 'c3', k: ['c3', 'kite point', 'award', 'certificate', 'top performer', 'medal', 'team lead'], a: 'At Kitepoint (2022) he pitched internship partnerships and tech courses to college administrators. Good numbers in his first three months made him team lead of six, and the team hit 100%, 110% and then 120% of target. Kitepoint named him Top Performer of the Month for March 2022, with a certificate and a medal.', next: ['experience', 'c4'] },
    { id: 'c4', k: ['c4', 'skin science', 'c4 skin'], a: 'At Juniper Goods (2021–22), his first job after moving to London, he worked in sales: customer retention, abandoned-cart calls and upselling. Most months he finished in the top 3 on numbers.', next: ['experience', 'c5'] },
    { id: 'c5', k: ['c5', 'freelance', 'freelancing', 'presentation', 'decks', 'powerpoint'], a: 'Gigloft (2020–21) is where he started earning: a side hustle built on Canva, editing and a creative eye. Clients found his presentation gigs and ordered decks and similar design work, a steady side income in the end. The design muscle never left.', next: ['experience', 'skills'] },
    { id: 'skills', k: ['skills', 'skill', 'toolkit', 'tools', 'stack', 'tech stack', 'software', 'good at', 'expertise', 'crm'], a: 'Operations and workflow design, SOPs, KPIs and KRAs, role-based dashboards; automation with Power Automate, n8n, AWS Pinpoint, FreshSales and CRMs; AI-driven process design; plus growth, sales, partnerships and presentations.', next: ['ai', 'enrol', 'how'] },
    { id: 'ai', k: [' ai ', 'artificial intelligence', 'llm', 'chatgpt', 'claude', 'machine learning', 'ai powered', 'ai tools'], a: 'He uses AI where it saves real time: AI-driven process design, an at-risk system built on AI plus rules, and internal tools he builds quickly with AI help.', next: ['atrisk', 'built'] },
    { id: 'how', k: ['how does he work', 'approach', 'process', 'method', 'style', 'philosophy', 'work style'], a: 'Four steps. Listen: sit with sales, academics, finance and learner success. Map: find where time leaks. Build: one system, with automation on the boring parts. Measure: track it every week and keep owning the KPIs after launch.', next: ['built', 'why'] },
    { id: 'team', k: ['team', 'lead', 'leadership', 'manage', 'manager', 'people management', 'reports'], a: 'He led a 6-member growth team at Hirewell, measured on people placed, and today owns operations KPIs and KRAs at Northwind.', next: ['c2', 'why'] },
    { id: 'why', k: ['why hire', 'why should', 'strength', 'strengths', 'best at', 'unique', 'stand out', 'value'], a: 'He turns messy, manual processes into systems people actually use, then stays to measure them. Big on execution, ownership and measurable outcomes. Small on unnecessary meetings, manual trackers and “we’ve always done it this way.”', next: ['open', 'built'] },
    { id: 'weak', k: ['weakness', 'weaknesses', 'bad at', 'flaw'], a: 'Officially: he has trouble leaving a manual process alone. Unofficially, ask him yourself, he’s more honest than I’m programmed to be: {li} or {mail}.', next: ['why', 'open'] },
    { id: 'open', k: ['open to work', 'hiring', 'available', 'availability', 'looking for', 'new role', 'opportunit', 'hire him', 'join', 'notice period', 'relocat', 'remote', 'hybrid', 'on site', 'onsite'], a: 'Yes. He’s open to operations, growth or systems roles in London, on-site, hybrid or remote. The fastest way to reach him is {mail} or {li}.', next: ['contact', 'why'] },
    { id: 'where', k: ['where', 'location', 'based', 'city', 'london', 'uk', 'england', 'live'], a: 'He’s based in London, the UK, and open to on-site, hybrid or remote work.', next: ['open', 'contact'] },
    { id: 'contact', k: ['contact', 'email', 'mail', 'linkedin', 'reach', 'connect', 'call', 'phone', 'number', 'talk to him', 'message him'], a: 'Email {mail} or find him on {li}. He replies faster than his old spreadsheets used to load.', next: ['open'] },
    { id: 'money', k: ['salary', 'ctc', 'compensation', 'pay', 'package', 'expected', 'lpa', 'rate'], a: 'Money talk is above my pay grade, and I’m paid in electricity. Alex handles that one himself: {mail} or {li}.', next: ['open', 'why'] },
    { id: 'numbers', k: ['numbers', 'results', 'achievements', 'impact', 'metrics', 'stats', 'proud'], a: '350+ positions closed at Hirewell, close to 400 companies onboarded at Brightline, a 18-module tracker at Northwind, enrolment cut from about 40 minutes per learner to seconds, and a Kitepoint team that hit 120% of target, plus Top Performer of the Month there in March 2022.', next: ['c2', 'enrol'] },
    { id: 'thanks', k: ['thanks', 'thank you', 'thx', 'cool', 'great', 'awesome', 'nice', 'ok', 'okay', 'bye'], a: 'Anytime! If you’d like the human version, he’s on {li} or at {mail}.', next: ['open', 'built'] },
  ];
  const BY = Object.fromEntries(K.map((x) => [x.id, x]));
  const Q = {
    now: 'What does he do now?', built: 'What has he built?', open: 'Is he open to work?', n8n: 'Tell me about the n8n lead engine', skills: 'What tools does he use?',
    about: 'Who is Alex?', experience: 'What’s his experience?', c2: 'What did he do at Brightline?', enrol: 'What has he automated?', atrisk: 'What’s the at-risk system?',
    lt: 'What’s the Ops Tracker?', bk: 'What’s RoomDesk?', team: 'Has he led a team?', why: 'Why should we hire him?', how: 'How does he work?', contact: 'How do I reach him?',
    ai: 'How does he use AI?', c3: 'What did he do at Kitepoint?', c4: 'What about Juniper Goods?', c5: 'What did he do on Gigloft?', roles: 'How does access work in his tools?',
  };
  const START = ['now', 'built', 'open', 'n8n', 'skills'];
  const NOPE = [
    'Hmm, that one isn’t in my circuits. Alex can answer it himself, and he’s much better company: {li} or {mail}.',
    'I’d only be guessing, and Alex dislikes guesswork almost as much as manual trackers. Ask him directly: {mail} or {li}.',
    'Plot twist: I don’t know. The human version replies quickly on {li} or at {mail}.',
    'That’s above my pay grade, and I’m paid in electricity. Try the original: {li} or {mail}.',
  ];
  let nope = Math.floor(Math.random() * NOPE.length);
  const norm = (s) => ` ${s.toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9+\s-]/g, ' ').replace(/\s+/g, ' ').trim()} `;
  function local(q) {
    const t = norm(q);
    let best = null, bs = 0;
    for (const it of K) {
      let s = 0;
      for (const k of it.k) {
        const kk = norm(k);
        if (t.includes(kk)) s += kk.trim().split(' ').length * 2 + (kk.length > 6 ? 1 : 0);
        else if (kk.trim().length > 4 && !kk.includes(' ') && t.includes(` ${kk.trim().slice(0, -1)}`)) s += 1;   // plural/stem
      }
      if (s > bs) { bs = s; best = it; }
    }
    if (best && bs >= 2) return { text: best.a, next: best.next };
    nope = (nope + 1) % NOPE.length;
    return { text: NOPE[nope], next: ['open', 'built'], miss: true };
  }

  /* ---------------- Claude, when the host has it set up ---------------- */
  let ai = false;
  const history = [];
  if (/^https?:$/.test(location.protocol) && !/claude\.(ai|site)|claudeusercontent/.test(location.hostname)) {
    fetch('/api/chat', { method: 'GET' }).then((r) => (r.ok ? r.json() : null)).then((j) => { ai = !!j?.ai; }).catch(() => {});
  }
  async function ask(q) {
    if (ai) {
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: [...history.slice(-8), { role: 'user', content: q }] }) });
        if (r.ok) { const j = await r.json(); if (j.reply) { const l = local(q); return { text: j.reply, next: l.next, ai: true, miss: l.miss && /\{(li|mail)\}/.test(j.reply) }; } }
      } catch {}
    }
    return local(q);
  }

  /* ---------------- the window ---------------- */
  const root = document.createElement('div');
  root.className = 'pfbot'; root.id = 'pfBot';
  root.innerHTML = `
    <p class="jb-bubble" role="status">Hi! I’m Folio bot.<br>Ask me anything about Alex.</p>
    <button class="jb-btn" type="button" aria-label="Chat with Alex’s bot" aria-expanded="false" data-cur="Say hi"><canvas class="jb-cv" aria-hidden="true"></canvas><span class="jb-fb" aria-hidden="true">Hi</span></button>
    <section class="jb-panel" role="dialog" aria-label="Ask about Alex" aria-hidden="true">
      <header class="jb-head"><div><p class="jb-t">Ask about Alex</p><p class="jb-s lab">Folio bot · online</p></div><button class="jb-x" type="button" aria-label="Close chat">×</button></header>
      <div class="jb-log" aria-live="polite"></div>
      <div class="jb-chips"></div>
      <form class="jb-form" autocomplete="off"><input class="jb-in" type="text" maxlength="300" placeholder="Ask a question…" aria-label="Your question"><button class="jb-go" type="submit" aria-label="Send">↑</button></form>
    </section>`;
  document.body.appendChild(root);
  const btn = $('.jb-btn', root), panel = $('.jb-panel', root), log = $('.jb-log', root), chips = $('.jb-chips', root), form = $('.jb-form', root), input = $('.jb-in', root), bubble = $('.jb-bubble', root);

  const linkify = (el, text) => {
    // {li} and {mail} become links; everything else stays plain text
    text.split(/(\{li\}|\{mail\})/).forEach((part) => {
      if (part === '{li}' || part === '{mail}') {
        const a = document.createElement('a');
        a.href = part === '{li}' ? LI : `mailto:${MAIL}`; a.target = part === '{li}' ? '_blank' : ''; a.rel = 'noopener';
        a.textContent = part === '{li}' ? 'LinkedIn' : MAIL; el.appendChild(a);
      } else if (part) el.appendChild(document.createTextNode(part));
    });
  };
  const add = (who, text) => {
    const m = document.createElement('div'); m.className = `jb-m ${who}`;
    if (who === 'bot') linkify(m, text); else m.textContent = text;
    log.appendChild(m); log.scrollTop = log.scrollHeight; return m;
  };
  const setChips = (ids) => {
    chips.innerHTML = '';
    ids.filter((id) => Q[id]).slice(0, 3).forEach((id) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'jb-chip'; b.textContent = Q[id];
      b.addEventListener('click', () => send(Q[id])); chips.appendChild(b);
    });
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  };
  let busy = false;
  async function send(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; input.value = ''; chips.innerHTML = '';
    add('me', q);
    const dots = add('bot typing', ''); dots.innerHTML = '<i></i><i></i><i></i>';
    const t0 = performance.now();
    const res = await ask(q);
    const wait = Math.max(0, (res.ai ? 0 : 420 + Math.min(700, res.text.length * 4)) - (performance.now() - t0));
    setTimeout(() => {
      dots.remove(); add('bot', res.text);
      history.push({ role: 'user', content: q }, { role: 'assistant', content: res.text });
      setChips(res.next || START); busy = false; bot.nod(res.miss);
      const S = window.SITE?.Sound; res.miss ? S?.click?.() : S?.pick?.();
    }, wait);
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });

  let open = false, greeted = false;
  const setOpen = (v) => {
    open = v; root.classList.toggle('open', v); btn.setAttribute('aria-expanded', String(v)); panel.setAttribute('aria-hidden', String(!v));
    bubble.classList.remove('on');
    if (v) {
      if (!greeted) { greeted = true; add('bot', 'Hi! I’m Folio bot. I know Alex’s work, roles and tools. Ask away, or pick one of these:'); setChips(START); }
      setTimeout(() => input.focus({ preventScroll: true }), 300);
      bot.wave(1.2);
    }
  };
  btn.addEventListener('click', () => setOpen(!open));
  $('.jb-x', root).addEventListener('click', () => setOpen(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });

  /* pop up on the last page, wave, say hi; tuck away when the visitor scrolls back up */
  const contact = document.querySelector('#contact');
  let shown = false, bubbleT = 0;
  const show = (v) => {
    if (v === shown) return; shown = v;
    root.classList.toggle('in', v);
    if (v) {
      bot.start(); bot.wave(2.2);
      clearTimeout(bubbleT); bubbleT = setTimeout(() => { if (!open) bubble.classList.add('on'); bubbleT = setTimeout(() => bubble.classList.remove('on'), 5200); }, 650);
    } else { bubble.classList.remove('on'); if (open) setOpen(false); setTimeout(() => !shown && bot.stop(), 600); }
  };
  if (contact) new IntersectionObserver(([en]) => show(en.isIntersecting && en.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] }).observe(contact);
  btn.addEventListener('pointerenter', () => bot.wave(0.9));

  /* ---------------- the robot, ray-marched ---------------- */
  const bot = (() => {
    const cv = $('.jb-cv', root);
    const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false });
    const noop = { start() {}, stop() {}, wave() {}, nod() {} };
    if (!gl) { root.classList.add('no-gl'); return noop; }
    const VS = `#version 300 es
    in vec2 p; out vec2 uv; void main() { uv = p; gl_Position = vec4(p, 0., 1.); }`;
    const FS = `#version 300 es
    precision highp float;
    in vec2 uv; out vec4 o;
    uniform float uAsp, uBlink, uPx;
    uniform vec2 uArm;           // raise (0..1), swing
    uniform vec2 uLook;          // head yaw, pitch
    uniform float uBob;
    uniform vec3 uAcc;
    mat3 HR;
    float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    float smax(float a, float b, float k) { return -smin(-a, -b, k); }
    float sdEll(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
    float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
    const vec3 HC = vec3(0., .36, 0.);
    vec2 map(vec3 p) {
      p.y -= uBob;
      // body: a soft egg with a blue badge
      float body = sdEll(p - vec3(0., -.56, 0.), vec3(.46, .44, .38));
      // arms: the right one (on screen left) waves
      // waving arm: upper arm lifts out to the side, forearm rises beside the cheek and swings
      vec3 shR = vec3(-.4, -.38, .02), shL = vec3(.4, -.38, .02);
      float ph = mix(.35, 1.8, uArm.x), th = mix(.25, 2.95 + uArm.y * .42, uArm.x);
      vec3 elR = shR + vec3(-sin(ph), -cos(ph), .2 * uArm.x) * .25;
      vec3 hR = elR + vec3(-sin(th), -cos(th), 0.) * .33;
      vec3 hL = shL + vec3(sin(.32), -cos(.32), 0.) * .34;
      float arms = min(min(cap(p, shR, elR, .075), cap(p, elR, hR, .07)), cap(p, shL, hL, .075));
      arms = min(arms, min(length(p - hR) - .1, length(p - hL) - .1));
      body = smin(body, arms, .06);
      // head, turned towards the pointer
      vec3 q = HR * (p - HC);
      float head = sdEll(q, vec3(.6, .52, .5));
      head = smin(head, length(q - vec3(0., -.12, .06)) - .44, .25);
      float face = 1e9, eyes = 1e9;
      if (q.z > .1) {
        vec3 e1 = q - vec3(-.2, .05, .43), e2 = q - vec3(.2, .05, .43);
        vec3 er = vec3(.092, .128 * (1. - uBlink * .92), .07);
        eyes = min(sdEll(e1, er), sdEll(e2, er));
        head = smax(head, -(eyes - .012), .02);
        vec2 mc = q.xy - vec2(0., -.1);
        float arc = length(vec2(length(mc) - .1, max(mc.y + .06, 0.)));
        head = smax(head, -max(max(arc - .016, -head - .02), .2 - q.z), .012);
      }
      if (q.y > .35) {
        vec3 a0 = vec3(0., .48, 0.), a1 = vec3(.05, .72, 0.);
        head = smin(head, cap(q, a0, a1, .022), .04);
        float bead = length(q - a1 - vec3(0., .05, 0.)) - .065;
        if (bead < head && bead < eyes && bead < body) return vec2(bead, 3.);
      }
      float clay = smin(body, head, .08);
      if (eyes < clay) return vec2(eyes, 2.);
      // the chest badge: a disc painted on the body
      return vec2(clay, length((p - vec3(0., -.5, 0.)).xy) < .07 && p.z > .25 ? 4. : 1.);
    }
    vec3 nrm(vec3 p) { const vec2 k = vec2(1, -1) * .002; return normalize(k.xyy * map(p + k.xyy).x + k.yyx * map(p + k.yyx).x + k.yxy * map(p + k.yxy).x + k.xxx * map(p + k.xxx).x); }
    float shadow(vec3 ro, vec3 rd) { float r = 1., t = .03; for (int i = 0; i < 14; i++) { float d = map(ro + rd * t).x; r = min(r, 8. * d / t); t += clamp(d, .03, .25); if (r < .01 || t > 2.) break; } return clamp(r, 0., 1.); }
    float ao(vec3 p, vec3 n) { float s = 0., w = 1.; for (int i = 1; i <= 3; i++) { float h = .05 * float(i * i); s += (h - map(p + n * h).x) * w; w *= .6; } return clamp(1. - s * 1.7, 0., 1.); }
    void main() {
      float cy = cos(uLook.x), sy = sin(uLook.x), cp = cos(uLook.y), sp = sin(uLook.y);
      HR = transpose(mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cp, sp, 0., -sp, cp));
      vec3 ro = vec3(0., .1, 4.4), rd = normalize(vec3(uv.x * uAsp * .31, uv.y * .31, -1.));
      vec3 L = normalize(vec3(-.55, .75, .6));
      vec2 sq = (uv - vec2(.03, -.9)) / vec2(.5, .07); float fsh = exp(-dot(sq, sq)) * .26;
      vec3 bc = vec3(0., .1, 0.); vec3 oc = ro - bc; float b = dot(oc, rd), c = dot(oc, oc) - 1.55 * 1.55, disc = b * b - c;
      if (disc < 0.) { o = vec4(0, 0, 0, fsh); return; }
      float t = -b - sqrt(disc), tEnd = -b + sqrt(disc), dmin = 1e9, tmin = t; vec2 hit = vec2(0.);
      for (int i = 0; i < 64; i++) { vec2 h = map(ro + rd * t); if (h.x < dmin) { dmin = h.x; tmin = t; } if (h.x < .0015) { hit = vec2(t, h.y); break; } t += h.x * .9; if (t > tEnd) break; }
      float cov = hit.y > 0. ? 1. : 1. - smoothstep(0., uPx * .31 * tmin * 1.3, dmin);
      if (cov <= 0.) { o = vec4(0, 0, 0, fsh); return; }
      float tt = hit.y > 0. ? hit.x : tmin, mat = hit.y > 0. ? hit.y : 1.;
      vec3 p = ro + rd * tt, n = nrm(p);
      float sh = shadow(p + n * .01, L), occ = ao(p, n), dl = max(dot(n, L), 0.) * sh;
      float fres = pow(1. - max(dot(n, -rd), 0.), 4.);
      vec3 sky = vec3(.92, .95, 1.) * (.55 + .45 * n.y), R = reflect(rd, n), col;
      if (mat < 1.5) {
        vec3 base = vec3(.86, .85, .82);
        col = base * (dl * vec3(1.05, 1., .94) * 1.1 + sky * .52 * occ + uAcc * .05 * occ);
        col += pow(max(dot(R, L), 0.), 18.) * .12 * sh;
        col = mix(col, vec3(.93, .95, 1.), fres * .3 * occ);
      } else if (mat < 2.5) {
        col = vec3(.012, .014, .03) + uAcc * .05 * occ;
        col += pow(max(dot(R, normalize(vec3(-.35, .55, .75))), 0.), 140.) * 1.6 + fres * vec3(.5, .55, .7) * .25;
      } else {
        col = uAcc * (.3 + .9 * dl) * occ + pow(max(dot(R, L), 0.), 80.) * 1.;
        col = mix(col, vec3(.85, .9, 1.), fres * .4);
      }
      col = pow(col, vec3(1. / 2.2));
      o = vec4(col * cov, cov) + vec4(0, 0, 0, fsh) * (1. - cov);
    }`;
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    let prog;
    try {
      prog = gl.createProgram(); gl.attachShader(prog, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) { console.warn('Folio bot drawing unavailable.', err); root.classList.add('no-gl'); return noop; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uAsp', 'uArm', 'uBlink', 'uPx', 'uLook', 'uBob', 'uAcc'].forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
    const accent = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
      const m = v.match(/^#([0-9a-f]{6})$/i), n = m ? parseInt(m[1], 16) : 0x2337ff;
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 2.2);
    };
    const acc = accent();
    let W = 0, H = 0, on = false, raf = 0, last = 0, waveUntil = 0, waveAmp = 0, blink = 0, blinkT = -1, nextBlink = 0, nod = 0;
    let lx = 0, ly = 0, yaw = 0, pitch = 0, prev = null;
    addEventListener('pointermove', (e) => {
      const b = cv.getBoundingClientRect(); if (!b.width) return;
      lx = Math.max(-1, Math.min(1, (e.clientX - (b.left + b.width / 2)) / 600)); ly = Math.max(-1, Math.min(1, (e.clientY - (b.top + b.height * 0.35)) / 600));
    }, { passive: true });
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, now - (last || now)) / 16.67; last = now;
      const b = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(b.width * d), h = Math.round(b.height * d);
      if (!w) return;
      if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, w, h); prev = null; }
      // wave: the arm swings while it lasts, then settles back
      const waving = now < waveUntil;
      waveAmp += ((waving ? 1 : 0) - waveAmp) * 0.12 * dt; if (waveAmp < 1e-3) waveAmp = 0;
      const swing = Math.sin(now / 1000 * 10);
      if (blinkT < 0 && now > nextBlink) { blinkT = now; nextBlink = now + 2500 + Math.random() * 3500; }
      if (blinkT >= 0) { const e = now - blinkT; blink = e < 70 ? e / 70 : e < 190 ? 1 - (e - 70) / 120 : 0; if (e >= 190) blinkT = -1; }
      nod *= 0.9 ** dt;
      yaw += (lx * 0.5 - yaw) * 0.08 * dt; pitch += (ly * 0.3 + Math.sin(now / 160) * nod * 0.2 - pitch) * 0.08 * dt;
      const bob = calm ? 0 : Math.sin(now / 900) * 0.025;
      const sig = [waveAmp, waveAmp > 1e-3 ? swing : 0, blink, yaw, pitch, bob, W];
      if (prev && sig.every((v, i) => Math.abs(v - prev[i]) < 1e-3)) return;
      prev = sig;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uAsp, w / h); gl.uniform2f(U.uArm, waveAmp, swing); gl.uniform1f(U.uBlink, blink); gl.uniform1f(U.uPx, 2 / h);
      gl.uniform2f(U.uLook, yaw, pitch); gl.uniform1f(U.uBob, bob); gl.uniform3f(U.uAcc, acc[0], acc[1], acc[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    return {
      start() { if (on) return; on = true; last = 0; raf = requestAnimationFrame(frame); },
      stop() { if (!on) return; on = false; cancelAnimationFrame(raf); },
      wave(sec) { waveUntil = Math.max(waveUntil, performance.now() + (calm ? 0 : sec * 1000)); },
      nod(miss) { if (miss) nod = 1; },
    };
  })();
  window.PFBot = { open: () => { show(true); setOpen(true); }, send, local, bot };
})();
