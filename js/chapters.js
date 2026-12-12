/* Experience chapters: each company I worked at opens as its own page, in that company's colours,
   type and world. Northwind is an operations control room, Brightline a hiring pipeline board, Kitepoint a
   college outreach inbox with my Kitepoint certificate, Juniper Goods a shelf and a cart call, and Gigloft
   a freelancer's gig and decks. Every board, inbox and shelf is an illustration with sample data; the
   certificate is a placeholder image. */
window.PFChapters = (() => {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lab = (t) => `<p class="co-lab">${t}</p>`;

  const CH = {
    c1: {
      n: 1, logo: 'assets/logos/c1.svg', co: 'Northwind', role: 'Operations Lead', when: 'May 2025 – now', where: 'Hybrid, London',
      line: 'I joined a three-month-old vertical with no operational structure and built it: the enrolment flow, the Ops Tracker, the team and the playbook that runs it.',
      facts: [['The company', 'University-linked programs for college graduates and working professionals'], ['I report to', 'The business head'], ['My team', 'A senior CSM, a senior associate, success coaches and an AI engineer'], ['I own', 'Enrolment, batches, the delivery pipeline and the tools behind them']],
      walk: { h: 'A new vertical with no playbook.', p: 'The vertical was three months old. There was no operational structure and no SOP for enrolment, so every learner was set up by hand, and every step depended on someone getting it right.', pts: ['No SOP for enrolment', 'LMS access granted by hand', 'Accuracy that depended on people'] },
      did: [
        { t: 'Ops Tracker', c: 'lt', b: 'Even with automation, accuracy still depended on people at each step', a: 'One tracker: an enrolment form wired to the LMS, every batch and learner in view, revenue and key metrics, incentives, cancellations, and a built-in CRM that scores learners on attendance and feedback so success coaches know who to call first' },
        { t: 'Enrolment automation', c: 's1', b: 'About 40 minutes to enrol a learner by hand', a: 'A Power Automate flow on the LMS API: the sales team fills in an enrolment and access is granted in 1 to 10 seconds, even for 20 learners at once' },
        { t: 'Job portal', c: 'jp', a: 'A board of hand-picked roles for learners, with an admin studio where the placement team adds, pauses and closes roles' },
        { t: 'Cabin booking', c: 'bk', a: 'RoomDesk, room booking for the office: a 3D floor plan shows which rooms are free right now, a room is booked in two taps, and the weekly calendar stays clean' },
        { t: 'Batch operations', c: 's3', a: 'Batch management, schedules, planning and hosting. I make the key calls on how batches run' },
        { t: 'The delivery pipeline', a: 'Onboarding calls, welcome kit delivery, and the month-on-month reconciliation of revenue sheets and incentives' },
        { t: 'The team', a: 'I built and lead the operations team: a senior CSM, a senior associate and success coaches who handle execution, tickets, day-to-day operations and learner communications, plus an AI engineer who builds with me' },
      ],
      more: [['cc', 'Ops crash course'], ['s2', 'At-risk learners'], ['s4', 'Role-based views']],
      nums: [['Seconds', 'to enrol a learner, down from about 40 minutes by hand'], ['20', 'learners enrolled at once, 1 to 10 seconds each'], ['40–50%', 'month-on-month growth the new operations helped support'], ['SOPs', 'written from scratch for a vertical that had none']],
      heads: { walk: 'A new vertical with no playbook.', did: 'Built from zero, one system at a time.', week: 'Monday to Friday, every week.' },
      steps: [['Mon', 'Check', 'Data sanity: cross-check the numbers and find the gaps', 'search'], ['Tue', 'Fix', 'Work through the gaps with the team', 'people'], ['Wed', 'Build', 'Ad hoc requests, and building automations', 'bolt'], ['Thu', 'Align', 'Stakeholders, new initiatives and products', 'chat'], ['Fri', 'Present', 'Action items for the business head', 'screen']],
      race: { lab: 'Enrolment to LMS, one learner', before: [2400, '40 min'], after: [4, '1–10 s'] },
      proud: 'Your effort isn’t going unnoticed. Good job.',
      tools: ['Power Automate', 'LMS API', 'Python scraping', 'AI tools', 'Built-in CRM', 'SOPs'],
    },
    c2: {
      n: 2, logo: 'assets/logos/c2.svg', co: 'Brightline', sub: 'Hirewell', role: 'Corporate Partnerships to Associate Manager, Growth', when: 'Jan 2023 – May 2025', where: 'London',
      line: 'Four roles in two and a half years. I started by bringing hiring companies to our learners, moved into operations, then ran growth and automated how we found companies.',
      facts: [['The company', 'Brightline trains people for tech careers. Hirewell, its hiring arm, gets them placed'], ['Who I worked with', 'Companies hiring for the tech roles Brightline learners are trained in'], ['Where I started', 'Placement partnerships and presales'], ['Where I ended up', 'Growth: funnels, agency partners and automation']],
      walk: { h: 'Learners ready to work. Companies still to find.', p: 'Brightline learners were trained for tech roles. My job was to find the companies hiring for exactly those roles, pitch them a placement partnership and onboard them, so our learners could get placed.', pts: ['Hiring companies found one by one', 'Every partnership pitched from scratch', 'Research done by hand'] },
      ladder: [['Jan – Jun 2023', 'Corporate Partnerships', 'Placement partnerships and presales with companies hiring for tech roles. Close to 400 unique companies onboarded.'], ['Jul – Dec 2023', 'Assistant Manager', 'Moved partly into operations under my team lead: SOPs, scrapers, legal and accounting coordination.'], ['Dec 2023 – Jul 2024', 'Sales Operations', 'Owned the backend funnel, with SOPs that shortened conversion.'], ['Jul 2024 – May 2025', 'Associate Manager, Growth', 'Ran funnels with stakeholders, partnered with performance marketing agencies and built the n8n lead engine.']],
      did: [
        { t: 'Placement partnerships', a: 'Found companies hiring for the roles our learners were trained in, pitched a partnership and onboarded close to 400 of them' },
        { t: 'SOPs and scrapers', b: 'Every handoff done differently, research by hand', a: 'An SOP for each handoff, and scrapers that pulled hiring companies in for us' },
        { t: 'Funnels with stakeholders', a: 'As growth manager I ran the funnels with stakeholders across teams, and partnered with agencies for performance marketing' },
        { t: 'The n8n lead engine', b: 'Leads researched and assigned by hand', a: 'One workflow: eight kinds of job boards in, duplicates out, the right contact found, a rep assigned and the first email sent' },
      ],
      nums: [['~400', 'unique companies onboarded'], ['350+', 'positions closed'], ['4', 'roles in two and a half years'], ['8', 'kinds of job boards in the n8n lead engine']],
      weekLab: 'How a company came on board',
      heads: { did: 'From partnerships to automation.', week: 'Find, pitch, onboard, place.' },
      steps: [['Step 1', 'Find', 'A company hiring for roles our learners know', 'search'], ['Step 2', 'Pitch', 'A placement partnership', 'chat'], ['Step 3', 'Demo', 'Presales: show them the talent', 'screen'], ['Step 4', 'Onboard', 'Roles in, profiles shared', 'check'], ['Step 5', 'Place', 'Learners interviewed and hired', 'star']],
      proudLab: 'Looking back',
      proud: 'I joined to bring companies in one by one, and left having built the engine that finds them.',
      tools: ['n8n', 'Scrapers', 'MEV', 'Snov.ai', 'Lusha', 'CRM', 'SOPs', 'Agency partners'],
    },
    c3: {
      n: 3, logo: 'assets/logos/c3.svg', co: 'Kitepoint', role: 'Business Development to Team Lead', when: 'Jan – Dec 2022', where: 'College partnerships',
      line: 'I pitched internship partnerships and tech courses to colleges, made team lead in three months, and took a team of six past its targets.',
      facts: [['The company', 'Edtech, teaching tech'], ['Who I sold to', 'College administrators'], ['What I pitched', 'Internship partnerships, and our tech courses'], ['Promoted', 'To team lead after three months']],
      walk: { h: 'Colleges to win over, one administrator at a time.', p: 'We reached out to colleges, proposed internship partnerships to their administrators and presented our tech courses. I came in with sales experience, put up good numbers in my first three months and was made team lead.', pts: ['Cold outreach to colleges', 'Partnerships pitched to administrators', 'Courses presented: AI/ML, cyber security'] },
      did: [
        { t: 'College outreach', a: 'Reached colleges and got to the administrators who decide on internships for their students' },
        { t: 'Partnership pitches', a: 'Proposed internship partnerships, then presented our tech courses' },
        { t: 'Promoted to team lead', b: 'One of the sales team', a: 'Team lead after three months of good numbers, with seven people to lead' },
        { t: 'Targets, beaten', b: 'A monthly target to hit', a: 'The team hit 100% of target, then 110%, then 120%' },
      ],
      nums: [['3', 'months to team lead'], ['6', 'people on my team'], ['120%', 'of target, at our best'], ['Mar ’22', 'Top Performer of the Month']],
      climb: [[100, 'Target met'], [110, 'Beat it'], [130, 'Our best']],
      heads: { did: 'From the floor to team lead.', week: 'Reach out, propose, present, sign.' },
      weekLab: 'How a college came on board',
      steps: [['Step 1', 'Reach out', 'A short note to the college administrator', 'mail'], ['Step 2', 'Propose', 'An internship partnership for their students', 'doc'], ['Step 3', 'Present', 'Our tech courses', 'screen'], ['Step 4', 'Sign', 'The partnership agreed, students onboarded', 'check']],
      award: { h: 'Top Performer of the Month.', when: 'March 2022', p: 'Kitepoint named me its Top Performer Employee for March 2022, with a certificate of appreciation and a medal.', meta: [['For', 'March 2022'], ['Presented', 'April 2022'], ['With', 'A certificate and a medal']], img: 'assets/awards/award', alt: 'Kitepoint Certificate of Appreciation presented to Alex for being the Top Performer Employee for March 2022, with a silver medal on a blue ribbon' },
      tools: ['College outreach', 'Partnership proposals', 'Course presentations', 'Team leadership', 'Target tracking'],
    },
    c4: {
      n: 4, logo: 'assets/logos/c4.svg', co: 'Juniper Goods', role: 'Business Development Associate', when: 'Jan 2021 – Jan 2022', where: 'On-site, London',
      line: 'My first job after moving to London: a year in sales, keeping customers coming back, calling abandoned carts and upselling. Most months, I finished in the top 3.',
      facts: [['The company', 'Health and personal care products, sold direct to customers'], ['My job', 'Sales: retention, abandoned-cart calls and upselling'], ['Length', 'One year'], ['Result', 'Top 3 on the sales numbers, most months']],
      walk: { h: 'Full carts, left at checkout.', p: 'Shoppers added products and left without paying, and some customers bought once and never came back. My job was to call them, help them choose, and turn one order into the next.', pts: ['Carts left before checkout', 'Customers who bought once', 'Room to suggest what goes with it'] },
      did: [
        { t: 'Abandoned-cart calls', a: 'Called shoppers who left before paying, answered what stopped them and helped them finish the order' },
        { t: 'Customer retention', a: 'Followed up after the first order so customers came back for the next one' },
        { t: 'Upselling', a: 'Suggested the products that go with what each customer already uses' },
        { t: 'Top 3, most months', a: 'I came in with sales experience and finished in the top 3 on numbers in most months' },
      ],
      nums: [['Top 3', 'on the sales numbers, most months'], ['3', 'parts to the job: carts, retention, upsell'], ['1 year', 'my first job in London'], ['D2C', 'selling direct to customers']],
      weekLab: 'One call, start to finish',
      heads: { did: 'One call at a time.', week: 'From a left cart to a comeback.' },
      steps: [['Step 1', 'Cart', 'A shopper leaves before paying', 'cart'], ['Step 2', 'Call', 'Ask what stopped them', 'phone'], ['Step 3', 'Help', 'Answer, and suggest what fits', 'chat'], ['Step 4', 'Order', 'The cart is completed', 'check'], ['Step 5', 'Return', 'A follow-up for the next order', 'loop']],
      proudLab: 'Looking back',
      proud: 'A new city and a new team, and my name stayed near the top of the board.',
      tools: ['Phone sales', 'Cart recovery', 'Upselling', 'Customer retention'],
    },
    c5: {
      n: 5, logo: 'assets/logos/c5.svg', co: 'Gigloft', role: 'Presentation and Data Consultant', when: 'Jan 2020 – Feb 2021', where: 'Freelance, remote',
      line: 'Where I started earning: a side hustle built on Canva, editing and a creative eye, selling presentations to clients on Gigloft.',
      facts: [['How it started', 'A side hustle, because I was good at Canva and editing'], ['What I sold', 'Presentations, and design work like them'], ['How clients came', 'Through my PPT gigs on Gigloft'], ['Earned', 'A steady side income']],
      walk: { h: 'A skill, and no clients yet.', p: 'I was good at Canva and editing, and I had a creative mind. So I put my presentation work up on Gigloft, and clients started coming in to ask for decks and similar work.', pts: ['Canva and editing', 'Gigs built around my PPTs', 'Clients found me on Gigloft'] },
      did: [
        { t: 'Gigs that sold the work', a: 'Listed my presentations on Gigloft so clients could see the work and order' },
        { t: 'Decks, made to order', a: 'PPTs and similar design work for clients, briefed and delivered remotely' },
        { t: 'Canva and editing', a: 'The core skills then, and they still show in everything I build today' },
      ],
      nums: [['£12k', 'earned from freelance work'], ['14', 'months on Gigloft'], ['PPTs', 'and design work like them'], ['Remote', 'clients, wherever they were']],
      weekLab: 'How an order went',
      heads: { did: 'A skill, turned into income.', week: 'From gig to delivered files.' },
      steps: [['Step 1', 'Gig', 'A client finds my PPT gig', 'search'], ['Step 2', 'Brief', 'They send what they need', 'chat'], ['Step 3', 'Design', 'Canva or PowerPoint, plus editing', 'pen'], ['Step 4', 'Revise', 'Changes until it is right', 'loop'], ['Step 5', 'Deliver', 'Files handed over', 'send']],
      proudLab: 'Looking back',
      proud: 'The first money I earned from my own skills, before my first job in London.',
      tools: ['Canva', 'PowerPoint', 'Editing', 'Gigloft'],
    },
  };

  /* ---------- the signature piece at the top of each page ---------- */
  const HERO = {
    // a control room: live tiles and a log of what the systems are doing
    c1: () => `<div class="hv hv-c1" aria-hidden="true">
      <div class="t t1"><span>Enrolment → LMS</span><b>4.2s</b><em>was about 40 min by hand</em></div>
      <div class="t t2"><span>Bulk enrolment</span><b>20 <small>at once</small></b><svg viewBox="0 0 120 30"><path d="M0 24 L15 20 L30 22 L45 14 L60 16 L75 9 L90 11 L105 5 L120 7"/></svg></div>
      <div class="t t3"><span>Coach call queue</span><ol class="q"><li><i style="--w:28%"></i>Learner 041<em>call first</em></li><li><i style="--w:46%"></i>Learner 112<em>today</em></li><li><i style="--w:71%"></i>Learner 087<em>this week</em></li></ol><em>ranked on attendance and feedback</em></div>
      <div class="t t4"><span>Systems</span><ul><li><i></i>Ops Tracker</li><li><i></i>Enrolment</li><li><i></i>Job portal</li><li><i></i>Cabin booking</li></ul></div>
      <div class="t t5 log"><span><i class="live"></i>Activity · London <b data-clk>--:--:--</b></span><ol data-log></ol></div>
    </div>`,
    // a hiring board: companies move from research to closed roles
    c2: () => `<div class="hv hv-c2" aria-hidden="true">${[['Found', 'job boards · n8n'], ['Pitched', 'placement partnership'], ['Onboarded', '~400 companies'], ['Placed', '350+ positions']].map(([h, s], i) => `<div class="col c${i}"><p><b>${h}</b><span>${s}</span></p>${[0, 1, 2].map((k) => `<div class="cd" style="--d:${(i * 3 + k) * 0.35}s"><i></i><b>Company ${String.fromCharCode(65 + ((i * 3 + k) % 26))}</b><span>${['Hiring 4 roles', 'Data analyst', 'Hiring 2 roles', 'Demo Thu', 'Proposal sent', 'Call booked', 'Profiles shared', '6 roles in', 'Interviews', 'Hired · 3', 'Hired · 2', 'Hired · 5'][i * 3 + k]}</span></div>`).join('')}</div>`).join('')}</div>`,
    // an outreach inbox: the sequence goes out and the replies come back
    c3: () => `<div class="hv hv-c3" aria-hidden="true"><div class="ib"><p class="ib-h"><b>Outreach</b><span>Colleges · sample</span></p>${[['Day 1', 'College A · Administrator', 'An internship partnership for your students', 'Sent'], ['Day 3', 'College B · Principal', 'tech for your final years', 'Opened'], ['Re:', 'College C · Administrator', 'Yes, can you present on Thursday?', 'Reply'], ['Thu', 'College C · Faculty', 'Course presentation · AI/ML', 'Booked'], ['Day 10', 'College D · Administrator', 'Internship partnership agreed', 'Signed']].map(([d, w, s, st], i) => `<div class="m m${i}" style="--d:${i * 0.5}s"><span class="d">${d}</span><b>${w}</b><p>${s}</p><em class="${st.toLowerCase()}">${st}</em></div>`).join('')}</div><div class="lb"><p>My team vs target</p><div class="tg">${[[100, 'Met'], [110, 'Beat'], [130, 'Best']].map(([v, l], i) => `<span style="--h:${v / 130};--d:${1.2 + i * 0.25}s"><b>${v}%</b><i></i><em>${l}</em></span>`).join('')}<hr></div><em>Team lead · seven people</em></div></div>`,
    // a retail shelf, and a year of monthly reorders
    c4: () => `<div class="hv hv-c4" aria-hidden="true"><div class="shelf">${[['Face', 'tall'], ['Hair', 'pump'], ['Body', 'jar'], ['Hair', 'tall'], ['Face', 'drop'], ['Body', 'pump']].map(([t, s], i) => `<div class="p ${s}" style="--d:${i * 0.12}s"><i class="cap"></i><i class="bd"><span>${t}</span></i></div>`).join('')}<i class="board"></i></div><div class="wq"><div class="call" data-phase="ring"><div class="cl-h"><span class="av"><i></i><i></i>CB</span><p><b>Customer B</b><span data-st>Calling…</span></p><em data-tm></em></div><div class="wave">${Array.from({ length: 22 }, (_, i) => `<i style="--k:${i}"></i>`).join('')}</div><ul><li><i></i>Hair oil<b>1</b></li><li><i></i>Shampoo<b>1</b></li></ul><p class="cl-k">Cart left at checkout · sample</p></div><div class="top3"><p>Sales board</p><ol><li><b>1</b>Rep A</li><li class="me"><b>2</b>Me</li><li><b>3</b>Rep C</li></ol><em>Top 3, most months</em></div></div></div>`,
    // a freelancer's gig card and a fan of decks
    c5: () => `<div class="hv hv-c5" aria-hidden="true"><div class="gig"><div class="gh"><i>AM</i><p><b>Alex</b><span>Presentation designer</span></p></div><p class="gt">I will design a premium presentation for your business, in Canva or PowerPoint</p><div class="gm"><span>PPT design</span><span>Canva</span><span>Editing</span></div><p class="gf"><span>14 months</span><b>Remote</b></p></div><div class="orders" aria-hidden="true"></div><div class="fan">${[['Market entry', 'Board review'], ['Revenue by channel', 'bars'], ['Where we play', 'map'], ['Roadmap', 'steps']].map(([t, k], i) => `<div class="sl s${i}" style="--i:${i}"><p>${t}</p>${k === 'bars' ? `<div class="bars">${[0.5, 0.8, 0.65, 0.95].map((h) => `<i style="height:${h * 100}%"></i>`).join('')}</div>` : k === 'map' ? `<div class="dots">${[18, 62, 40, 75, 25, 55].map((x, j) => `<i style="left:${x}%;top:${[30, 22, 55, 60, 70, 40][j]}%"></i>`).join('')}</div>` : k === 'steps' ? `<div class="steps"><i></i><i></i><i></i><i></i></div>` : `<span>${k}</span>`}</div>`).join('')}</div></div>`,
  };

  const LOG = ['Enrolment form in · access granted 3.9s', 'Welcome kit queued', 'Onboarding call booked', 'Learner 041 rescored · attendance', 'Batch B-09 scheduled · host assigned', 'Role posted on the job portal', 'Cancellation logged', 'Incentive sheet reconciled'];


  /* ---------- the home page's language, carried into every chapter ---------- */
  const pad2 = (n) => String(n).padStart(2, '0');
  const IND = ['', 'i2', 'i1', 'i3'];
  // a headline broken into short staggered lines, like the home page's big type; every word blurs in on scroll
  function bigLines(text, max = 18) {
    const out = []; let cur = '';
    String(text).split(/\s+/).forEach((w) => { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    if (cur) out.push(cur);
    return out.map((l, i) => `<span class="ln ${IND[i % 4]}">${l.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ')}</span>`).join('');
  }
  const secHead = (n, label, h, note) => `<div class="co-sh"><p class="lab g co-sl"><span>(${pad2(n)})</span> ${esc(label)}</p><h3 class="big co-big">${bigLines(h)}</h3>${note ? `<p class="lab g co-sn">${esc(note)}</p>` : ''}</div>`;

  // line icons that draw themselves as the steps scroll in, same as "How I work" on the home page
  const P = (d) => `<path pathLength="1" d="${d}"/>`;
  const ICON = {
    search: P('M26 10a16 16 0 1 1 0 32a16 16 0 1 1 0-32') + P('M38 38L56 56') + '<circle cx="26" cy="26" r="3"/>',
    people: P('M14 22a8 8 0 1 0 16 0a8 8 0 1 0-16 0') + P('M6 52c0-10 7-16 16-16s16 6 16 16') + P('M36 20a7 7 0 1 0 14 0a7 7 0 1 0-14 0') + P('M42 34c9 0 16 6 16 15') + '<circle cx="22" cy="22" r="2.5"/>',
    bolt: P('M36 6L14 36h16l-4 22 24-32H34z') + '<circle cx="50" cy="12" r="3"/>',
    chat: P('M8 12h48v28H28L16 52V40H8z') + '<circle cx="22" cy="26" r="2.5"/><circle cx="32" cy="26" r="2.5"/><circle cx="42" cy="26" r="2.5"/>',
    screen: P('M8 10h48v32H8z') + P('M32 42v12') + P('M20 54h24') + P('M16 34l10-10 8 6 12-12') + '<circle cx="46" cy="18" r="3"/>',
    check: P('M32 4a28 28 0 1 1 0 56a28 28 0 1 1 0-56') + P('M18 33l9 9 19-20') + '<circle cx="46" cy="22" r="3"/>',
    star: P('M32 6l7 18h19L43 36l6 20-17-12-17 12 6-20L6 24h19z') + '<circle cx="32" cy="32" r="3"/>',
    mail: P('M8 14h48v36H8z') + P('M8 14l24 20 24-20') + '<circle cx="32" cy="34" r="3"/>',
    doc: P('M14 6h26l10 10v42H14z') + P('M40 6v10h10') + P('M22 30h20') + P('M22 40h20') + P('M22 50h12') + '<circle cx="46" cy="50" r="3"/>',
    cart: P('M4 10h9l7 30h31l6-22H17') + '<circle cx="24" cy="50" r="3.2"/><circle cx="47" cy="50" r="3.2"/>',
    phone: P('M18 8l10 2 4 12-7 5c3 7 8 12 15 15l5-7 12 4 2 10c-2 4-6 6-10 6C27 55 9 37 9 18c0-4 2-8 6-10z') + P('M38 8a18 18 0 0 1 18 18') + '<circle cx="56" cy="26" r="2.5"/>',
    loop: P('M50 24A20 20 0 1 0 54 38') + P('M52 10v14H38') + '<circle cx="32" cy="32" r="3"/>',
    pen: P('M44 8l12 12-30 30H14V38z') + P('M38 14l12 12') + '<circle cx="14" cy="50" r="3"/>',
    send: P('M6 30L58 8 44 56 32 36z') + P('M32 36L58 8') + '<circle cx="32" cy="36" r="3"/>',
  };
  const icon = (k) => `<svg class="st-ill" viewBox="0 0 64 64" aria-hidden="true">${ICON[k] || ICON.check}</svg>`;

  // the certificate, flattened from my photo: it rises into place, catches the light and tilts with the pointer
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 0C12.8 8 16 11.2 24 12 16 12.8 12.8 16 12 24 11.2 16 8 12.8 0 12 8 11.2 11.2 8 12 0Z"/></svg>';
  function award(n, a) {
    return `<section class="co-award">
      <div class="aw-copy"><p class="lab g co-sl"><span>(${pad2(n)})</span> Recognition</p><h3>${esc(a.h)}</h3><p class="aw-when">${esc(a.when)}</p><p class="aw-p">${esc(a.p)}</p>
        <dl>${a.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
      <figure class="aw-fig" data-cur="Top Performer">
        <div class="aw-card"><img src="${a.img}-1600.webp" srcset="${a.img}-960.webp 960w, ${a.img}-1600.webp 1600w" sizes="(max-width: 860px) 92vw, 58vw" width="1600" height="1131" alt="${esc(a.alt)}" loading="lazy" decoding="async"><i class="aw-sheen"></i><i class="aw-glare"></i><i class="aw-star s1">${STAR}</i><i class="aw-star s2">${STAR}</i><i class="aw-star s3">${STAR}</i></div>
        <figcaption class="lab"><span class="g">(Fig. ${pad2(n)})</span> Certificate of Appreciation · Kitepoint</figcaption>
      </figure>
    </section>`;
  }

  // the rows of what I built or changed; shared by the template and the custom pages
  const rowsHTML = (c) => c.did.map((d, i) => `<li class="co-row"${d.c ? ` data-case="${d.c}" role="button" tabindex="0" data-cur="Open case · ${esc(d.t)}"` : ''} data-i="${i}"><p class="r-n lab"><span class="g">(${pad2(i + 1)})</span>&nbsp; ${d.c ? 'Case study' : d.b ? 'Before and after' : 'What I did'}</p><h4 class="r-name">${esc(d.t)}</h4><div class="r-d">${d.b ? `<p class="lab g"><span>Before</span> ${esc(d.b)}</p>` : ''}<p class="lab">${d.b ? '<span>After</span> ' : ''}${esc(d.a)}</p></div><p class="r-o lab">${d.c ? 'Open ↗' : ''}</p></li>`).join('');
  const heroTop = (c, key) => `<div class="co-top">${c.logo ? `<span class="co-logo"><img src="${c.logo}" alt="${esc(c.co)}"></span>` : ''}<p>Chapter ${pad2(c.n)} of 05</p><p>${esc(c.when)}</p></div>
        <div class="co-id"><h2 class="co-name" style="--len:${Math.max(...c.co.split(' ').map((w) => w.length)) + (key === 'c5' ? 1 : 0)}">${esc(c.co)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</h2><p class="co-role">${esc(c.role)}<span>${esc(c.where)}</span></p><p class="co-line">${esc(c.line)}</p></div>`;
  const VIEWS = () => window.PFChapterViews || {};

  function render(key) {
    const c = CH[key]; if (!c) return '';
    const V = VIEWS()[key]; if (V) return V.render(c, { esc, pad2, secHead, bigLines, rowsHTML, heroTop, icon, award });
    const H = c.heads || {};
    let n = 0;
    const rows = c.did.map((d, i) => `<li class="co-row"${d.c ? ` data-case="${d.c}" role="button" tabindex="0" data-cur="Open case · ${esc(d.t)}"` : ''} data-i="${i}"><p class="r-n lab"><span class="g">(${pad2(i + 1)})</span>&nbsp; ${d.c ? 'Case study' : d.b ? 'Before and after' : 'What I did'}</p><h4 class="r-name">${esc(d.t)}</h4><div class="r-d">${d.b ? `<p class="lab g"><span>Before</span> ${esc(d.b)}</p>` : ''}<p class="lab">${d.b ? '<span>After</span> ' : ''}${esc(d.a)}</p></div><p class="r-o lab">${d.c ? 'Open ↗' : ''}</p></li>`).join('');
    return `<article class="co co-${key} ty-main">
      <header class="co-hero">
        <div class="co-top">${c.logo ? `<span class="co-logo"><img src="${c.logo}" alt="${esc(c.co)}"></span>` : ''}<p>Chapter ${pad2(c.n)} of 05</p><p>${esc(c.when)}</p></div>
        <div class="co-id"><h2 class="co-name" style="--len:${Math.max(...c.co.split(' ').map((w) => w.length)) + (key === 'c5' ? 1 : 0)}">${esc(c.co)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</h2><p class="co-role">${esc(c.role)}<span>${esc(c.where)}</span></p><p class="co-line">${esc(c.line)}</p></div>
        <figure class="co-fig">${HERO[key]()}<figcaption class="lab"><span class="g">(Fig. 01)</span> ${key === 'c1' ? 'The control room' : key === 'c2' ? 'The hiring board' : key === 'c3' ? 'The outreach inbox' : key === 'c4' ? 'The shelf and the call' : 'The gig and the decks'} · illustration, sample data</figcaption></figure>
      </header>
      <dl class="co-facts">${c.facts.map(([k, v]) => `<div><dt>(${esc(k)})</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <section class="co-walk">${secHead(++n, 'What I walked into', H.walk || c.walk.h)}<div class="co-body"><p>${esc(c.walk.p)}</p><ul>${c.walk.pts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></section>
      ${c.ladder ? `<section class="co-ladder">${secHead(++n, 'Four roles', 'Four roles, each one bigger.')}<ol>${c.ladder.map(([w, t, d], i) => `<li style="--i:${i}"><span>${esc(w)}</span><b>${esc(t)}</b><p>${esc(d)}</p></li>`).join('')}</ol></section>` : ''}
      <section class="co-did">${secHead(++n, 'What I changed', H.did || 'What I changed.', c.did.some((d) => d.c) ? 'Hover a row to preview it. Rows marked Open take you to the case.' : '')}<ol class="co-rows">${rows}</ol>${c.more ? `<p class="co-more"><span class="lab g">Also built here</span>${c.more.map(([k, t]) => `<button type="button" class="lab" data-case="${k}" data-cur="Open case · ${esc(t)}">${esc(t)} ↗</button>`).join('')}</p>` : ''}</section>
      <section class="co-num">${secHead(++n, 'In numbers', 'The numbers that moved.')}<div class="co-nums">${c.nums.map(([v, l]) => `<div><b data-v="${esc(v)}"${v.length > 5 ? ' class="sm"' : ''}>${esc(v)}</b><p class="lab">${esc(l)}</p></div>`).join('')}</div></section>
      ${c.race ? `<section class="co-race">${secHead(++n, 'The race', 'About 40 minutes, now seconds.')}<div class="co-ba"><p class="lab g">(${esc(c.race.lab)})</p><div class="ba-row"><span class="lab">Before</span><span class="ba-bar"><i style="--w:1"></i></span><b class="lab" data-race="${c.race.before[0]}">00:00</b></div><div class="ba-row now"><span class="lab">After</span><span class="ba-bar"><i style="--w:.012"></i></span><b class="lab" data-race="${c.race.after[0]}">00:00</b></div><p class="lab g co-ba-k"><span>${esc(c.race.before[1])} by hand</span><span>${esc(c.race.after[1])} with the flow</span></p></div></section>` : ''}
      ${c.award ? award(++n, c.award) : ''}
      ${c.climb ? `<section class="co-climb">${secHead(++n, 'My team against its target', 'Past the target, then further.')}<ol>${c.climb.map(([v, l], i) => `<li style="--h:${v / 130};--i:${i}"><b>${v}%</b><i></i><span class="lab">${esc(l)}</span></li>`).join('')}</ol><p class="lab g">A team of six, measured against its monthly target. The dashed line marks 100%.</p></section>` : ''}
      <section class="co-see">${secHead(++n, 'See it work', 'Click around. It all works.', 'Sample data: names and numbers are not real.')}<div class="co-win"></div></section>
      ${c.steps ? `<section class="co-week">${secHead(++n, c.weekLab || 'A typical week', H.week || 'How the work ran.')}<ol class="co-steps" style="--n:${c.steps.length}">${c.steps.map(([d, t, p, ic]) => `<li class="co-step"><span class="st-bar"><i></i></span>${icon(ic)}<p class="lab g">(${esc(d)})</p><h4>${esc(t)}</h4><p class="lab st-t">${esc(p)}</p></li>`).join('')}</ol></section>` : ''}
      ${c.proud ? `<section class="co-proud"><div class="rings" aria-hidden="true"><i class="r1"></i><i class="r2"></i><i class="r3"></i></div><p class="lab g co-sl"><span>(${pad2(++n)})</span> ${esc(c.proudLab || 'Proudest moment')}</p><blockquote class="big co-quote">${bigLines(c.proud, 22)}</blockquote></section>` : ''}
      <section class="co-tools">${secHead(++n, 'Tools', 'What I worked with.')}<ul>${c.tools.map((t) => `<li class="lab">${esc(t)}</li>`).join('')}</ul></section>
    </article>`;
  }

  /* ---------- live behaviour ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let stop = () => {};
  function bind(root, key, scr, mount) {
    stop();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const timers = [], offs = [];
    const every = (ms, fn) => { const t = setInterval(() => { if (!root.isConnected || !root.closest('.case.on')) return stop(); fn(); }, ms); timers.push(t); };
    const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); offs.push(() => el.removeEventListener(ev, fn, o)); };
    stop = () => { timers.forEach(clearInterval); offs.forEach((f) => f()); timers.length = offs.length = 0; panel?.querySelector('.co-peek')?.remove(); panel?.querySelector('.co-grid')?.remove(); stop = () => {}; };

    const win = root.querySelector('.co-win'); if (win) mount(win, scr);
    const sc = root.closest('.cs-scroll'), panel = root.closest('.cs-panel');

    // the home page's bowed grid, drawn behind the chapter in its own colours
    const grid = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); grid.setAttribute('class', 'co-grid'); grid.setAttribute('aria-hidden', 'true');
    panel.prepend(grid);
    const drawGrid = () => {
      const W = panel.clientWidth, Hh = panel.clientHeight, cols = W > 860 ? 6 : 3, p = W > 860 ? 24 : 18, cw = (W - p * 2) / cols; let d = '';
      for (let i = 1; i < cols; i++) { const x = p + cw * i, bow = ((x - W / 2) / (W / 2)) * 16; d += `M${x.toFixed(1)} -20 Q${(x + bow).toFixed(1)} ${Hh / 2} ${x.toFixed(1)} ${Hh + 20} `; }
      [0.25, 0.5, 0.75].forEach((f) => { const y = Hh * f, bow = ((y - Hh / 2) / (Hh / 2)) * 22; d += `M-20 ${y.toFixed(1)} Q${W / 2} ${(y + bow).toFixed(1)} ${W + 20} ${y.toFixed(1)} `; });
      grid.setAttribute('viewBox', `0 0 ${W} ${Hh}`); grid.innerHTML = `<path d="${d}"/>`;
    };

    // words blur in as they scroll up, steps draw their icons, the fan opens
    const words = [...root.querySelectorAll('.co-big .w, .co-quote .w')].filter((el) => !el.closest('[data-pin]')).map((el) => ({ el, k: [...el.parentNode.children].indexOf(el), top: 0, v: -1 }));
    const steps = [...root.querySelectorAll('.co-step')];
    const fan = root.querySelector('.hv-c5 .fan'), hero = root.querySelector('.co-hero');
    const measure = () => { const st = sc.scrollTop, top = sc.getBoundingClientRect().top; words.forEach((w) => { w.el.style.transform = 'none'; }); words.forEach((w) => { w.top = w.el.getBoundingClientRect().top - top + st; w.v = -1; }); drawGrid(); };
    const frame = () => {
      raf = 0;
      const st = sc.scrollTop, Hh = sc.clientHeight;
      for (const w of words) {
        const y = w.top - st;
        const v = reduced ? 1 : easeOut(Math.min(clamp((Hh * 0.93 - y - w.k * Hh * 0.012) / (Hh * 0.18)), clamp((y + Hh * 0.04) / (Hh * 0.11))));
        if (Math.abs(v - w.v) < 0.004) continue;
        w.v = v; const s = w.el.style;
        s.opacity = v.toFixed(3); s.transform = v > 0.995 ? 'none' : `translate3d(0,${((1 - v) * 0.4).toFixed(3)}em,0)`;
        if (fine) s.filter = v > 0.995 ? 'none' : `blur(${((1 - v) * 9).toFixed(2)}px)`;
      }
      const top = sc.getBoundingClientRect().top;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect().top - top; s.style.setProperty('--p', (reduced ? 1 : easeOut(clamp((Hh * 0.92 - r - i * Hh * 0.04) / (Hh * 0.38)))).toFixed(3)); });
      if (fan && hero) fan.style.setProperty('--o', (reduced ? 0.6 : clamp(st / (hero.offsetHeight * 0.55))).toFixed(3));
    };
    let raf = 0; const kick = () => { raf = raf || requestAnimationFrame(frame); };
    on(sc, 'scroll', kick, { passive: true });
    const ro = new ResizeObserver(() => { measure(); kick(); }); ro.observe(root); offs.push(() => ro.disconnect());
    measure(); kick();
    root.querySelectorAll('img').forEach((im) => { if (!im.complete) on(im, 'load', () => { measure(); kick(); }); });

    // sections rise in; numbers count up like the home page's; the race runs
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; const t = e.target; io.unobserve(t); t.classList.add('in');
      if (t.classList.contains('co-num')) t.querySelectorAll('b[data-v]').forEach(count);
      if (t.classList.contains('co-race')) race(t);
    }), { root: sc, rootMargin: '0px 0px -12% 0px' });
    root.querySelectorAll('.co > section, .co-facts').forEach((s) => io.observe(s));
    offs.push(() => io.disconnect());
    function count(b) {
      const m = /^([~#£]?)(\d+(?:\.\d)?)([+%L]?)$/.exec(b.dataset.v); if (!m || reduced) return;
      const [, pre, num, suf] = m, to = +num, dec = num.includes('.') ? 1 : 0, t0 = performance.now(), D = 1700;
      const run = (t) => { const p = clamp((t - t0) / D), v = p >= 1 ? to : to * (1 - Math.pow(2, -10 * p)); b.textContent = pre + v.toFixed(dec) + suf; if (p < 1 && b.isConnected) requestAnimationFrame(run); };
      requestAnimationFrame(run);
    }
    function race(t) {
      t.querySelector('.co-ba').classList.add('on');
      t.querySelectorAll('b[data-race]').forEach((b, i) => {
        const to = +b.dataset.race, D = i ? 500 : 2200, t0 = performance.now() + (i ? 500 : 0);
        const fmt = (s) => `${pad2(Math.floor(s / 60))}:${pad2(Math.floor(s % 60))}`;
        const run = (now) => { const p = clamp((now - t0) / D); b.textContent = fmt(reduced ? to : to * p); if (p < 1 && b.isConnected) requestAnimationFrame(run); };
        requestAnimationFrame(run);
      });
    }

    // list rows: hovering one floats a preview beside the cursor, like Systems on the home page
    const rowsEl = root.querySelector('.co-rows');
    if (rowsEl && fine) {
      const peek = document.createElement('div'); peek.className = 'co-peek'; peek.setAttribute('aria-hidden', 'true'); panel.append(peek);
      let px = -500, py = -500, tx = -500, ty = -500, live = false, pr = 0;
      const c = CH[key];
      const move = () => { pr = 0; px += (tx - px) * 0.18; py += (ty - py) * 0.18; peek.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; if (live && (Math.abs(tx - px) > 0.5 || Math.abs(ty - py) > 0.5)) pr = requestAnimationFrame(move); };
      rowsEl.querySelectorAll('.co-row').forEach((li) => on(li, 'pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        const d = c.did[+li.dataset.i], r = (+li.dataset.i % 2 ? 1 : -1) * (1.2 + Math.random() * 1.2);
        peek.innerHTML = d.c && window.PFCases?.still
          ? `<div class="pk-shot" style="--r:${r}deg"><div class="fit" data-w="1180" data-h="760"><div class="fit-in" inert>${window.PFCases.still(d.c, 0)}</div></div></div>`
          : `<div class="pk-card" style="--r:${r}deg"><p class="lab"><span>${esc(c.co)}</span><span>(${pad2(+li.dataset.i + 1)})</span></p><b>${esc(d.t)}</b><p>${esc(d.a)}</p></div>`;
        const f = peek.querySelector('.fit'); if (f) { const inn = f.firstElementChild; inn.style.width = '1180px'; inn.style.height = '760px'; f.style.setProperty('--s', (f.clientWidth / 1180).toFixed(4)); }
        if (!live) { px = tx; py = ty; }
        live = true; peek.classList.add('on'); pr = pr || requestAnimationFrame(move);
      }));
      on(rowsEl, 'pointerleave', () => { live = false; peek.classList.remove('on'); });
      on(sc, 'pointermove', (e) => { tx = e.clientX + 30; ty = e.clientY - 120; if (live) pr = pr || requestAnimationFrame(move); }, { passive: true });
    }

    // the certificate tilts toward the pointer, and the light follows it
    const fig = root.querySelector('.aw-fig');
    if (fig && fine && !reduced) {
      let fr = 0, fx = 0.5, fy = 0.5;
      const paint = () => { fr = 0; fig.style.setProperty('--ry', `${(fx - 0.5) * 12}deg`); fig.style.setProperty('--rx', `${(0.5 - fy) * 9}deg`); fig.style.setProperty('--gx', `${fx * 100}%`); fig.style.setProperty('--gy', `${fy * 100}%`); };
      on(fig, 'pointermove', (e) => { const r = fig.getBoundingClientRect(); fx = (e.clientX - r.left) / r.width; fy = (e.clientY - r.top) / r.height; fig.classList.add('tilt'); fr = fr || requestAnimationFrame(paint); });
      on(fig, 'pointerleave', () => { fig.classList.remove('tilt'); fx = fy = 0.5; fr = fr || requestAnimationFrame(paint); });
    }

    const V = VIEWS()[key];
    if (V) return V.bind(root, { every, on, sc, panel, reduced, fine, kick, track: (fn) => offs.push(fn) });
    if (reduced) return;
    LIVE[key]?.(root, every);
  }

  /* ---------- one live piece per company ---------- */
  const LIVE = {
    // Northwind: the control room keeps London time, and its activity log keeps moving
    tech(root, every) {
      const clk = root.querySelector('[data-clk]'), log = root.querySelector('[data-log]');
      const tick = () => { if (clk) clk.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour12: false }); };
      tick(); every(1000, tick);
      if (!log) return;
      let k = 0;
      const push = () => {
        const t = new Date(Date.now() - (3 - Math.min(k, 3)) * 61000), hm = t.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hour12: false });
        const li = document.createElement('li'); li.innerHTML = `<span>${hm}</span>${LOG[k % LOG.length]}`;
        log.prepend(li); while (log.children.length > 4) log.lastChild.remove(); k++;
      };
      for (let i = 0; i < 4; i++) push();
      every(1800, push);
    },
    // Brightline: one company travels the hiring board, from found to placed, then the next one starts
    c2(root, every) {
      const cols = [...root.querySelectorAll('.hv-c2 .col')]; if (cols.length < 4) return;
      const NOTE = ['Hiring 3 roles', 'Partnership pitched', 'Onboarded · 3 roles', 'Hired · 3'];
      let name = 10, stage = 0;
      const card = document.createElement('div'); card.className = 'cd mv';
      const paint = () => { card.innerHTML = `<i></i><b>Company ${String.fromCharCode(65 + (name % 26))}</b><span>${NOTE[stage]}</span>`; };
      paint(); cols[0].querySelector('p').after(card);
      every(2200, () => {
        const a = card.getBoundingClientRect();
        stage = (stage + 1) % 4; if (!stage) name++;
        paint(); cols[stage].querySelector('p').after(card);
        const b = card.getBoundingClientRect();
        card.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) rotate(-3deg) scale(1.04)` }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' });
        card.classList.toggle('won', stage === 3);
      });
    },
    // Kitepoint: replies keep landing in the outreach inbox
    dev(root, every) {
      const ib = root.querySelector('.hv-c3 .ib'); if (!ib) return;
      const IN = [['Re:', 'College E · Administrator', 'Can you share the internship plan?', 'Reply'], ['Day 1', 'College F · Principal', 'An internship partnership for your students', 'Sent'], ['Thu', 'College E · Faculty', 'Course presentation · cyber security', 'Booked'], ['Re:', 'College G · Administrator', 'We would like to go ahead', 'Reply'], ['Day 10', 'College E · Administrator', 'Internship partnership agreed', 'Signed'], ['Day 3', 'College H · TPO', 'AI/ML for your final years', 'Opened']];
      let k = 0;
      every(2600, () => {
        const [d, w, s, st] = IN[k++ % IN.length];
        const m = document.createElement('div'); m.className = 'm live'; m.innerHTML = `<span class="d">${d}</span><b>${w}</b><p>${s}</p><em class="${st.toLowerCase()}">${st}</em>`;
        ib.querySelector('.ib-h').after(m);
        const ms = ib.querySelectorAll('.m'); if (ms.length > 5) ms[ms.length - 1].remove();
      });
    },
    // Juniper: the call card rings, connects, and the cart turns into an order
    c4(root, every) {
      const call = root.querySelector('.hv-c4 .call'); if (!call) return;
      const st = call.querySelector('[data-st]'), tm = call.querySelector('[data-tm]');
      let t = 0;
      every(1000, () => {
        t = (t + 1) % 14;
        const phase = t < 3 ? 'ring' : t < 11 ? 'talk' : 'done';
        call.dataset.phase = phase;
        st.textContent = phase === 'ring' ? 'Calling…' : phase === 'talk' ? 'On call' : 'Order placed ✓';
        tm.textContent = phase === 'talk' ? `00:${pad2((t - 2) * 7)}` : phase === 'done' ? '2 items' : '';
      });
    },
    // Gigloft: orders pop in beside the gig
    fiv(root, every) {
      const box = root.querySelector('.hv-c5 .orders'); if (!box) return;
      const O = [['New order', 'Pitch deck · 12 slides'], ['Order delivered', 'Sales deck · revisions done'], ['New order', 'Event presentation · Canva'], ['5-star review', '“Exactly what we needed”'], ['New order', 'Company profile · PPT']];
      let k = 0;
      const pop = () => {
        const [h, s] = O[k++ % O.length]; const el = document.createElement('p'); el.className = 'od'; el.innerHTML = `<i></i><b>${h}</b><span>${s}</span>`;
        box.prepend(el); while (box.children.length > 1) box.lastChild.remove();
      };
      pop(); every(3200, pop);
    },
  };

  return { has: (k) => !!CH[k], render, bind, CH, LIVE };
})();
