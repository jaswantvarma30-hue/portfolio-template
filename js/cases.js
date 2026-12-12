/* Case studies: every project, system and role opens a preview with real screens.
   All names and numbers inside the previews are sample data. */
window.PFCases = (() => {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $$ = (s, r) => [...r.querySelectorAll(s)];

  /* ---------- tiny UI kit ---------- */
  const chip = (t, c = '') => `<span class="ui-chip ${c}">${t}</span>`;
  const kpis = (arr) => `<div class="ui-kpis" style="--n:${arr.length}">${arr.map(([l, v, d, dc]) => `<div class="ui-kpi"><span>${l}</span><b>${v}</b>${d ? `<em class="${dc || ''}">${d}</em>` : ''}</div>`).join('')}</div>`;
  const table = (cols, rows, cls = '') => `<div class="ui-tw"><table class="ui-table ${cls}"><thead><tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr${r.attr ? ' ' + r.attr : ''}>${(r.cells || r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const head = (h, sub, right = '') => `<div class="ui-top"><div><h4 class="ui-h">${h}</h4><p class="ui-sub">${sub}</p></div>${right}</div>`;
  const seg = (items, on = 0, act = '') => `<div class="ui-seg">${items.map((t, i) => `<button type="button" class="${i === on ? 'on' : ''}" ${act ? `data-${act}="${i}"` : ''}>${t}</button>`).join('')}</div>`;
  const card = (title, body, cls = '') => `<div class="ui-card ${cls}">${title ? `<p class="ui-ct">${title}</p>` : ''}${body}</div>`;
  const prog = (p, cls = '') => `<span class="ui-prog ${cls}"><i style="width:${Math.round(p * 100)}%"></i></span>`;
  function line(pts, w = 360, h = 96) {
    const step = w / (pts.length - 1);
    const P = pts.map((p, i) => [i * step, h - p * h + 4]);
    const d = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    return `<svg class="ui-line" viewBox="0 0 ${w} ${h + 8}" preserveAspectRatio="none"><path class="ar" d="${d} L${w} ${h + 8} L0 ${h + 8} Z"/><path class="ln" d="${d}"/>${P.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`).join('')}</svg>`;
  }
  const cols = (data, labels) => `<div class="ui-cols">${data.map((d, i) => `<div><span class="v">${d.t || ''}</span><div class="st">${d.parts.map((p, k) => `<i class="p${k}" style="height:${(p * 100).toFixed(0)}%"></i>`).join('')}</div><span class="l">${labels[i]}</span></div>`).join('')}</div>`;
  const hbars = (rows) => `<div class="ui-hbars">${rows.map(([l, p, t, c]) => `<div><span>${l}</span><span class="b"><i class="${c || ''}" style="width:${(p * 100).toFixed(0)}%"></i></span><b>${t}</b></div>`).join('')}</div>`;
  const toastIn = (root, msg) => { const t = root.closest('.ui-win').querySelector('.ui-toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1800); };

  // A spreadsheet, the way these jobs usually start.
  function sheet(name, colsH, rows, fx = '') {
    const cell = (c) => {
      let cls = '', v = String(c);
      if (v.startsWith('!')) { cls = 'hl'; v = v.slice(1); }
      else if (v.startsWith('?')) { cls = 'bad'; v = v.slice(1); }
      else if (v.startsWith('#')) { cls = 'cm'; v = v.slice(1); }
      else if (v.startsWith('~')) { cls = 'ok'; v = v.slice(1); }
      return `<td class="${cls}">${v}</td>`;
    };
    return `<div class="ui-sheet"><div class="ss-tb"><b>${name}</b><span>File&nbsp; Edit&nbsp; View&nbsp; Insert&nbsp; Format&nbsp; Data</span></div><div class="ss-fx"><i>fx</i><span>${fx}</span></div><div class="ui-tw"><table><thead><tr><th></th>${colsH.map((_, i) => `<th>${String.fromCharCode(65 + i)}</th>`).join('')}</tr></thead><tbody><tr class="hd"><td>1</td>${colsH.map((c) => `<td>${c}</td>`).join('')}</tr>${rows.map((r, i) => `<tr><td>${i + 2}</td>${r.map(cell).join('')}</tr>`).join('')}</tbody></table></div><div class="ss-tabs"><span class="on">Sheet1</span><span>Copy of Sheet1</span><span>FINAL_v3</span><span>FINAL_v3 (2)</span></div></div>`;
  }

  /* ---------- sample data ---------- */
  const L = (n) => `Learner ${String(n).padStart(3, '0')}`;
  const RISK = { on: ['On track', 'a'], watch: ['Watch', 'w'], crit: ['Critical', 'r'], never: ['Never attended', 'r'], paused: ['Paused', ''], resolved: ['Resolved', 'k'] };
  const LEARNERS = [
    [14, 'B-07 Weekend', 'Counsellor A', 94, '9 / 10', 'on'], [15, 'B-09 Hindi', 'Counsellor B', 61, '6 / 10', 'watch'], [16, 'B-07 Weekend', 'Counsellor C', 88, '8 / 10', 'on'],
    [17, 'B-11 Tamil', 'Counsellor D', 0, '–', 'never'], [18, 'B-09 Hindi', 'Counsellor A', 72, '4 / 10', 'watch'], [19, 'B-12 AI', 'Counsellor B', 79, '2 / 10', 'crit'],
    [20, 'B-11 Tamil', 'Counsellor C', 90, '9 / 10', 'resolved'], [21, 'B-12 AI', 'Counsellor D', 41, '–', 'crit'], [22, 'B-07 Weekend', 'Counsellor A', 85, '7 / 10', 'on'], [23, 'B-09 Hindi', 'Counsellor C', 0, '–', 'paused'],
  ];
  const ROLES = {
    Admin: [[0, 1, 2, 3, 4, 5], [], 'Full access, every action logged.'],
    Operations: [[0, 1, 2, 3, 5], [], 'Needs contact details to onboard and allocate batches.'],
    'Learner Success': [[0, 1, 2, 3, 5], [], 'Calls learners when a risk flag goes up.'],
    Academics: [[0, 3, 5], [], 'Sees progress and risk, never contact details.'],
    Instructor: [[0, 3], [], 'Only their own batches and attendance.'],
    Finance: [[0, 2, 4], [2], 'Sees fee status. Email stays masked until a payment issue is opened.'],
    Sales: [[0, 1, 4], [1], 'Sees whether a closed lead was enrolled. Phone stays masked.'],
  };
  const RCOLS = ['Learner', 'Phone', 'Email', 'Attendance', 'Fee', 'Risk'];
  const RROWS = [[L(14), '+91 98450 11214', 'l014@mail.test', '94%', 'Paid', 'On track'], [L(15), '+91 99001 22315', 'l015@mail.test', '61%', 'EMI', 'Watch'], [L(17), '+91 90080 33417', 'l017@mail.test', '0%', 'Due', 'Never attended'], [L(19), '+91 97411 44519', 'l019@mail.test', '79%', 'Paid', 'Critical']];
  const mask = (v) => v.slice(0, 3) + v.slice(3).replace(/[0-9a-z]/gi, '•');
  function roleView(role) {
    const [vis, masked, note] = ROLES[role];
    return `<div class="ui-tw"><table class="ui-table"><thead><tr>${RCOLS.map((c, i) => `<th class="${vis.includes(i) ? '' : 'na'}">${c}</th>`).join('')}</tr></thead><tbody>${RROWS.map((r) => `<tr>${r.map((v, i) => `<td class="${vis.includes(i) ? '' : 'na'}${masked.includes(i) ? ' mk' : ''}">${vis.includes(i) ? esc(masked.includes(i) ? mask(v) : v) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="ui-note"><b>${role}:</b> ${note}</p>`;
  }
  const roleScreen = (title) => ({
    name: title,
    html: () => head('Who sees what', 'One tracker, six roles · switch the role') + seg(Object.keys(ROLES), 0, 'role') + `<div class="rv" style="margin-top:12px">${roleView('Admin')}</div>`,
    bind: (root) => $$('[data-role]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-role]', root).forEach((x) => x.classList.toggle('on', x === b)); root.querySelector('.rv').innerHTML = roleView(b.textContent); })),
  });

  /* ---------- Ops Tracker ---------- */
  const ltDash = {
    name: 'Dashboard',
    html: () => head('Good afternoon, team', '1,180 active learners across 3 programmes', seg(['All programmes', 'Last 6 months'])) +
      kpis([['Active learners', '1,180', '+64 this month', 'up'], ['Healthy', '72%', '+3 pts', 'up'], ['Attendance, last week', '83.6%', '−1 pt', 'dn'], ['Enrolments, Nov', '198', '+9%', 'up'], ['Open escalations', '64', '18 never attended', 'dn']]) +
      `<div class="ui-grid2">${card('Learner health', `<div class="ui-stack"><i class="s0" style="width:66%"></i><i class="s1" style="width:16%"></i><i class="s2" style="width:9%"></i><i class="s3" style="width:9%"></i></div><p class="ui-legend"><span><b class="s0"></b>780 healthy</span><span><b class="s1"></b>190 watch</span><span><b class="s2"></b>104 critical</span><span><b class="s3"></b>106 paused</span></p><p class="ui-ct" style="margin-top:16px">Attendance by week</p>${line([0.58, 0.66, 0.62, 0.71, 0.69, 0.78, 0.75, 0.84])}<p class="ui-ct" style="margin-top:14px">Enrolments by month</p>${cols([{ t: 132, parts: [0.3, 0.2, 0.15] }, { t: 158, parts: [0.34, 0.24, 0.18] }, { t: 149, parts: [0.33, 0.22, 0.17] }, { t: 176, parts: [0.38, 0.26, 0.2] }, { t: 181, parts: [0.4, 0.27, 0.2] }, { t: 198, parts: [0.44, 0.29, 0.22] }], ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'])}`)}
      ${card('Worth a look', `<div class="ui-list">${[['21', 'learners have never attended a class'], ['8', 'missed 4 or more classes in a row'], ['37', 'partial payments fall due this week'], ['12', 'gave a rating of 2 or less']].map(([n, t]) => `<div class="ui-li"><b>${n}</b><span>${t}</span></div>`).join('')}</div>`)}</div>`,
  };
  const ltLearners = {
    name: 'Learners',
    html: () => head('Learners', 'Risk is recalculated after every attendance upload, rating and call') + seg(['Risk: any', 'Critical', 'Watch', 'On track'], 0, 'rf') +
      `<div class="lrows" style="margin-top:12px">${ltRows('any')}</div>`,
    bind: (root) => $$('[data-rf]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-rf]', root).forEach((x) => x.classList.toggle('on', x === b)); root.querySelector('.lrows').innerHTML = ltRows(['any', 'crit', 'watch', 'on'][+b.dataset.rf]); })),
  };
  function ltRows(f) {
    const rows = LEARNERS.filter((r) => f === 'any' || r[5] === f || (f === 'crit' && r[5] === 'never'));
    return table(['Learner', 'Batch', 'Counsellor', 'Attendance', 'Last rating', 'Risk'], rows.map(([n, b, c, a, rt, rk]) => [`<b>${L(n)}</b>`, b, c, `<span class="ui-num">${a}%</span>`, rt, chip(RISK[rk][0], RISK[rk][1])]));
  }
  const CALLS = { P0: [[17, 'B-11 Tamil', 'Attendance follow-up', 'Counsellor D'], [23, 'B-09 Hindi', 'Attendance follow-up', 'Counsellor C'], [31, 'B-12 AI', 'LMS credentials', 'Counsellor B']], P1: [[19, 'B-12 AI', 'Low rating', 'Counsellor B'], [21, 'B-12 AI', 'Missed 4 in a row', 'Counsellor D']], P2: [[15, 'B-09 Hindi', 'Check-in', 'Counsellor B'], [18, 'B-09 Hindi', 'Fee reminder', 'Counsellor A']] };
  const ltCalling = {
    name: 'Calling',
    html: () => head('Calling', 'Learners queued by priority, so the most at-risk get a call first') + seg(['P0 · Never attended  3', 'P1 · Missed or low rating  2', 'P2 · Everyone else  2'], 0, 'pq') + `<div class="cq" style="margin-top:12px">${callRows('P0')}</div>`,
    bind: (root) => {
      const draw = (k) => { root.querySelector('.cq').innerHTML = callRows(k); wire(); };
      const wire = () => $$('[data-log]', root).forEach((b) => b.addEventListener('click', () => { const td = b.closest('tr').querySelector('.cs'); td.innerHTML = chip('Called · just now', 'k'); b.disabled = true; b.textContent = 'Logged'; toastIn(root, 'Call logged. Risk recalculated.'); }));
      $$('[data-pq]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-pq]', root).forEach((x) => x.classList.toggle('on', x === b)); draw(['P0', 'P1', 'P2'][+b.dataset.pq]); }));
      wire();
    },
  };
  const callRows = (k) => table(['Learner', 'Batch', 'Reason', 'Assigned to', 'Status', ''], CALLS[k].map(([n, b, r, a]) => ({ cells: [`<b>${L(n)}</b>`, b, r, a, `<span class="cs">${chip('Not called yet')}</span>`, `<button type="button" class="ui-btn" data-log>Log call</button>`] })));
  const BATCHES = [['B-12', 'AI · Dec cohort', '9 Dec', 'Mon–Fri · 8–10 PM', 'Instructor A', 46, 90, 12], ['B-13', 'Tamil · Dec cohort', '9 Dec', 'Mon–Fri · 8–10 PM', 'Instructor B', 52, 90, 12], ['B-14', 'Telugu · Dec cohort', '8 Dec', 'Mon–Fri · 7:30–9:30 PM', 'Instructor C', 88, 120, 14], ['B-15', 'Weekend · Dec cohort', '14 Dec', 'Sat–Sun · 4–7 PM', 'Instructor D', 41, 60, 18]];
  const ltBatches = {
    name: 'Batches',
    html: () => head('Batch overview', '4 enrolling now · next orientation 8 Dec', seg(['All', 'Weekday', 'Weekend'])) +
      table(['Batch', 'Starts', 'Timings', 'Instructor', 'Enrolled', 'Window'], BATCHES.map(([c, n, s, t, ins, e, cap, d]) => [`${chip(c, 'k')} <b>${n}</b>`, s, t, ins, `<span class="ui-num">${e} / ${cap}</span>${prog(e / cap)}`, `${prog(1 - d / 30, 'w')}<small>closes in ${d} days</small>`])),
  };
  const ltPerf = {
    name: 'Performance',
    html: () => head('My performance', 'Counsellor A · November') + `<div class="ui-grid2 eq">${card('', `<div class="ui-tier"><i>G</i><div><span>Current tier</span><b>Gold closer</b><p>18 enrolments this month · 4 more for Platinum</p>${prog(0.78, 'a')}</div></div>`)}${card('', `<div class="ui-tier"><i class="o">12</i><div><span>Calling streak</span><b>12 days</b><p>in a row with 25+ calls</p></div></div>`)}</div>` +
      card('November leaderboard', `<div class="ui-pod"><div class="p2"><span>Counsellor A · you</span><small>18 enrolments</small><i>2</i></div><div class="p1"><span>Counsellor B</span><small>21 enrolments</small><i>1</i></div><div class="p3"><span>Counsellor C</span><small>15 enrolments</small><i>3</i></div></div>`),
  };

  /* ---------- Ops crash course ---------- */
  const ccOver = {
    name: 'Overview',
    html: () => head('Good morning', 'Day 06 of 30 · Stage 2, Systems') + `<div class="ui-grid2">${card('', `<span class="ui-kick">Today · lesson 06</span><h5 class="ui-h2">Reconcile attendance with the LMS</h5><p class="ui-p">Match the attendance export to LMS activity, find the gaps and decide who needs a call, using evidence instead of memory.</p><div class="ui-row"><span class="ui-chip">60 minutes</span><span class="ui-chip">Worked example</span><span class="ui-chip">Drill</span><span class="ui-chip">5-question check</span></div><button type="button" class="ui-btn big" data-start>Start lesson</button>`)}${card('Course completion', `<div class="ui-ring" style="--p:.2"><b>20%</b><span>6 of 30 days</span></div>`)}</div>` +
      kpis([['Current streak', '5 days'], ['Points', '340'], ['Average check score', '86%'], ['Revision due', '2 topics']]),
    bind: (root) => root.querySelector('[data-start]')?.addEventListener('click', () => toastIn(root, 'Lesson 06 opened. Timer started.')),
  };
  const STAGES = ['Foundations', 'Systems', 'Escalations', 'Data', 'Leadership'];
  const ccJourney = {
    name: 'Journey',
    html: () => head('Your 30-day journey', 'One lesson per working day · revision returns on day 1, 3 and 7') + `<div class="ui-journey">${STAGES.map((s, k) => `<div class="jr"><span>${s}</span><div>${Array.from({ length: 6 }, (_, i) => { const d = k * 6 + i + 1; const st = d < 6 ? 'done' : d === 6 ? 'now' : 'lock'; return `<i class="${st}" title="Day ${d}">${String(d).padStart(2, '0')}</i>`; }).join('')}</div></div>`).join('')}</div><p class="ui-legend"><span><b class="s0"></b>Done</span><span><b class="sA"></b>Today</span><span><b class="s3"></b>Locked</span></p>`,
  };
  const ccLesson = {
    name: 'Lesson',
    html: () => head('Lesson 06 · Reconcile attendance', 'Worked example, then a drill') + card('Worked example', table(['Learner', 'Attendance export', 'LMS activity', 'Result'], [[L(14), 'Present', 'Watched 52 min', chip('Match', 'a')], [L(15), 'Present', 'No login', chip('Gap', 'r')], [L(17), 'Absent', 'No login', chip('Call today', 'w')]])) +
      card('Drill · question 2 of 5', `<p class="ui-p"><b>A learner shows present in the export but has no LMS login all week. What do you check first?</b></p><div class="ui-opts">${['Mark them absent and move on', 'Check whether their LMS account was ever created', 'Escalate to the instructor'].map((o, i) => `<button type="button" data-opt="${i}">${o}</button>`).join('')}</div><p class="ui-fb"></p>`),
    bind: (root) => $$('[data-opt]', root).forEach((b) => b.addEventListener('click', () => {
      const ok = b.dataset.opt === '1';
      $$('[data-opt]', root).forEach((x) => x.classList.remove('ok', 'no')); b.classList.add(ok ? 'ok' : 'no');
      root.querySelector('.ui-fb').textContent = ok ? 'Right. A missing LMS account explains the gap and is fixed in minutes.' : 'Not quite. Rule out a missing LMS account before anything else.';
    })),
  };
  const ccRev = {
    name: 'Revision',
    html: () => head('Revision', 'Each topic comes back 1, 3 and 7 days later with a new scenario') + `<div class="ui-list">${[['Due today', 'Enrolment checks end to end', 'Day 1 return'], ['Due today', 'Batch allocation rules', 'Day 3 return'], ['In 2 days', 'Writing a clean handover', 'Day 3 return'], ['In 4 days', 'First-week learner calls', 'Day 7 return']].map(([w, t, r]) => `<div class="ui-li"><b class="sm">${w}</b><span>${t}</span>${chip(r)}</div>`).join('')}</div>`,
  };
  const ccExam = {
    name: 'Final exam',
    html: () => head('Final exam', 'Opens on day 30') + card('', `<div class="ui-lock"><b>Locked</b><p>24 days to go. The exam mixes every stage, with scenarios you have not seen.</p></div>`) + card('Readiness by stage', hbars([['Foundations', 0.92, '92%'], ['Systems', 0.4, 'In progress'], ['Escalations', 0, 'Not started'], ['Data', 0, 'Not started'], ['Leadership', 0, 'Not started']])),
  };

  /* ---------- Job portal ---------- */
  const JOBS = [['A', 'Data Analyst', 'Company A', ['Data', 'Hybrid'], '6–9 LPA'], ['B', 'AI Operations Associate', 'Company B', ['AI', 'Remote'], '5–7 LPA'], ['C', 'Business Analyst', 'Company C', ['Analytics', 'On-site'], '7–10 LPA'], ['D', 'ML Engineer, Junior', 'Company D', ['AI', 'Hybrid'], '8–12 LPA'], ['E', 'Operations Analyst', 'Company E', ['Operations', 'On-site'], '5–6 LPA'], ['F', 'BI Developer', 'Company F', ['Data', 'Remote'], '9–13 LPA']];
  const jobCards = (q = '', cat = 'All') => {
    const list = JOBS.filter((j) => (cat === 'All' || j[3][0] === cat) && (j[1] + ' ' + j[2]).toLowerCase().includes(q.toLowerCase()));
    return list.length ? list.map(([l, t, c, tags, pay], i) => `<div class="ui-job"><div class="jt"><i class="lg t${i % 4}">${l}</i><div><b>${c}</b><span>Posted ${i + 1}d ago</span></div></div><h6>${t}</h6><div class="ui-row">${tags.map((x, k) => chip(x, k ? '' : 'a')).join('')}</div><div class="jf"><b>${pay}</b><button type="button" class="ui-btn" data-apply="${esc(t)}">Apply ↗</button></div></div>`).join('') : `<p class="ui-empty">No roles match that search.</p>`;
  };
  const jpJobs = {
    name: 'Jobs',
    html: () => `<div class="ui-hero"><span class="ui-kick">42 roles live this week</span><h5 class="ui-h2 c">Hand-picked <em>AI and data</em> roles for learners</h5><div class="ui-search"><input type="text" placeholder="Search roles or companies" data-q aria-label="Search roles"><span>⌘K</span></div>${seg(['All', 'Data', 'AI', 'Analytics', 'Operations'], 0, 'cat')}</div><div class="ui-jobs">${jobCards()}</div>`,
    bind: (root) => {
      let q = '', cat = 'All';
      const draw = () => { root.querySelector('.ui-jobs').innerHTML = jobCards(q, cat); wire(); };
      const wire = () => $$('[data-apply]', root).forEach((b) => b.addEventListener('click', () => { b.textContent = 'Applied ✓'; b.disabled = true; toastIn(root, `Applied to ${b.dataset.apply}`); }));
      root.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; draw(); });
      $$('[data-cat]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-cat]', root).forEach((x) => x.classList.toggle('on', x === b)); cat = b.textContent; draw(); }));
      wire();
    },
  };
  const jpDetail = {
    name: 'Role detail',
    html: () => `<div class="ui-detail"><div class="jt"><i class="lg t0">A</i><div><b>Company A</b><span>London · Hybrid</span></div></div><h5 class="ui-h2">Data Analyst</h5><div class="ui-facts">${[['Experience', '0–2 years'], ['Type', 'Full time'], ['Openings', '3'], ['Pay', '6–9 LPA'], ['Skills', 'SQL, Excel, Power BI'], ['Closes', 'in 9 days']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div><p class="ui-ct">About the role</p><ul class="ui-ul"><li>Own weekly reporting for the sales and operations teams.</li><li>Clean and join data from the CRM and the LMS.</li><li>Present one insight a week that changes a decision.</li></ul><div class="ui-row"><button type="button" class="ui-btn big" data-ap>Apply now</button><button type="button" class="ui-btn ghost">Save</button></div></div>`,
    bind: (root) => root.querySelector('[data-ap]').addEventListener('click', (e) => { e.target.textContent = 'Applied ✓'; toastIn(root, 'Application sent with your profile.'); }),
  };
  const jpStudio = {
    name: 'Admin studio',
    html: () => head('Studio', 'Manage live roles · admin view') + kpis([['Live roles', '42'], ['Applications', '1,280'], ['Shortlisted', '214'], ['Placed', '96']]) +
      `<div class="ui-bulk">Select roles to pause or close them in bulk</div>` + table(['', 'Role', 'Company', 'Applicants', 'Status'], JOBS.slice(0, 5).map(([l, t, c], i) => ({ cells: [`<input type="checkbox" data-ck aria-label="Select ${esc(t)}">`, `<b>${t}</b>`, c, `<span class="ui-num">${[212, 168, 141, 96, 77][i]}</span>`, chip(i === 3 ? 'Paused' : 'Live', i === 3 ? '' : 'a')] }))),
    bind: (root) => $$('[data-ck]', root).forEach((c) => c.addEventListener('change', () => { const n = $$('[data-ck]:checked', root).length; const bar = root.querySelector('.ui-bulk'); bar.classList.toggle('on', n > 0); bar.textContent = n ? `${n} selected · Pause · Close · Export` : 'Select roles to pause or close them in bulk'; })),
  };
  const jpLogin = {
    name: 'Sign in',
    html: () => `<div class="ui-login"><h5 class="ui-h2 c">Check your email</h5><p class="ui-p c">We sent a 6-digit code to learner•••@mail.test</p><div class="ui-otp">${Array.from({ length: 6 }, (_, i) => `<input maxlength="1" inputmode="numeric" aria-label="Digit ${i + 1}" data-otp>`).join('')}</div><p class="ui-note c">Type any six digits</p></div>`,
    bind: (root) => {
      const ins = $$('[data-otp]', root);
      ins.forEach((inp, i) => inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (ins.every((x) => x.value)) toastIn(root, 'Signed in on this device.'); }));
    },
  };

  /* ---------- Cabin booking (RoomDesk) ---------- */
  // Rooms on the floor plan, placed like the real app. Hover one: it lifts in 3D, a popup pours out
  // of it, and its card below lights up in the room's colour along with the line that joins them.
  const ROOMS = [
    { n: 'Studio A', c: '#3B9BEA', s: '5', kind: 'Team room', st: 'free', am: ['TV screen', 'Whiteboard', 'Video call kit'], at: [1.55, 26.9, 24.3, 68], f: [[10, 30, 48, 23, 1], [66, 28, 26, 15, 1]] },
    { n: 'Iris', c: '#A07BE0', s: '1–2', kind: 'Focus room', st: 'busy', until: '3:30 PM', am: ['Monitor', 'Quiet booth'], at: [27.4, 26.9, 12.7, 32], f: [[42, 32, 17, 21, 2]] },
    { n: 'Fern', c: '#4FB37E', s: '1–2', kind: 'Focus room', st: 'free', am: ['Monitor', 'Webcam'], at: [27.4, 62.9, 12.7, 32], f: [[42, 31, 17, 21, 2]] },
    { n: 'Boardroom', c: '#2F7FE0', s: '10', kind: 'Boardroom', st: 'free', am: ['Projector', 'Conference mic', 'Whiteboard'], at: [55.3, 4.9, 43.2, 36.2], f: [[29, 34, 48, 34, 2]] },
    { n: 'Amber', c: '#E3AE2B', s: '1–2', kind: 'Focus room', st: 'soon', at4: '4:00 PM', am: ['Monitor', 'Quiet booth'], at: [55.5, 45.6, 11.5, 49.3], f: [[39, 37, 22, 16, 2]] },
    { n: 'Studio B', c: '#3B9BEA', s: '4', kind: 'Team room', st: 'free', am: ['TV screen', 'Whiteboard'], at: [68.3, 45.6, 15.8, 49.3], f: [[19, 17, 62, 25, 1]] },
    { n: 'Coral', c: '#EE7F3B', s: '1–2', kind: 'Focus room', st: 'free', am: ['Monitor', 'Webcam'], at: [85.4, 45.6, 13.1, 49.3], f: [[40, 37, 20, 16, 2]] },
  ];
  const ROOMS0 = JSON.parse(JSON.stringify(ROOMS)); // stills always show the untouched floor
  const ST = { free: ['Free', 'ok'], soon: ['Booked soon', 'warn'], busy: ['In use', 'bad'] };
  const shade = (hex, f) => { const v = parseInt(hex.slice(1), 16); return `rgb(${Math.round(((v >> 16) & 255) * f)},${Math.round(((v >> 8) & 255) * f)},${Math.round((v & 255) * f)})`; };
  const extrude = (c) => Array.from({ length: 10 }, (_, i) => `0 ${i + 1}px 0 ${shade(c, 0.72)}`).join(',');
  const rmBig = (r) => (r.st === 'busy' ? `Until ${r.until}` : r.st === 'soon' ? `Free till ${r.at4.replace(':00', '')}` : 'All day');
  const rmSub = (r) => (r.st === 'busy' ? (r.mine ? 'Booked by you' : 'Booked by Member 3') : r.st === 'soon' ? 'Planning call at ' + r.at4 : 'Nothing else booked');
  const bkCounts = (R) => { const c = { free: 0, soon: 0, busy: 0 }; R.forEach((r) => c[r.st]++); return c; };
  const stChip = (r) => `<span class="bk-st ${ST[r.st][1]}"><i></i>${ST[r.st][0]}</span>`;
  const bkCard = (r, i, top) => `<article class="bk-card${top ? ' hd' : ''}" data-ri="${i}" style="--c:${r.c}"><span class="tint"></span><span class="bar"></span><div class="bk-ch"><span><i></i><b>${r.n}</b><em>· ${r.s}</em></span>${stChip(r)}</div><p class="bk-big">${rmBig(r)}</p><p class="bk-sub">${rmSub(r)}</p><button type="button" class="ui-btn" data-book="${i}" ${r.st === 'busy' ? 'disabled' : ''}>${r.st === 'busy' ? 'In use' : 'Book 30 min'}</button></article>`;
  const peekHTML = (r, i) => `<div class="bk-peek" style="--c:${r.c}"><div class="pk-t"><i></i><b>${r.n}</b><span>${r.s} seats · ${r.kind}</span>${stChip(r)}</div><p class="pk-big">${rmBig(r)}</p><p class="pk-sub">${rmSub(r)}</p><div class="pk-tl"><span>9 AM</span><div>${r.st === 'busy' ? '<i style="left:48%;width:16%"></i>' : r.st === 'soon' ? '<i style="left:70%;width:12%"></i>' : ''}<b style="left:52%"></b></div><span>7 PM</span></div><ul>${r.am.map((a) => `<li>${a}</li>`).join('')}</ul><button type="button" class="ui-btn" data-pbook="${i}" ${r.st === 'busy' ? 'disabled' : ''}>${r.st === 'busy' ? `Free at ${r.until}` : 'Book 30 min'}</button></div>`;
  const bkQuick = {
    name: 'Quick book',
    html: (o = {}) => {
      const R = o.still ? ROOMS0 : ROOMS, c = bkCounts(R), demo = o.still ? 2 : -1, quick = R.find((r) => r.st === 'free' && r.s === '1–2') || R.find((r) => r.st === 'free');
      const tiles = R.map((r, i) => `<button type="button" class="bk-rm ${r.st}${i === demo ? ' up' : ''}" data-ri="${i}" aria-label="${r.n}, ${ST[r.st][0]}" style="--c:${r.c};--ext:${extrude(r.c)};left:${r.at[0]}%;top:${r.at[1]}%;width:${r.at[2]}%;height:${r.at[3]}%">${r.f.map(([l, t, w, h, k]) => `<span class="fu${k === 2 ? ' rd' : ''}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"></span>`).join('')}<span class="lb"><i></i>${r.n}</span></button>`).join('');
      const cards = R.map((r, i) => (i === 3 ? '' : bkCard(r, i))).join('');
      return `<div class="bk${o.still ? ' still' : ''}">
        <div class="bk-head"><div class="bk-cnt"><div class="ok"><b>${String(c.free).padStart(2, '0')}</b><span><i></i>Free now</span></div><div class="warn"><b>${String(c.soon).padStart(2, '0')}</b><span><i></i>Booked soon</span></div><div class="bad"><b>${String(c.busy).padStart(2, '0')}</b><span><i></i>In use</span></div><p class="bk-q">Quickest: ${quick ? quick.n : '—'}, free now for the rest of the day →</p></div>${bkCard(R[3], 3, true)}</div>
        <div class="bk-map"><p class="bk-loc">Office · 2nd floor</p><p class="bk-entry">↓ Entry</p><div class="bk-plan"><div class="bk-open">Open area<small>Shared · not bookable</small></div><div class="bk-cor">Corridor</div>${tiles}${o.still ? `<div class="bk-pop" style="left:calc(33.75% - 135px);top:calc(94.8% + 10px)">${peekHTML(R[2], 2)}</div>` : ''}</div></div>
        <div class="bk-cards">${cards}</div>
        <svg class="bk-lines" aria-hidden="true"></svg>
      </div>`;
    },
    bind: (root) => {
      const bk = root.querySelector('.bk'); if (!bk) return;
      const tiles = $$('.bk-rm', bk), cards = $$('.bk-card', bk), svg = bk.querySelector('.bk-lines');
      const tileOf = (i) => tiles.find((t) => +t.dataset.ri === i), cardOf = (i) => cards.find((t) => +t.dataset.ri === i);
      let lit = -1, pop = null, popI = -1, popT = 0;
      // Leader lines from each room to its card.
      const draw = () => {
        const b = bk.getBoundingClientRect(); if (!b.width) return;
        svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
        const plan = bk.querySelector('.bk-plan').getBoundingClientRect(), chan = plan.bottom - b.top + 14;
        svg.innerHTML = ROOMS.map((r, i) => {
          const t = tileOf(i)?.getBoundingClientRect(), c = cardOf(i)?.getBoundingClientRect(); if (!t || !c) return '';
          const tx = t.left + t.width / 2 - b.left, cx = c.left + c.width / 2 - b.left;
          const my = (t.top + c.bottom) / 2 - b.top, cor = bk.querySelector('.bk-cor').getBoundingClientRect(), kx = cor.left + cor.width / 2 - b.left;
          const d = i === 3 ? `M${tx} ${t.top - b.top} V${my} H${cx} V${c.bottom - b.top}`
            : i === 1 ? `M${t.right - b.left} ${t.top + t.height / 2 - b.top} H${kx} V${chan} H${cx} V${c.top - b.top}`
            : `M${tx} ${t.bottom - b.top} V${chan} H${cx} V${c.top - b.top}`;
          return `<path data-ri="${i}" style="--c:${r.c}" d="${d}"/>`;
        }).join('');
        if (lit >= 0) svg.querySelector(`[data-ri="${lit}"]`)?.classList.add('up');
      };
      const lift = (i) => {
        if (i === lit) return;
        [tileOf(lit), cardOf(lit), svg.querySelector(`[data-ri="${lit}"]`)].forEach((e) => e?.classList.remove('up'));
        lit = i; if (i < 0) return;
        [tileOf(i), cardOf(i), svg.querySelector(`[data-ri="${i}"]`)].forEach((e) => e?.classList.add('up'));
      };
      // The popup pours out of the room, like a genie.
      const funnel = (p, ox, up) => {
        const e3 = (t) => 1 - (1 - t) ** 3, eio = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), cl = (v) => Math.min(1, Math.max(0, v));
        const reach = e3(cl(p / 0.72)), Lp = [], Rp = [];
        for (let j = 0; j <= 14; j++) { const u = j / 14, y = (up ? 1 - u * reach : u * reach) * 100, s = eio(cl(p * 1.8 - (1 - u) * 0.8)); Lp.push(`${((ox - 7) * (1 - s)).toFixed(2)}% ${y.toFixed(2)}%`); Rp.unshift(`${((ox + 7) * (1 - s) + 100 * s).toFixed(2)}% ${y.toFixed(2)}%`); }
        return `polygon(${[...Lp, ...Rp].join(',')})`;
      };
      // Pours out of the room below or above it; beside it when neither side has room.
      const genie = (el, dir) => {
        const side = el.dataset.dir, ox = +el.dataset.m;
        if (!el.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
        if (side === 'side') {
          const a = el.animate([{ opacity: 0, transform: `translateX(${el.dataset.m < 50 ? -8 : 8}px) scale(.97)` }, { opacity: 1, transform: 'none' }], { duration: dir === 'in' ? 260 : 180, easing: 'ease-out', direction: dir === 'in' ? 'normal' : 'reverse', fill: 'both' });
          return a.finished.then(() => { if (dir === 'in') a.cancel(); }, () => {});
        }
        const fr = []; for (let k = 0; k <= 24; k++) fr.push({ clipPath: funnel(k / 24, ox, side === 'above'), opacity: Math.min(1, (k / 24) * 5) });
        if (dir === 'out') fr.reverse();
        const a = el.animate(fr, { duration: dir === 'in' ? 520 : 380, easing: dir === 'in' ? 'linear' : 'ease-in', fill: 'both' });
        return a.finished.then(() => { if (dir === 'in') a.cancel(); }, () => {});
      };
      const closePop = (now) => {
        clearTimeout(popT);
        popT = setTimeout(() => { lift(-1); const el = pop; if (!el) return; pop = null; popI = -1; el.style.pointerEvents = 'none'; genie(el, 'out').then(() => el.remove()); }, now ? 0 : 110);
      };
      const openPop = (i) => {
        clearTimeout(popT); if (popI === i && pop) return;
        if (pop) { pop.remove(); pop = null; }
        const el = document.createElement('div'); el.className = 'bk-pop'; el.innerHTML = peekHTML(ROOMS[i], i);
        el.style.visibility = 'hidden'; bk.appendChild(el);
        const t = tileOf(i).getBoundingClientRect(), b = bk.getBoundingClientRect(), w = el.offsetWidth, H = el.offsetHeight;
        const sc = bk.closest('.ui-main')?.getBoundingClientRect() || b, top = Math.max(sc.top, b.top, 84) + 6, bot = Math.min(sc.bottom, b.bottom, innerHeight - 20) - 6;
        let dir = 'below', x = t.left + t.width / 2 - w / 2, y = t.bottom + 10;
        if (bot - t.bottom - 10 < H) {
          if (t.top - 10 - top >= H) { dir = 'above'; y = t.top - 10 - H; }
          else { dir = 'side'; x = b.right - t.right - 12 >= w ? t.right + 12 : t.left - 12 - w; y = Math.min(Math.max(t.top + t.height / 2 - H / 2, top), bot - H); }
        }
        x = Math.min(Math.max(x, b.left + 6), b.right - w - 6);
        const m = dir === 'side' ? (x > t.left ? 0 : 100) : ((t.left + t.width / 2 - x) / w) * 100;
        Object.assign(el.style, { left: `${x - b.left}px`, top: `${y - b.top}px`, visibility: '' });
        el.dataset.dir = dir; el.dataset.m = String(m);
        el.addEventListener('mouseenter', () => clearTimeout(popT));
        el.addEventListener('mouseleave', () => closePop());
        el.querySelector('[data-pbook]')?.addEventListener('click', () => book(i));
        pop = el; popI = i;
        genie(el, 'in');
      };
      const book = (i) => {
        const r = ROOMS[i]; if (r.st === 'busy') return;
        const d = new Date(Date.now() + 1.8e6); d.setMinutes(Math.ceil(d.getMinutes() / 30) * 30, 0, 0);
        r.st = 'busy'; r.mine = true; r.until = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        toastIn(root, `${r.n} booked for 30 minutes.`);
        const keep = root.scrollTop; root.innerHTML = bkQuick.html(); bkQuick.bind(root); root.scrollTop = keep;
      };
      tiles.forEach((t) => {
        const i = +t.dataset.ri;
        t.addEventListener('mouseenter', () => { lift(i); openPop(i); });
        t.addEventListener('mouseleave', () => closePop());
        t.addEventListener('focus', () => lift(i)); t.addEventListener('blur', () => lift(-1));
        t.addEventListener('click', () => { if (matchMedia('(hover: none)').matches) { lift(i); openPop(i); } else book(i); });
      });
      cards.forEach((c) => { const i = +c.dataset.ri; c.addEventListener('mouseenter', () => { clearTimeout(popT); if (pop) { pop.remove(); pop = null; popI = -1; } lift(i); }); c.addEventListener('mouseleave', () => lift(-1)); });
      $$('[data-book]', bk).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); book(+b.dataset.book); }));
      requestAnimationFrame(draw);
      const ro = new ResizeObserver(() => { if (!bk.isConnected) return ro.disconnect(); draw(); }); ro.observe(bk);
    },
  };
  const bkCal = {
    name: 'Calendar',
    html: () => {
      const days = ['Mon 30', 'Tue 1', 'Wed 2', 'Thu 3', 'Fri 4'];
      const ev = [[0, 2, 2, 'Studio A · Team stand-up'], [0, 6, 3, 'Boardroom · Review'], [1, 1, 2, 'Focus 1 · 1:1'], [1, 4, 4, 'Studio B · Training'], [2, 3, 2, 'Pod 1 · Call'], [2, 7, 2, 'Studio A · Webinar'], [3, 0, 3, 'Boardroom · Planning'], [3, 5, 2, 'Focus 2 · Interview'], [4, 2, 3, 'Studio B · Workshop'], [4, 6, 2, 'Pod 2 · Call']];
      return head('30 Nov – 4 December', 'Week view · all rooms', seg(['Day', 'Week', 'Month'], 1)) + `<div class="ui-cal"><div class="ch"><span></span>${days.map((d) => `<span>${d}</span>`).join('')}</div><div class="cb">${Array.from({ length: 9 }, (_, h) => `<span class="hr" style="grid-row:${h + 1}">${h + 10 > 12 ? h - 2 : h + 10} ${h + 10 >= 12 ? 'PM' : 'AM'}</span>`).join('')}${ev.map(([d, s, l, t], i) => `<i class="e${i % 4}" style="grid-column:${d + 2};grid-row:${s + 1} / span ${l}">${t}</i>`).join('')}</div></div>`;
    },
  };
  const bkRules = {
    name: 'Guidelines',
    html: () => head('Room guidelines', 'So nobody waits outside a meeting room') + `<ol class="ui-ol">${['Book in 30-minute blocks. Extend only if the next slot is free.', 'Release the room from your phone if the meeting ends early.', 'Boardroom is for 6 or more people. Use a focus room for calls.', 'No-shows after 10 minutes free the room automatically.', 'Learner sessions get priority in Studio A and B on weekends.'].map((t) => `<li>${t}</li>`).join('')}</ol>`,
  };

  /* ---------- systems ---------- */
  const enrolBefore = {
    name: 'Before: by hand',
    html: () => head('Before', 'About 40 minutes per learner, all by hand') + sheet('Enrolments_Nov_FINAL', ['Learner', 'Batch', 'LMS', 'Owner', 'Welcome kit', 'Notes'], [[L(14), '?', '!pending', '–', '–', '#sales says paid?'], [L(15), 'B-07', '?duplicate', 'Ops', 'sent', ''], [L(16), '?', '!pending', '–', '–', 'who owns this'], [L(17), 'B-07', 'done', 'Academics', '–', ''], [L(18), '?', '?failed', '–', '–', '#retry tomorrow'], [L(19), 'B-09', '!pending', 'Ops', '–', '']], '=VLOOKUP(A3, Batches!A:F, 3, FALSE)'),
  };
  const enrolAfter = {
    name: 'After: automated',
    html: () => head('After', 'Form to LMS without anyone copying a row', `<button type="button" class="ui-btn big" data-run>Run 10 learners</button>`) +
      `<div class="ui-flow">${['Handover form', 'Batch allocated', 'LMS account', 'Welcome kit', 'First-week call'].map((s, i) => `<div class="fn" data-fn="${i}"><i>${i + 1}</i><span>${s}</span></div>`).join('<b class="fa">→</b>')}</div>` +
      `<div class="ui-grid2 eq">${card('Time per 10 learners', `<div class="ui-race"><div><span>By hand</span>${prog(0, 'k rb')}<b class="rbt">0:00</b></div><div><span>Automated</span>${prog(0, 'a ra')}<b class="rat">0:00</b></div></div>`)}${card('Run log', `<div class="ui-log"><p class="g">Press run to start.</p></div>`)}</div>`,
    bind: (root) => {
      const btn = root.querySelector('[data-run]'); let tm = 0;
      btn.addEventListener('click', () => {
        clearInterval(tm); btn.disabled = true; const log = root.querySelector('.ui-log'); log.innerHTML = '';
        let k = 0; const fns = $$('[data-fn]', root);
        tm = setInterval(() => {
          k++; const n = Math.min(10, k);
          fns.forEach((f, i) => f.classList.toggle('on', i <= (k % 6)));
          root.querySelector('.ra i').style.width = `${Math.min(100, k * 10)}%`; root.querySelector('.rat').textContent = `0:${String(Math.min(9, k)).padStart(2, '0')}`;
          root.querySelector('.rb i').style.width = `${Math.min(100, k * 2.6)}%`; root.querySelector('.rbt').textContent = `${Math.floor(k * 0.36)}:${String((k * 22) % 60).padStart(2, '0')}`;
          if (k <= 10) log.insertAdjacentHTML('afterbegin', `<p>${L(13 + n)} · B-${k % 2 ? '07' : '09'} · LMS created · kit queued</p>`);
          if (k >= 10) { clearInterval(tm); btn.disabled = false; btn.textContent = 'Run again'; toastIn(root, '10 learners enrolled in 9 seconds.'); }
        }, 380);
      });
    },
  };
  const RISKRULES = [['Never attended in week 1', 'P0', true], ['Missed 4 or more classes in a row', 'P1', true], ['Rated a class 2 or lower', 'P1', true], ['Fee overdue and attendance under 60%', 'P1', true], ['Everyone else, monthly check-in', 'P2', false]];
  const riskRules = {
    name: 'Rules',
    html: () => head('Risk rules', 'AI reads the call notes, the rules decide the queue') + `<div class="ui-list">${RISKRULES.map(([t, p, on]) => `<div class="ui-li"><b class="sm">${p}</b><span>${t}</span><button type="button" class="ui-tog ${on ? 'on' : ''}" data-tg aria-label="Toggle rule"><i></i></button></div>`).join('')}</div>` + card('From a call note', `<p class="ui-p">“Says the timing clashes with a new job, wants to move to weekends.”</p><div class="ui-row">${chip('Intent: batch change', 'a')}${chip('Risk: watch', 'w')}${chip('Next: offer B-15 Weekend')}</div>`),
    bind: (root) => $$('[data-tg]', root).forEach((b) => b.addEventListener('click', () => b.classList.toggle('on'))),
  };
  const STAGE = ['Flagged', 'Called', 'Escalated', 'Resolved'];
  const riskCases = [[L(17), 'Never attended', 0], [L(19), 'Low rating', 0], [L(21), 'Missed 4 in a row', 1], [L(15), 'Fee overdue', 2], [L(20), 'Batch change', 3]];
  const riskBoard = {
    name: 'Case board',
    html: () => head('Case board', 'Every case has one owner and moves until it is resolved') + `<div class="ui-kan">${STAGE.map((s, k) => `<div class="kc" data-col="${k}"><p>${s} <span>${riskCases.filter((c) => c[2] === k).length}</span></p>${riskCases.map((c, i) => c[2] === k ? `<div class="kcard"><b>${c[0]}</b><span>${c[1]}</span>${k < 3 ? `<button type="button" class="ui-btn ghost" data-mv="${i}">Move →</button>` : chip('Closed', 'k')}</div>` : '').join('')}</div>`).join('')}</div>`,
    bind: (root) => $$('[data-mv]', root).forEach((b) => b.addEventListener('click', () => { const c = riskCases[+b.dataset.mv]; c[2] = Math.min(3, c[2] + 1); const win = root; win.innerHTML = riskBoard.html(); riskBoard.bind(win); toastIn(root, `${c[0]} moved to ${STAGE[c[2]]}.`); })),
  };
  const riskTrend = {
    name: 'Turnaround',
    html: () => head('Escalation turnaround', 'Tracked weekly · hours from flag to first call') + card('', line([0.9, 0.82, 0.7, 0.66, 0.52, 0.44, 0.38, 0.3], 520, 130) + `<div class="ui-axis"><span>W1</span><span>W2</span><span>W3</span><span>W4</span><span>W5</span><span>W6</span><span>W7</span><span>W8</span></div>`) + kpis([['Median first call', '6 h', 'was 31 h', 'up'], ['Re-escalations', '9%', '−7 pts', 'up'], ['Resolved this month', '214']]),
  };

  const INS = [['Instructor A', ['Data analytics', 'AI'], ['Hindi', 'English'], ['Weekday evening']], ['Instructor B', ['Full stack'], ['Tamil', 'English'], ['Weekday evening', 'Weekend morning']], ['Instructor C', ['Data analytics'], ['Telugu', 'English'], ['Weekend morning']], ['Instructor D', ['AI', 'Data analytics'], ['English'], ['Weekend morning', 'Weekday evening']], ['Instructor E', ['Full stack', 'Data analytics'], ['Hindi'], ['Weekend morning']], ['Instructor F', ['AI'], ['Tamil'], ['Weekday evening']]];
  const MODS = ['Data analytics', 'AI', 'Full stack'], LANGS = ['Hindi', 'Tamil', 'Telugu', 'English'], SLOTS = ['Weekday evening', 'Weekend morning'];
  const LOAD = [2, 3, 1, 2, 0, 3];
  function matchHTML(m, l, s) {
    const scored = INS.map(([n, mods, langs, slots], i) => { const hm = mods.includes(m), hl = langs.includes(l), hs = slots.includes(s); return { n, i, hm, hl, hs, sc: (hm ? 50 : 0) + (hl ? 30 : 0) + (hs ? 20 : 0) }; }).sort((a, b) => b.sc - a.sc || LOAD[a.i] - LOAD[b.i]);
    const fit = scored.filter((x) => x.sc === 100 && LOAD[x.i] < 3);
    const rows = scored.slice(0, 4).map((x) => { const full = LOAD[x.i] >= 3, ok = x.sc === 100 && !full; return `<div class="ui-mt ${ok ? 'fit' : ''}"><b>${x.n}<small>${LOAD[x.i]} / 3 batches</small></b><span class="ui-ticks"><i class="${x.hm ? 'on' : ''}">Module</i><i class="${x.hl ? 'on' : ''}">Language</i><i class="${x.hs ? 'on' : ''}">Slot</i></span><span class="ui-prog ${ok ? 'a' : ''}"><i style="width:${x.sc}%"></i></span><em>${x.sc}%</em>${ok ? `<button type="button" class="ui-btn" data-assign="${x.n}">Assign</button>` : chip(full && x.sc === 100 ? 'Full' : x.sc >= 70 ? 'Partial' : 'No fit')}</div>`; }).join('');
    const fc = fit.length ? `<p class="ui-note"><b>${fit.length} instructor${fit.length > 1 ? 's' : ''} fit and have room.</b> Best match is ${fit[0].n}. Assign with one click.</p>` : `<div class="ui-fore"><b>Nobody free fits ${m} · ${l} · ${s}.</b><span>Forecast: open a hire for 1 instructor. Demand for this slot is 38 learners over the next 2 cohorts, raised 3 weeks before orientation.</span></div>`;
    return rows + fc;
  }
  const batchMatch = {
    name: 'Match',
    html: () => head('Match an instructor to B-16', 'Pick a module, language and slot · every instructor is scored live') +
      `<div class="ui-sel"><div><span>Module</span>${seg(MODS, 0, 'm')}</div><div><span>Language</span>${seg(LANGS, 0, 'l')}</div><div><span>Slot</span>${seg(SLOTS, 0, 's')}</div></div><div class="ui-res in">${matchHTML(MODS[0], LANGS[0], SLOTS[0])}</div>`,
    bind: (root) => {
      const st = { m: 0, l: 0, s: 0 };
      const wire = () => $$('[data-assign]', root).forEach((b) => b.addEventListener('click', () => { b.textContent = 'Assigned ✓'; b.disabled = true; b.closest('.ui-mt').classList.add('done'); toastIn(root, `${b.dataset.assign} assigned to B-16 · ${MODS[st.m]} · ${LANGS[st.l]}`); }));
      ['m', 'l', 's'].forEach((k) => $$(`[data-${k}]`, root).forEach((b) => b.addEventListener('click', () => {
        $$(`[data-${k}]`, root).forEach((x) => x.classList.toggle('on', x === b)); st[k] = +b.dataset[k];
        const r = root.querySelector('.ui-res'); r.classList.remove('in'); void r.offsetWidth;
        r.innerHTML = matchHTML(MODS[st.m], LANGS[st.l], SLOTS[st.s]); r.classList.add('in'); wire();
      })));
      wire();
    },
  };
  const insRows = (f) => table(['Instructor', 'Modules', 'Languages', 'Slots', 'Load, Dec cohort', 'Status'], INS.map((r, i) => [r, i]).filter(([, i]) => f === 0 || (f === 1 ? LOAD[i] < 3 : LOAD[i] >= 3)).map(([[n, mods, langs, slots], i]) => [`<b>${n}</b>`, mods.map((x) => chip(x)).join(' '), langs.join(', '), slots.join(', '), `<span class="ui-num">${LOAD[i]} / 3</span>${prog(LOAD[i] / 3, LOAD[i] >= 3 ? 'k' : 'a')}`, chip(LOAD[i] >= 3 ? 'Full' : LOAD[i] === 0 ? 'Free' : 'Has room', LOAD[i] >= 3 ? 'k' : 'a')]));
  const batchIns = {
    name: 'Instructors',
    html: () => head('Instructor pool', '6 instructors · a full load is 3 batches', seg(['All', 'Has room', 'Full'], 0, 'if')) + `<div class="itab">${insRows(0)}</div>`,
    bind: (root) => $$('[data-if]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-if]', root).forEach((x) => x.classList.toggle('on', x === b)); root.querySelector('.itab').innerHTML = insRows(+b.dataset.if); })),
  };
  const batchForecast = {
    name: 'Forecast',
    html: () => head('Demand vs capacity', 'Next two cohorts · learners per language and slot') + card('', hbars([['Hindi · weekday', 0.92, '84 / 90'], ['Tamil · weekday', 0.58, '52 / 90'], ['Telugu · weekend', 0.73, '88 / 120'], ['Tamil · weekend', 1, '38 / 0 · hire'], ['English · weekend', 0.68, '41 / 60']].map((r) => r[1] === 1 ? [...r, 'r'] : r))) + `<div class="ui-fore"><b>One hire needed.</b><span>Tamil weekend demand has no instructor. Raised to hiring 3 weeks before orientation.</span></div>`,
  };
  const roleMatrix = {
    name: 'Access matrix',
    html: () => head('Access matrix', 'Visible, masked or hidden, per role') + `<div class="ui-tw"><table class="ui-table mx"><thead><tr><th>Role</th>${RCOLS.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${Object.entries(ROLES).map(([r, [vis, mk]]) => `<tr><td><b>${r}</b></td>${RCOLS.map((_, i) => `<td>${vis.includes(i) ? (mk.includes(i) ? '<span class="mxm">Masked</span>' : '<span class="mxv">✓</span>') : '<span class="mxh">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  };

  /* ---------- roles ---------- */
  const c1Before = {
    name: 'Before',
    html: () => head('Where it started', 'One sheet per team, five versions of the truth') + sheet('Learner_Master_v7 (shared)', ['Learner', 'Batch', 'LMS', 'Owner', 'Fee', 'Last call'], [[L(14), '?', '!pending', '–', 'Paid?', '–'], [L(15), 'B-07', '?duplicate', 'Ops', 'EMI', '#3 weeks ago'], [L(16), '?', '!pending', '–', '?', '–'], [L(17), 'B-07', 'done', 'Academics', 'Paid', '–'], [L(18), '?', '?failed', '–', 'Due', '#who called?']], '=IFERROR(VLOOKUP(A4, LMS!A:C, 3, 0), "check")'),
  };
  const c1Own = {
    name: 'What I own',
    html: () => head('What I own at Northwind', 'Open any of these to see the work') + `<div class="ui-own">${[['lt', 'Ops Tracker', 'Project'], ['cc', 'Ops crash course', 'Project'], ['jp', 'Job portal', 'Project'], ['bk', 'Cabin booking', 'Project'], ['s1', 'Enrolment automation', 'System'], ['s2', 'At-risk learners', 'System'], ['s3', 'Batch management', 'System'], ['s4', 'Role-based views', 'System']].map(([k, t, c]) => `<button type="button" data-case="${k}"><span>${c}</span><b>${t}</b><i>↗</i></button>`).join('')}</div>`,
  };
  const c2Sheet = {
    name: 'Pipeline sheet',
    html: () => head('Employer pipeline', 'Before the SOPs · one row per company') + sheet('Hirewell_Employers', ['Company', 'Stage', 'Roles', 'Owner', 'Next step', 'Last touch'], [['Company A', '~Onboarded', '4', 'Member 2', 'Share profiles', 'Today'], ['Company B', '!Demo booked', '2', 'Member 5', 'Live demo Thu', '2d'], ['Company C', 'Replied', '–', '?–', '?no owner', '9d'], ['Company D', '~Roles closed', '6', 'Member 1', 'Invoice', '1d'], ['Company E', '!Cold', '–', 'Member 3', 'Follow-up 2', '6d'], ['Company F', '~Onboarded', '3', 'Member 4', 'Interviews', 'Today']], '=COUNTIF(B:B, "Roles closed")'),
  };
  const c2Funnel = {
    name: 'Funnel',
    html: () => head('From a hiring company to a placed learner', 'Bar lengths are illustrative; the totals are real') + card('', hbars([['Hiring companies found', 1, 'Job boards, MEV, Snov.ai, Lusha'], ['Pitched a placement partnership', 0.7, 'Presales and demos'], ['Onboarded', 0.5, 'Close to 400 companies'], ['Positions closed', 0.78, '350+', 'a']])) + `<div class="ui-grid2 eq">${card('The job', '<p class="ui-p">Brightline learners were trained for tech roles. I found the companies hiring for those roles and pitched them a placement partnership.</p>')}${card('What I added', '<p class="ui-p">An SOP for every handoff, scrapers for research, and later an n8n engine that finds the next companies on its own.</p>')}</div>`,
  };
  const c2Team = {
    name: 'Team',
    html: () => head('A 6-member team, one outcome', 'People placed, not emails sent') + table(['Member', 'Focus', 'This month', 'Target'], [['Member 1', 'Closures', '38 roles', prog(0.95, 'a')], ['Member 2', 'Onboarding', '11 employers', prog(0.8, 'a')], ['Member 3', 'Outreach', '420 emails', prog(0.7)], ['Member 4', 'Interviews', '64 scheduled', prog(0.86, 'a')], ['Member 5', 'Demos', '19 demos', prog(0.76)], ['Member 6', 'Research', '300 leads', prog(0.9, 'a')], ['Member 7', 'Ops support', 'SOP audits', prog(0.6)]]),
  };
  const c2Path = {
    name: 'Four roles',
    html: () => head('Four roles in two and a half years', 'Each one handed me a bigger part of the funnel') + `<div class="ui-tl">${[['Jan – Jun 2023', 'Corporate Partnerships', 'Placement partnerships and presales. Close to 400 unique companies onboarded.'], ['Jul – Dec 2023', 'Assistant Manager', 'Moved partly into operations: SOPs, scrapers, legal and accounting coordination.'], ['Dec 2023 – Jul 2024', 'Sales Operations', 'Owned the backend funnel with SOPs that shortened conversion.'], ['Jul 2024 – May 2025', 'Associate Manager, Growth', 'Funnels with stakeholders, performance marketing agencies, the n8n lead engine. 350+ positions closed.']].map(([w, t, d]) => `<div><span>${w}</span><b>${t}</b><p>${d}</p></div>`).join('')}</div>`,
  };
  const c3Seq = {
    name: 'Outreach sequence',
    html: () => head('How a college came on board', 'Internship partnerships · sample sequence') + `<div class="ui-seq">${[['Step 1', 'Reach out', 'A short note to the college administrator, no brochure.'], ['Step 2', 'Propose', 'An internship partnership for their students.'], ['Step 3', 'Present', 'Our tech courses, to the people who decide.'], ['Step 4', 'Sign', 'The partnership agreed, and students onboarded.']].map(([d, t, p]) => `<div><span>${d}</span><b>${t}</b><p>${p}</p></div>`).join('')}</div>` + kpis([['Promoted', 'Team lead', 'after three months', 'up'], ['Best month', '120%', 'of team target', 'up'], ['Top Performer', 'Oct 2022', 'certificate and medal', '']]),
  };
  const c3Sheet = {
    name: 'Partner sheet',
    html: () => head('Partner tracker', 'Sample rows') + sheet('College_Partners', ['College', 'Contact', 'Stage', 'Course', 'Next step'], [['College A', 'Administrator', '~Signed', 'AI/ML', 'Kickoff'], ['College B', 'Principal', '!Presentation', 'Cyber security', 'Thu 11 AM'], ['College C', 'Administrator', 'Proposal sent', 'AI/ML', 'Follow-up'], ['College D', 'Faculty head', '~Signed', 'Cyber security', 'Orientation']]),
  };
  const c4Sheet = {
    name: 'Call list',
    html: () => head('Today’s calls', 'Abandoned carts, reorders and upsells · sample') + sheet('Calls_today', ['Customer', 'Why I’m calling', 'Products', 'Status', 'Next'], [['Customer A', 'Abandoned cart', 'Hair oil, shampoo', '~Ordered', 'Reorder in 30 days'], ['Customer B', 'Reorder due', 'Face wash', '!Call today', 'Suggest the serum'], ['Customer C', 'Abandoned cart', 'Body lotion', 'No answer', 'Retry at 6 PM'], ['Customer D', 'Upsell', 'Shampoo', '~Added conditioner', '–']]) + card('Carts recovered, month by month · sample', line([0.42, 0.5, 0.48, 0.58, 0.62, 0.6, 0.7, 0.74], 520, 90)),
  };
  const c5Decks = {
    name: 'Deck samples',
    html: () => head('Decks and data visuals', 'The kind of slides clients ordered · recreated, no client content') + `<div class="ui-slides"><div class="sl s1"><b>Market entry</b><span>Board review · Q3</span></div><div class="sl s2"><p>Revenue by channel</p><div class="bars">${[0.5, 0.8, 0.65, 0.95].map((h) => `<i style="height:${h * 100}%"></i>`).join('')}</div></div><div class="sl s3"><p>Where we play</p><div class="map">${Array.from({ length: 9 }, (_, i) => `<i style="left:${[18, 62, 40, 75, 25, 55, 82, 35, 66][i]}%;top:${[30, 22, 55, 60, 70, 40, 35, 25, 75][i]}%;--z:${[1, 2, 1.4, 1, 1.8, 1.2, 1, 1.5, 1.1][i]}"></i>`).join('')}</div></div><div class="sl s4"><p>Roadmap</p>${['Research', 'Pilot', 'Launch', 'Scale'].map((t, i) => `<span style="--i:${i}">${t}</span>`).join('')}</div></div>`,
  };

  const c4Rhythm = {
    name: 'One call',
    html: () => head('One call, start to finish', 'Help first, then the order') + `<div class="ui-seq">${[['Step 1', 'Cart left', 'A shopper adds products and leaves before paying.'], ['Step 2', 'Call', 'Ask what stopped them, and answer it.'], ['Step 3', 'Suggest', 'What goes with what they already use.'], ['Step 4', 'Order', 'The cart is completed, and a follow-up is set for the next one.']].map(([d, t, p]) => `<div><span>${d}</span><b>${t}</b><p>${p}</p></div>`).join('')}</div>` + kpis([['Sales board', 'Top 3', 'most months', 'up'], ['The job', 'Retention', 'carts and upsells', ''], ['Length', '1 year', 'London', '']]),
  };
  const c5Flow = {
    name: 'An order',
    html: () => head('How an order went', 'Gig to delivered files') + `<div class="ui-seq">${[['Step 1', 'Gig', 'A client finds my PPT gig and messages me.'], ['Step 2', 'Brief', 'What it is for, who will see it, and by when.'], ['Step 3', 'Design', 'Canva or PowerPoint, plus editing.'], ['Step 4', 'Deliver', 'Revisions until it is right, then the files.']].map(([d, t, p]) => `<div><span>${d}</span><b>${t}</b><p>${p}</p></div>`).join('')}</div>` + kpis([['Months freelancing', '14'], ['Earned', '£1.3 L'], ['Tools', 'Canva, PowerPoint']]),
  };

  const EXC = [[L(24), 'Email already has an LMS account', 'Merge accounts'], [L(25), 'Batch B-12 is full', 'Offer B-13'], [L(26), 'Payment not confirmed by finance', 'Hold, check tomorrow']];
  const enrolExc = {
    name: 'Exceptions',
    html: () => head('Exceptions', 'The flow stops only when a person needs to decide') + table(['Learner', 'What stopped it', 'Suggested fix', ''], EXC.map(([n, w, f]) => ({ cells: [`<b>${n}</b>`, w, f, `<button type="button" class="ui-btn" data-fix>Apply fix</button>`] }))) + `<p class="ui-note"><b>3 of 214 this month.</b> Everything else went from form to LMS without anyone touching it.</p>`,
    bind: (root) => $$('[data-fix]', root).forEach((b) => b.addEventListener('click', () => { b.textContent = 'Fixed ✓'; b.disabled = true; b.closest('tr').classList.add('done'); toastIn(root, 'Fix applied. Flow resumed.'); })),
  };
  const roleAudit = {
    name: 'Audit log',
    html: () => head('Audit log', 'Every unmask and every admin change is recorded') + `<div class="ui-list">${[['10:42', 'Finance', `Unmasked email for ${L(15)}`, 'Payment issue #218'], ['10:15', 'Admin', 'Gave Counsellor C the Learner Success role', 'Access change'], ['09:58', 'Operations', `Moved ${L(20)} to B-15 Weekend`, 'Batch change'], ['09:31', 'Sales', `Viewed enrolment status for ${L(26)}`, 'Read only']].map(([t, r, a, c]) => `<div class="ui-li"><b class="sm">${t}</b><span><b>${r}</b> · ${a}</span>${chip(c)}</div>`).join('')}</div>`,
  };

  /* ---------- the cases ---------- */
  const CASES = {
    lt: { th: 'lt', brand: 'Ops Tracker', k: 'Project', title: 'Ops Tracker', line: 'One app for learner health, batches, calling, revenue and team performance, where each role sees only what it should.', url: 'ops-tracker · preview', nav: 'side', meta: [['Built at', 'Northwind'], ['My part', 'Designed and built it'], ['Year', '2026'], ['Stack', 'Power Automate, AI rules, role-based access']], stats: [['18', 'modules in one tracker'], ['6', 'roles, each with its own view'], ['Seconds', 'enrolment to LMS, was about 40 min']], how: ['Started from the five sheets every team kept and the questions they asked each other daily.', 'Rebuilt them as one source: learners, batches, LMS users, risk, calls and revenue.', 'Risk is recalculated after every attendance upload, rating and call.', 'Calling queues put the most at-risk learners first.'], screens: [ltDash, ltLearners, ltCalling, ltBatches, ltPerf, roleScreen('Roles')] },
    cc: { th: 'cc', brand: 'Ops Academy', k: 'Project', title: 'Ops crash course', line: 'A 30-day course that teaches new ops hires how learner operations really run, one lesson per working day.', url: 'learnops-academy · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['My part', 'Wrote and built it'], ['Year', '2026'], ['Format', '30 lessons, drills, spaced revision']], stats: [['30', 'working days, one focused hour each'], ['1·3·7', 'day spaced revision'], ['5', 'question check after every lesson']], how: ['Each lesson has a worked example from real ops situations, with names and numbers changed.', 'A drill and a five-question knowledge check follow every lesson.', 'Topics come back 1, 3 and 7 days later with a new scenario.', 'Progress stays in the browser, so it works without any setup.'], screens: [ccOver, ccJourney, ccLesson, ccRev, ccExam] },
    jp: { th: 'jp', brand: 'Careers Board', k: 'Project', title: 'Job portal', line: 'A job board of hand-picked AI and data roles for learners, with an admin studio for the placement team.', url: 'careers · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['My part', 'Designed and built it'], ['Year', '2026'], ['Includes', 'Board, role detail, admin studio, code sign-in']], stats: [['42', 'roles live in a week, sample'], ['1', 'click to apply with a profile'], ['Bulk', 'pause and close for admins']], how: ['Learners search and filter roles by category, then apply from the role detail.', 'Admins add roles one at a time or from a CSV, then pause or close them in bulk.', 'Sign-in uses a six-digit code instead of a password.'], screens: [jpJobs, jpDetail, jpStudio, jpLogin] },
    bk: { th: 'bk', brand: 'RoomDesk', k: 'Project', title: 'Cabin booking', line: 'Room booking for the office: see what is free right now, book in two taps and keep a clean weekly calendar.', url: 'booknest · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['My part', 'Designed and built it'], ['Year', '2026'], ['Includes', '3D floor plan, quick book, calendar, rules']], stats: [['2', 'taps to book a room'], ['Live', 'free, booked soon and in use'], ['0', 'double bookings by design']], how: ['Hover any room on the floor plan: it lifts in 3D and a popup pours out with its status, timeline and kit.', 'The room’s card lights up in its own colour, joined to the room by a line.', 'Quick book suggests the room that stays free longest. No-shows release it after ten minutes.'], screens: [bkQuick, bkCal, bkRules] },
    s1: { k: 'System', title: 'Enrolment automation', line: 'Enrolment, onboarding, batch allocation and LMS user creation, joined into one flow.', url: 'enrolment-flow · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['Tools', 'Power Automate, LMS'], ['Year', '2026'], ['Owner', 'Operations']], stats: [['40 min', 'per learner, by hand'], ['1–10 s', 'per learner, even 20 at once'], ['0', 'rows copied by hand']], how: ['A handover form from sales starts the flow.', 'The learner is placed in the right batch, then an LMS account is created.', 'The welcome kit and the first-week call are queued automatically.'], screens: [enrolBefore, enrolAfter, enrolExc] },
    s2: { k: 'System', title: 'At-risk learners', line: 'An in-house system that flags learners early and tracks every case to resolution.', url: 'at-risk · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['Tools', 'AI plus rules'], ['Year', '2026'], ['Owner', 'Learner Success']], stats: [['P0–P2', 'priority queues'], ['6 h', 'median to first call, sample'], ['1', 'owner per case']], how: ['Rules flag never-attended, missed classes, low ratings and overdue fees.', 'AI reads call notes and suggests the next step.', 'Cases move from flagged to resolved, with re-escalation if they stall.'], screens: [riskRules, riskBoard, riskTrend] },
    s3: { k: 'System', title: 'Batch management', line: 'Matches instructors to batches by module, language and time slot, and forecasts a hire when nobody fits.', url: 'batches · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['Tools', 'Scheduling rules'], ['Year', '2026'], ['Owner', 'Operations, Academics']], stats: [['3', 'filters: module, language, slot'], ['1', 'click to assign'], ['3 wks', 'hiring heads-up before orientation']], how: ['Every instructor is scored on module, language and slot.', 'A perfect fit is assigned with one click.', 'When nobody fits, demand for that slot becomes a hiring forecast.'], screens: [batchMatch, batchIns, ltBatches, batchForecast] },
    s4: { k: 'System', title: 'Role-based views', line: 'One Ops Tracker, six roles. Each team sees what it needs and contact details stay masked for everyone else.', url: 'access · preview', nav: 'top', meta: [['Built at', 'Northwind'], ['Tools', 'Access control'], ['Year', '2026'], ['Owner', 'Operations']], stats: [['6', 'roles'], ['Masked', 'phone and email by default'], ['Logged', 'every admin action']], how: ['Columns are visible, masked or hidden per role.', 'Finance sees fee status. Email unmasks only when a payment issue is opened.', 'Instructors only see their own batches.'], screens: [roleScreen('Viewer'), roleMatrix, roleAudit] },
    c1: { k: 'Role', title: 'Operations Lead, Northwind', line: 'I design workflows, build automations and AI-powered operations tools, and turn “this should be automated” into reality.', url: 'c1 · operations', nav: 'top', meta: [['When', 'May 2025 – now'], ['Where', 'Hybrid, London'], ['Team', 'Learner operations'], ['Focus', 'Systems, automation, AI']], stats: [['8', 'tools and systems shipped'], ['18', 'modules in the tracker'], ['Seconds', 'enrolment to LMS']], how: ['Listen to sales, academics, finance and learner success.', 'Map where the time leaks.', 'Build the system, then own the KPIs after launch.'], screens: [c1Before, { ...ltDash, name: 'After' }, c1Own] },
    c2: { k: 'Role', title: 'Growth Operations, Brightline', line: 'Placement partnerships, then operations, then growth at Hirewell: funnels, agency partners and the n8n lead engine.', url: 'c2hire · growth', nav: 'top', meta: [['When', 'Jan 2023 – May 2025'], ['Roles', 'Four, each bigger'], ['Team', '7 members'], ['Tools', 'n8n, MEV, Snov.ai, Lusha, CRM']], stats: [['350+', 'positions closed'], ['~400', 'companies onboarded'], ['4', 'roles']], how: ['Found companies hiring for the roles our learners know, and pitched placement partnerships.', 'Wrote an SOP for every handoff and built scrapers for research.', 'Ran funnels with stakeholders and automated lead finding in n8n.'], screens: [c2Funnel, c2Sheet, c2Team, c2Path] },
    c3: { k: 'Role', title: 'Business Development to Team Lead, Kitepoint', line: 'Internship partnerships and tech courses, pitched to colleges. Team lead in three months.', url: 'c3 · colleges', nav: 'top', meta: [['When', 'Jan – Dec 2022'], ['Team', 'Seven, as team lead'], ['Sold to', 'College administrators'], ['Award', 'Top Performer, Oct 2022']], stats: [['120%', 'of target, at our best'], ['3', 'months to team lead'], ['6', 'people on my team']], how: ['Reached colleges and proposed internship partnerships.', 'Presented our tech courses.', 'Led a team of six past its monthly targets.'], screens: [c3Seq, c3Sheet] },
    c4: { k: 'Role', title: 'Business Development, Juniper Goods', line: 'Sales at a direct-to-customer brand: retention, abandoned-cart calls and upselling. Top 3 most months.', url: 'c4 · sales', nav: 'top', meta: [['When', 'Jan 2021 – Jan 2022'], ['Where', 'On-site, London'], ['Channel', 'Direct to customers'], ['Focus', 'Retention']], stats: [['Top 3', 'on the sales numbers, most months'], ['3', 'parts: carts, retention, upsell'], ['1 year', 'in London']], how: ['Called abandoned carts and helped shoppers finish the order.', 'Followed up so customers came back, and suggested what goes with it.'], screens: [c4Sheet, c4Rhythm] },
    c5: { k: 'Role', title: 'Presentation and Data Consultant, Gigloft', line: 'A side hustle built on Canva and editing: presentations and design work, sold through my own Gigloft gigs.', url: 'freelance · decks', nav: 'top', meta: [['When', 'Jan 2020 – Feb 2021'], ['Where', 'Remote'], ['Tools', 'Canva, PowerPoint, editing'], ['Work', 'Presentations, design']], stats: [['£12k', 'earned'], ['14', 'months of client work'], ['PPTs', 'and design work']], how: ['Gigs built around my presentation work.', 'Briefed, designed and delivered remotely.'], screens: [c5Decks, c5Flow] },
  };
  const ORDER = ['lt', 'cc', 'jp', 'bk', 's1', 's2', 's3', 's4', 'c1', 'c2', 'c3', 'c4', 'c5'];

  /* ---------- window ---------- */
  // The tools' own marks, redrawn: LearnOps' step and ring, Careers Board serif C, RoomDesk's cream dot.
  const BRAND_MARK = {
    cc: '<i><svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path d="M8 6h6a2 2 0 0 1 2 2v22h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="#111113"/><circle cx="33" cy="17" r="8" fill="none" stroke="#111113" stroke-width="6"/><circle cx="33" cy="17" r="8" fill="none" stroke="#0A6CFF" stroke-width="6" stroke-linecap="round" stroke-dasharray="12.57 50.27" transform="rotate(-90 33 17)"/></svg></i>',
    jp: '<i>C</i>',
    bk: '<i>B</i>',
  };
  function windowHTML(c, active = 0, o = {}) {
    const nav = c.screens.map((s, i) => `<button type="button" class="${i === active ? 'on' : ''}" data-scr="${i}"><b></b>${s.name}</button>`).join('');
    const th = c.th ? ` th-${c.th}` : '';
    const brand = c.nav === 'side' ? `<p class="ui-brand"><i>${(c.brand || c.title)[0]}</i>${c.brand || c.title}</p>` : c.brand ? `<p class="ui-tb">${BRAND_MARK[c.th] || ''}<span>${c.brand}</span></p>` : '';
    return `<div class="ui-win ${c.nav === 'side' ? 'side' : 'tnav'}${th}"><div class="ui-bar"><i></i><i></i><i></i><span class="ui-url">${c.url}</span><span class="ui-sample">Sample data</span></div><div class="ui-body"><nav class="ui-nav">${brand}${nav}</nav><div class="ui-main">${c.screens[active].html(o)}</div></div><div class="ui-toast"></div></div>`;
  }
  function mount(el, key, active = 0, onCase) {
    const c = CASES[key];
    el.innerHTML = windowHTML(c, active);
    const main = el.querySelector('.ui-main');
    const show = (i) => {
      $$('[data-scr]', el).forEach((b) => b.classList.toggle('on', +b.dataset.scr === i));
      main.classList.remove('in'); void main.offsetWidth;
      main.innerHTML = c.screens[i].html(); main.classList.add('in');
      c.screens[i].bind?.(main);
      $$('[data-case]', main).forEach((b) => b.addEventListener('click', () => onCase?.(b.dataset.case)));
    };
    $$('[data-scr]', el).forEach((b) => b.addEventListener('click', () => { show(+b.dataset.scr); el.dispatchEvent(new CustomEvent('ui:screen', { bubbles: true })); }));
    c.screens[active].bind?.(main);
    $$('[data-case]', main).forEach((b) => b.addEventListener('click', () => onCase?.(b.dataset.case)));
    return { show };
  }
  // A still frame of a screen, for thumbnails.
  const still = (key, i = 0) => windowHTML(CASES[key], i, { still: true });

  return { CASES, ORDER, mount, still, sheet, L };
})();
