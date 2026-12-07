// Streak — AQA A-level Biology (7402) AO1/AO2/AO3 practice & diagnostic app.
import { TOPICS, SUBTOPICS } from './data/spec.js';
import t1 from './data/t1.js'; import t2 from './data/t2.js'; import t3 from './data/t3.js'; import t4 from './data/t4.js';
import t5 from './data/t5.js'; import t6 from './data/t6.js'; import t7 from './data/t7.js'; import t8 from './data/t8.js';
import a1 from './data/ao2/t1.js'; import a2 from './data/ao2/t2.js'; import a3 from './data/ao2/t3.js'; import a4 from './data/ao2/t4.js';
import a5 from './data/ao2/t5.js'; import a6 from './data/ao2/t6.js'; import a7 from './data/ao2/t7.js'; import a8 from './data/ao2/t8.js';
import b1 from './data/ao3/t1.js'; import b2 from './data/ao3/t2.js'; import b3 from './data/ao3/t3.js'; import b4 from './data/ao3/t4.js';
import b5 from './data/ao3/t5.js'; import b6 from './data/ao3/t6.js'; import b7 from './data/ao3/t7.js'; import b8 from './data/ao3/t8.js';
import { renderFigure, renderTable } from './diagrams.js';
import { syncRows, readSync, mergeData } from './sync.js';

// ---------------------------------------------------------------- Question bank
const BANKS = { 1: [t1, t2, t3, t4, t5, t6, t7, t8], 2: [a1, a2, a3, a4, a5, a6, a7, a8], 3: [b1, b2, b3, b4, b5, b6, b7, b8] };
const BANK = [];
BANKS[1].forEach((arr, ti) => arr.forEach((q, i) => BANK.push({ ...q, id: `${ti + 1}-${i + 1}`, topic: ti + 1, ao: 1 })));
[2, 3].forEach(ao => BANKS[ao].forEach((arr, ti) => arr.forEach((q, i) => BANK.push({ ...q, id: `ao${ao}-${ti + 1}-${i + 1}`, topic: ti + 1, ao }))));
const LIVE_AO = [1, 2, 3];
const AO_INFO = {
  1: { name: 'Knowledge & understanding', short: 'Knowledge' },
  2: { name: 'Application', short: 'Application' },
  3: { name: 'Analysis & evaluation', short: 'Analysis' }
};
// Skill tags: each AO2 and AO3 question is tagged with the type of skill it tests
const SKILLS = {
  data: { ao: 2, n: 'Data, graphs & tables', ico: '📊', tip: 'Describe the trend first, quote figures with units, and pick out key points such as peaks, plateaus and where lines cross. Then explain using biology. Do not say a correlation proves a cause.' },
  calc: { ao: 2, n: 'Calculations', ico: '🧮', tip: 'Write the formula first and convert units (µm/mm/m, ms/s) before you substitute. Check that the answer has a sensible size, and give the units and suitable significant figures. Practise percentage change, rates, magnification, Hardy–Weinberg and χ².' },
  context: { ao: 2, n: 'Unfamiliar contexts', ico: '🧭', tip: 'Ask which spec idea the scenario is really about (for example "a drug blocks a channel" is about membrane transport or synapses). Name the structure or process, then link cause → effect step by step.' },
  predict: { ao: 2, n: 'Predictions & explanations', ico: '🔮', tip: 'State the direction of the change (increase or decrease) and then give the mechanism. Follow the chain: what changes first, what that affects, and the final outcome. Avoid one-word answers.' },
  interpret: { ao: 3, n: 'Analysing & interpreting data', ico: '🔍', tip: 'Read the axes, units and scale before anything else. Describe what the data actually show (trend, magnitude, where it levels off), compare groups using figures, and check whether error bars or SDs overlap before you call a difference real.' },
  eval: { ao: 3, n: 'Evaluating evidence & conclusions', ico: '⚖️', tip: 'Ask: is it a correlation or a controlled experiment? What confounding variables could explain it? How big and representative was the sample? Was it repeated? Has the conclusion gone beyond the data (e.g. extrapolating from mice or plants to humans)?' },
  design: { ao: 3, n: 'Experimental design', ico: '🧪', tip: 'Name the independent, dependent and control variables, and say how each control variable is kept constant. Include a suitable control group, repeats, a sensible range and interval, and a quantitative method of measurement. Think about ethics and safety.' },
  stats: { ao: 3, n: 'Statistics', ico: '📐', tip: 'Choose the test from the question: compare means → t-test; observed vs expected categories → χ²; relationship between two variables → correlation. State the null hypothesis, compare the value with the critical value at p = 0.05, and remember a test never "proves" anything.' }
};
const AO_SKILLS = ao => Object.keys(SKILLS).filter(k => SKILLS[k].ao === ao);
const BY_ID = Object.fromEntries(BANK.map(q => [q.id, q]));
const topicOf = id => TOPICS[id - 1];
const subTitle = s => (SUBTOPICS[s] ? SUBTOPICS[s].t : s);
const subTopicId = s => +s.split('.')[1];

// Thresholds for the strength / weakness analysis
const STRONG = 70, DEVELOPING = 50;
const rate = pct => pct >= STRONG ? 's' : pct >= DEVELOPING ? 'd' : 'w';
const RATE_LABEL = { s: 'Strength', d: 'Developing', w: 'Weakness', n: 'Not yet assessed' };

// ---------------------------------------------------------------- Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pct = (c, n) => (n ? Math.round((c / n) * 100) : 0);
const today = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const fmtTime = s => { s = Math.round(s); const m = Math.floor(s / 60); return m ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`; };
const fmtDate = ts => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const LETTERS = ['A', 'B', 'C', 'D'];
const strip = h => String(h).replace(/<[^>]+>/g, '');

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

function ringSVG(p, size = 58, stroke = 6, hue = 190, label) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, has = p !== null && p !== undefined;
  const off = has ? c * (1 - p / 100) : c;
  const col = has ? (p >= STRONG ? 'var(--good)' : p >= DEVELOPING ? 'var(--mid)' : 'var(--bad)') : `hsl(${hue} 80% 65%)`;
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" role="img" aria-label="${has ? p + '% mastery' : 'Not started'}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(148,163,184,.16)" stroke-width="${stroke}"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)"/>
    <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-size="${size * (label ? .2 : .26)}">${label ?? (has ? p + '%' : '–')}</text></svg>`;
}

// ---------------------------------------------------------------- Storage
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Could not save — storage is full or disabled.'); } }
};
const Profiles = {
  all: () => LS.get('streak.profiles', []),
  save: list => LS.set('streak.profiles', list),
  current() { const id = LS.get('streak.current', null); return this.all().find(p => p.id === id) || null; },
  setCurrent: id => LS.set('streak.current', id)
};
const emptyData = () => ({ log: [], attempts: [], days: [] });
const Data = {
  load: pid => ({ ...emptyData(), ...LS.get('streak.data.' + pid, {}) }),
  save: (pid, d) => LS.set('streak.data.' + pid, d)
};

// ---------------------------------------------------------------- App state
const state = { view: 'welcome', profile: null, data: null, quiz: null, result: null, ao: 1 };
const aoOf = x => x.a || x.ao || 1;
const LOG = () => state.data.log.filter(x => aoOf(x) === state.ao);
const ATTEMPTS = () => state.data.attempts.filter(a => aoOf(a) === state.ao);
const AO_BANK = (ao = state.ao) => BANK.filter(q => q.ao === ao);
let bg = { setMode() {}, burst() {} };

function setBg(mode) {
  bg.setMode(mode);
  document.body.classList.toggle('mode-focus', mode === 'focus');
}

// ---------------------------------------------------------------- Analytics
function qHistory() {
  const h = {};
  for (const e of state.data.log) {
    const r = h[e.q] || (h[e.q] = { n: 0, c: 0, last: null });
    r.n++; r.c += e.c; r.last = e.c;
  }
  return h;
}
function subMastery(s, last = 10) {
  const e = LOG().filter(x => x.s === s).slice(-last);
  return e.length ? { p: pct(e.reduce((a, x) => a + x.c, 0), e.length), n: e.length } : null;
}
function topicMastery(t, last = 40) {
  const e = LOG().filter(x => x.t === t).slice(-last);
  return e.length ? { p: pct(e.reduce((a, x) => a + x.c, 0), e.length), n: e.length } : null;
}
function coverage(t) {
  const seen = new Set(LOG().filter(x => x.t === t).map(x => x.q));
  return seen.size;
}
function dayStreak() {
  const days = new Set(state.data.days);
  let d = new Date(), n = 0;
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

// ---------------------------------------------------------------- Question selection
function pickSmart(pool, n) {
  const h = qHistory();
  return pool
    .map(q => { const r = h[q.id]; return { q, k: (r ? r.n : 0) - (r && r.last === 0 ? 1.6 : 0) + Math.random() * 0.9 }; })
    .sort((a, b) => a.k - b.k).slice(0, n).map(x => x.q);
}
function pickWeak(n) {
  const h = qHistory();
  const ms = {}; Object.keys(SUBTOPICS).forEach(s => ms[s] = subMastery(s));
  return AO_BANK().map(q => {
    const m = ms[q.s], r = h[q.id];
    const weak = m ? (100 - m.p) / 100 : 0.35;
    return { q, k: weak * 2 + (r && r.last === 0 ? 1.2 : 0) + (r ? 0 : 0.25) + Math.random() * 0.6 };
  }).sort((a, b) => b.k - a.k).slice(0, n).map(x => x.q);
}
function buildQuestions(cfg) {
  const B = AO_BANK(cfg.ao);
  switch (cfg.kind) {
    case 'topic': return shuffle(pickSmart(B.filter(q => q.topic === cfg.topic), cfg.n));
    case 'sub': return shuffle(pickSmart(B.filter(q => q.s === cfg.sub), cfg.n));
    case 'skill': return shuffle(pickSmart(B.filter(q => q.k === cfg.skill), cfg.n));
    case 'retry': return shuffle(cfg.ids.map(id => BY_ID[id]).filter(Boolean));
    case 'weak': return LOG().length ? shuffle(pickWeak(cfg.n)) : buildQuestions({ ...cfg, kind: 'mixed' });
    case 'diag':
    case 'mixed': {
      const per = Math.floor(cfg.n / 8), extra = cfg.n % 8, out = [];
      shuffle(TOPICS).forEach((t, i) => out.push(...pickSmart(B.filter(q => q.topic === t.id), per + (i < extra ? 1 : 0))));
      return shuffle(out);
    }
  }
  return [];
}
function quizTitle(cfg) {
  return {
    topic: () => `${topicOf(cfg.topic).code} ${topicOf(cfg.topic).title}`,
    sub: () => `${cfg.sub} ${subTitle(cfg.sub)}`,
    skill: () => `AO${SKILLS[cfg.skill].ao} skill: ${SKILLS[cfg.skill].n}`,
    retry: () => 'Retry: questions you got wrong',
    weak: () => `Target my AO${cfg.ao || state.ao} weaknesses`,
    mixed: () => `Mixed AO${cfg.ao || state.ao} challenge`,
    diag: () => `AO${cfg.ao || state.ao} diagnostic (all topics)`
  }[cfg.kind]();
}

// ---------------------------------------------------------------- Rendering
const app = () => $('#app');
function go(view, opts = {}) {
  state.view = view;
  render();
  if (!opts.keepScroll) scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  app().focus({ preventScroll: true });
}
function render() {
  const v = state.view;
  if (v !== 'welcome' && !state.profile) state.view = 'welcome';
  ({ welcome: viewWelcome, home: viewHome, quiz: viewQuiz, results: viewResults, progress: viewProgress })[state.view]();
}

const BRAND = `<div class="brand"><div class="brand-mark"><svg width="20" height="20" viewBox="0 0 64 64"><path d="M20 6c0 16 24 16 24 26S20 42 20 58M44 6c0 16-24 16-24 26s24 10 24 26" stroke="#22d3ee" stroke-width="6" fill="none" stroke-linecap="round"/></svg></div><div>Streak<small>A-level Biology · AQA 7402</small></div></div>`;
const initials = p => (p.first[0] + (p.last ? p.last[0] : '')).toUpperCase();
const avatar = (p, cls = '') => `<div class="avatar ${cls}" style="--h:${p.hue}">${esc(initials(p))}</div>`;

// ---------- Welcome / identify
function viewWelcome() {
  setBg('hero');
  const profiles = Profiles.all();
  app().innerHTML = `<div class="shell view">
    <div class="welcome">
      <section class="hero stagger">
        ${BRAND}
        <h1>Know it. Apply it. <span class="grad-text">Evaluate it.</span></h1>
        <p class="lead">Year 13 practice for AQA A-level Biology: 1200 questions across all eight topics and all three assessment objectives. AO1 tests knowledge; AO2 uses exam-style scenarios and calculations; AO3 uses classic and modern experiments to test how you analyse data, evaluate conclusions and design investigations. After each quiz you get a strengths-and-weaknesses report and a revision plan for the areas you need to work on.</p>
        <div class="ao-pills">
          <div class="ao-pill live"><b>AO1</b>Knowledge &amp; understanding</div>
          <div class="ao-pill live"><b>AO2</b>Application</div>
          <div class="ao-pill live"><b>AO3</b>Analysis &amp; evaluation</div>
        </div>
      </section>
      <section class="card pad signin view">
        <span class="eyebrow">Welcome</span>
        <h2>Who's revising today?</h2>
        <p class="muted">Enter your name so your results and revision plan stay personal to you.</p>
        <form id="signin" autocomplete="on" novalidate>
          <div class="two">
            <div class="field"><label for="first">First name</label><input class="input" id="first" name="given-name" autocomplete="given-name" maxlength="30" required placeholder="e.g. Amira"></div>
            <div class="field"><label for="last">Surname</label><input class="input" id="last" name="family-name" autocomplete="family-name" maxlength="30" placeholder="e.g. Khan"></div>
          </div>
          <div class="field"><label for="group">Class / teaching group <span class="muted">(optional)</span></label><input class="input" id="group" maxlength="20" placeholder="e.g. 13B/Bi1"></div>
          <button class="btn primary" type="submit">Start revising →</button>
        </form>
        ${profiles.length ? `<div class="divider">or continue as</div><div class="profiles">${profiles.map(p => `
          <button class="profile-row" data-pid="${p.id}">${avatar(p)}<div><b>${esc(p.first)} ${esc(p.last)}</b><br><small class="muted">${p.group ? esc(p.group) + ' · ' : ''}last active ${fmtDate(p.lastSeen || p.created)}</small></div></button>`).join('')}</div>` : ''}
        <div class="divider">used Streak on another device?</div>
        <button class="btn ghost import-btn" id="importBtn" type="button">📂 Upload your progress file (CSV)</button>
        <input type="file" id="importFile" accept=".csv,text/csv" hidden>
        <p class="privacy"><span aria-hidden="true">🔒</span><span>Your progress is saved only in this browser on this device. Nothing is sent anywhere. To carry on somewhere else, save your progress file (CSV) when you finish and upload it on the next device. The same file is the report for your teacher.</span></p>
      </section>
    </div></div>`;
  $('#signin').addEventListener('submit', e => {
    e.preventDefault();
    const first = $('#first').value.trim(), last = $('#last').value.trim(), group = $('#group').value.trim();
    if (!first) { $('#first').focus(); toast('Please enter your first name'); return; }
    const list = Profiles.all();
    let p = list.find(x => x.first.toLowerCase() === first.toLowerCase() && x.last.toLowerCase() === last.toLowerCase());
    if (!p) { p = { id: uid(), first, last, group, hue: Math.floor(Math.random() * 360), created: Date.now() }; list.push(p); }
    else if (group) p.group = group;
    Profiles.save(list); signIn(p.id);
  });
  $$('.profile-row').forEach(b => b.addEventListener('click', () => signIn(b.dataset.pid)));
  bindImport(null);
}
function signIn(id) {
  const list = Profiles.all(), p = list.find(x => x.id === id); if (!p) return;
  p.lastSeen = Date.now(); Profiles.save(list); Profiles.setCurrent(id);
  state.profile = p; state.data = Data.load(id);
  go('home');
}
function signOut() { Profiles.setCurrent(null); state.profile = null; state.data = null; go('welcome'); }

// ---------- Dashboard
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
function recommendation() {
  const ao = state.ao;
  if (!ATTEMPTS().length) return { ico: '🧭', title: `Start with a 16-question AO${ao} diagnostic`, text: ao === 3 ? 'Two experiment-based questions from every topic give a first picture of how well you analyse data, evaluate evidence and design investigations.' : ao === 2 ? 'Two exam-style application questions from every topic give a first picture of how well you apply your knowledge to data and new contexts.' : 'Two questions from every topic give us a first picture of your AO1 strengths and weaknesses.', cfg: { kind: 'diag', n: 16, mode: 'practice' }, cta: 'Start diagnostic' };
  const ranked = TOPICS.map(t => ({ t, m: topicMastery(t.id) }));
  const weakest = ranked.filter(x => x.m && x.m.p < STRONG).sort((a, b) => a.m.p - b.m.p)[0];
  if (weakest) return { ico: '🎯', title: `Strengthen ${weakest.t.code} ${weakest.t.short}`, text: `Your recent accuracy here is ${weakest.m.p}%. A focused 10-question set will target the questions you have not seen yet or got wrong.`, cfg: { kind: 'topic', topic: weakest.t.id, n: 10, mode: 'practice' }, cta: 'Practise now' };
  const untried = ranked.find(x => !x.m);
  if (untried) return { ico: '🧪', title: `Try ${untried.t.code} ${untried.t.short}`, text: 'You have not attempted this topic yet. Find out where you stand.', cfg: { kind: 'topic', topic: untried.t.id, n: 10, mode: 'practice' }, cta: 'Start topic' };
  return { ico: '🔥', title: 'You are secure across all topics. Keep your streak going.', text: ao === 3 ? 'A mixed test-mode challenge checks that you can interpret and evaluate experimental evidence from any topic.' : ao === 2 ? 'A mixed test-mode challenge checks that you can apply your knowledge to data and new contexts from any topic.' : 'A mixed test-mode challenge checks that you can recall knowledge from any topic.', cfg: { kind: 'mixed', n: 24, mode: 'test' }, cta: 'Take the challenge' };
}
function viewHome() {
  setBg('home');
  const p = state.profile, d = state.data;
  const L = LOG(), answered = L.length, correct = L.reduce((a, x) => a + x.c, 0);
  const best = ATTEMPTS().reduce((m, a) => Math.max(m, a.n >= 5 ? pct(a.correct, a.n) : 0), 0);
  const rec = recommendation();
  app().innerHTML = `<div class="shell view">
    <header class="topbar">${BRAND}
      <div class="user-menu"><button class="btn sm ghost" id="saveProg" title="Download your progress file to continue on another device">💾 <span>Save progress</span></button><button class="btn sm ghost" id="toProgress">📈 <span>My progress</span></button><button class="btn sm ghost" id="switch" title="Switch student">Switch</button></div>
    </header>
    <section class="greet">${avatar(p, 'lg')}<div><span class="eyebrow">${greeting()}</span><h1>${esc(p.first)}, ready to revise?</h1></div></section>
    <div class="stats stagger">
      <div class="card stat"><div class="v">${dayStreak()}<span style="font-size:.6em"> 🔥</span></div><div class="l">Day streak</div></div>
      <div class="card stat"><div class="v">${answered}</div><div class="l">AO${state.ao} questions answered</div></div>
      <div class="card stat"><div class="v">${answered ? pct(correct, answered) + '%' : '–'}</div><div class="l">AO${state.ao} accuracy</div></div>
      <div class="card stat"><div class="v">${best ? best + '%' : '–'}</div><div class="l">Best AO${state.ao} score</div></div>
    </div>
    <div class="seg ao-tabs" role="group" aria-label="Assessment objective">
      ${[1, 2, 3].map(n => `<button data-ao="${n}" aria-pressed="${state.ao === n}">AO${n}${LIVE_AO.includes(n) ? ' · ' + AO_INFO[n].short : ' · soon'}</button>`).join('')}
    </div>
    <div id="aoBody"></div>
  </div>`;
  const body = $('#aoBody');
  if (!LIVE_AO.includes(state.ao)) {
    body.innerHTML = `<div class="card locked view"><div style="font-size:2rem">🔒</div><h3>AO3: Analysing, interpreting and evaluating</h3>
      <p class="muted">Analyse, interpret and evaluate scientific information, ideas and evidence to make judgements, draw conclusions and refine practical design.</p>
      <p class="muted" style="margin-top:10px">This section is in development. Use AO1 and AO2 for now. Secure knowledge and application underpin AO3.</p></div>`;
  } else {
    body.innerHTML = `
      <div class="card rec view"><div class="ico">${rec.ico}</div><div><span class="eyebrow">Recommended for you</span><h3>${rec.title}</h3><p class="muted">${rec.text}</p></div><button class="btn primary" id="recGo">${rec.cta}</button></div>
      ${state.ao === 3 ? `<p class="muted ao-intro" style="margin-top:14px">AO3 questions are built around real experiments (from Meselson–Stahl and Hershey–Chase to vaccine trials and field surveys) and the kind of data you meet in the exam: error bars, standard deviations, χ², t-tests and correlations. Expect them to be hard: often more than one answer looks reasonable, and you have to choose the one the evidence best supports.</p>` : ''}
      ${state.ao === 2 ? `<p class="muted ao-intro" style="margin-top:14px">AO2 questions set biology in exam-style scenarios: experimental data, graphs, clinical cases and calculations. The wrong answers are chosen to be convincing, so you need to apply your knowledge, not just recognise it.</p>` : ''}
      <div class="section-head"><div><span class="eyebrow">AO${state.ao} · ${esc(AO_INFO[state.ao].name)}</span><h2>Topics</h2></div><span class="muted" style="font-size:.85rem">50 questions per topic</span></div>
      <div class="topics stagger">${TOPICS.map(t => {
        const m = topicMastery(t.id), cov = coverage(t.id);
        return `<button class="card topic" data-topic="${t.id}" style="--h:${t.hue}">
          <span class="code">${t.code}</span><h3>${t.title}</h3>
          <div class="meta"><div style="flex:1"><small>${m ? `${RATE_LABEL[rate(m.p)]} · last ${m.n} answers` : 'Not started'}</small><small>${cov}/50 questions seen</small><div class="cov" style="margin-top:6px"><i style="width:${cov * 2}%"></i></div></div>${ringSVG(m ? m.p : null, 58, 6, t.hue)}</div>
        </button>`;
      }).join('')}</div>
      <div class="section-head"><div><span class="eyebrow">Across the specification</span><h2>Mixed practice</h2></div></div>
      <div class="modes stagger">
        <button class="card mode" data-mode="weak"><div class="ico">🎯</div><div><h3>Target my weaknesses</h3><p class="muted">A personalised set drawn from your weakest sub-topics and questions you got wrong.</p></div></button>
        <button class="card mode" data-mode="mixed"><div class="ico">🧬</div><div><h3>Mixed AO${state.ao} challenge</h3><p class="muted">Questions from all eight topics, balanced evenly. Good for interleaved retrieval practice.</p></div></button>
        <button class="card mode" data-mode="diag"><div class="ico">🧭</div><div><h3>Diagnostic check</h3><p class="muted">Two questions from every topic. Quick to do, and it shows where to focus.</p></div></button>
      </div>
      ${state.ao > 1 ? `<div class="section-head"><div><span class="eyebrow">AO${state.ao} skills</span><h2>Practise by skill</h2></div><span class="muted" style="font-size:.85rem">Drawn from all eight topics</span></div>
      <div class="modes stagger">${AO_SKILLS(state.ao).map(k => [k, SKILLS[k]]).map(([k, S]) => { const L2 = LOG().filter(x => x.k === k), m = L2.length ? pct(L2.reduce((a, x) => a + x.c, 0), L2.length) : null;
        return `<button class="card mode" data-skill="${k}"><div class="ico">${S.ico}</div><div><h3>${S.n}</h3><p class="muted">${AO_BANK(state.ao).filter(q => q.k === k).length} questions · ${m === null ? 'Not started' : `${RATE_LABEL[rate(m)]} · ${m}%`}</p></div></button>`; }).join('')}</div>` : ''}`;
    $$('[data-skill]').forEach(b => b.addEventListener('click', () => setupModal({ kind: 'skill', skill: b.dataset.skill })));
    $('#recGo').addEventListener('click', () => startQuiz(rec.cfg));
    $$('.topic').forEach(b => b.addEventListener('click', () => setupModal({ kind: 'topic', topic: +b.dataset.topic })));
    $$('.mode').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.mode;
      if (k === 'diag') return setupModal({ kind: 'diag', n: 16, fixed: true });
      if (k === 'weak' && !LOG().length) toast('No history yet, so this will be a mixed set first.');
      setupModal({ kind: k });
    }));
  }
  $$('[data-ao]').forEach(b => b.addEventListener('click', () => { state.ao = +b.dataset.ao; render(); }));
  $('#switch').addEventListener('click', signOut);
  $('#toProgress').addEventListener('click', () => go('progress'));
  $('#saveProg').addEventListener('click', saveProgress);
}

// ---------- Setup modal
function modal(html, onMount) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="card modal pad" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(wrap);
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  onMount(wrap, close);
  const f = wrap.querySelector('button.primary, button'); f && f.focus();
  return close;
}
function setupModal(base) {
  const lengths = base.kind === 'topic' ? [10, 20, 30, 50] : base.kind === 'sub' ? null : base.kind === 'skill' ? [10, 20, 30] : [12, 24, 40];
  let n = base.n || (lengths ? lengths[0] : 10), mode = 'practice';
  const t = base.topic ? topicOf(base.topic) : null;
  const title = t ? `${t.code} ${t.title}` : quizTitle(base);
  const subs = t ? Object.keys(SUBTOPICS).filter(s => subTopicId(s) === t.id) : [];
  modal(`
    <span class="eyebrow">AO${state.ao} · ${t ? 'Topic quiz' : 'Quiz setup'}</span><h2>${title}</h2>
    ${t ? `<p class="muted" style="font-size:.88rem">${subs.map(s => `${s} ${subTitle(s)}`).join(' · ')}</p>` : ''}
    ${!base.fixed && lengths ? `<div class="opt-group"><label>Number of questions</label><div class="seg" id="len">${lengths.map(l => `<button data-n="${l}" aria-pressed="${l === n}">${l}</button>`).join('')}</div></div>` : ''}
    <div class="opt-group"><label>Mode</label><div class="seg" id="mode"><button data-m="practice" aria-pressed="true">Practice</button><button data-m="test" aria-pressed="false">Test</button></div>
      <p class="mode-desc" id="modeDesc">Instant feedback and an explanation after every question.</p></div>
    <div class="row" style="margin-top:26px"><button class="btn ghost" id="cancel">Cancel</button><span class="spacer"></span><button class="btn primary" id="go">Start quiz →</button></div>`,
  (w, close) => {
    $$('#len button', w).forEach(b => b.addEventListener('click', () => { n = +b.dataset.n; $$('#len button', w).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    $$('#mode button', w).forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.m; $$('#mode button', w).forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#modeDesc', w).textContent = mode === 'practice' ? 'Instant feedback and an explanation after every question.' : 'Exam conditions: no feedback until the end. You can go back and change answers.';
    }));
    $('#cancel', w).addEventListener('click', close);
    $('#go', w).addEventListener('click', () => { close(); startQuiz({ ...base, n, mode }); });
  });
}

// ---------- Quiz
function startQuiz(cfg) {
  cfg = { ao: state.ao, ...cfg };
  state.ao = cfg.ao;
  const qs = buildQuestions(cfg);
  if (!qs.length) { toast('No questions available for that selection.'); return; }
  state.quiz = {
    cfg, title: quizTitle(cfg), i: 0, start: Date.now(), streak: 0, bestStreak: 0,
    items: qs.map(q => ({ q, order: shuffle([0, 1, 2, 3]), chosen: null, locked: false, t0: null, secs: 0 }))
  };
  go('quiz');
}
function viewQuiz() {
  setBg('focus');
  const Q = state.quiz, it = Q.items[Q.i], q = it.q, total = Q.items.length, practice = Q.cfg.mode === 'practice';
  if (!it.t0) it.t0 = Date.now();
  const done = Q.items.filter(x => practice ? x.locked : x.chosen !== null).length;
  const correctSoFar = Q.items.filter(x => x.locked && x.order[x.chosen] === 0).length;
  const t = topicOf(q.topic);
  app().innerHTML = `
  <div class="quiz-top">
    <button class="btn icon-btn ghost" id="exit" aria-label="Exit quiz">✕</button>
    <div class="title">${esc(Q.title)}<small>Question ${Q.i + 1} of ${total} · ${practice ? 'Practice mode' : 'Test mode'}</small>
      <div class="progress" aria-hidden="true"><i style="width:${pct(done, total)}%"></i></div></div>
    <div class="pills">${practice ? `<span class="chip accent" title="Correct answers">✓ ${correctSoFar}</span><span class="chip" title="Answer streak">🔥 ${Q.streak}</span>` : `<span class="chip">${done}/${total} answered</span>`}<span class="chip" id="clock">⏱ ${fmtTime((Date.now() - Q.start) / 1000)}</span></div>
  </div>
  <div class="qwrap">
    <article class="card qcard view" aria-labelledby="qtext">
      <div class="qmeta"><span class="chip accent" style="color:hsl(${t.hue} 90% 72%);border-color:hsla(${t.hue},90%,65%,.35);background:hsla(${t.hue},90%,60%,.1)">${t.code} ${esc(t.short)}</span><span class="chip">${q.s} · ${esc(subTitle(q.s))}</span><span class="chip">AO${q.ao}</span>${q.k ? `<span class="chip skill">${SKILLS[q.k].ico} ${SKILLS[q.k].n}</span>` : ''}</div>
      <p class="qtext" id="qtext">${q.q}</p>
      ${q.fig ? `<div class="figure">${renderFigure(q.fig)}</div>` : ''}
      ${q.t ? `<div class="table-scroll">${renderTable(q.t)}</div>` : ''}
      <div class="options" role="radiogroup" aria-labelledby="qtext">${it.order.map((oi, k) => `
        <button class="option" role="radio" aria-checked="false" data-k="${k}"><span class="key">${LETTERS[k]}</span><span>${q.o[oi]}</span><span class="mark" aria-hidden="true"></span></button>`).join('')}</div>
      <div id="fb" aria-live="polite"></div>
    </article>
  </div>
  <div class="quiz-actions"><div class="inner">
    ${!practice ? `<button class="btn" id="prev" ${Q.i === 0 ? 'disabled' : ''}>← Back</button>` : ''}
    <span class="kbd-hint">Keys <kbd>A</kbd>–<kbd>D</kbd> to choose · <kbd>Enter</kbd> to continue</span><span class="spacer"></span>
    <button class="btn primary" id="next" disabled>${Q.i === total - 1 ? 'Finish' : 'Next'} →</button>
  </div></div>`;
  paintOptions();
  $$('.option').forEach(b => b.addEventListener('click', () => choose(+b.dataset.k)));
  $('#next').addEventListener('click', next);
  $('#prev') && $('#prev').addEventListener('click', () => { stamp(); Q.i--; render(); });
  $('#exit').addEventListener('click', exitQuiz);
  clearInterval(viewQuiz._clock);
  viewQuiz._clock = setInterval(() => { const c = $('#clock'); if (!c || state.view !== 'quiz') return clearInterval(viewQuiz._clock); c.textContent = '⏱ ' + fmtTime((Date.now() - Q.start) / 1000); }, 1000);
}
function stamp() { const it = state.quiz.items[state.quiz.i]; if (it.t0) { it.secs += (Date.now() - it.t0) / 1000; it.t0 = null; } }
function paintOptions() {
  const Q = state.quiz, it = Q.items[Q.i], practice = Q.cfg.mode === 'practice';
  $$('.option').forEach(b => {
    const k = +b.dataset.k, isSel = it.chosen === k, isRight = it.order[k] === 0;
    b.className = 'option';
    b.setAttribute('aria-checked', isSel);
    const mark = $('.mark', b); mark.textContent = '';
    if (practice && it.locked) {
      b.disabled = true;
      if (isRight) { b.classList.add('right'); mark.textContent = '✓'; }
      else if (isSel) { b.classList.add('wrong'); mark.textContent = '✕'; }
      else b.classList.add('dim');
    } else if (isSel) b.classList.add('sel');
  });
  const nextBtn = $('#next');
  nextBtn.disabled = practice ? !it.locked : it.chosen === null;
  if (practice && it.locked) {
    const ok = it.order[it.chosen] === 0, q = it.q;
    $('#fb').innerHTML = `<div class="feedback ${ok ? 'ok' : 'no'}"><h4>${ok ? '✓ Correct' : '✕ Not quite'}${ok ? '' : `: the answer is ${LETTERS[it.order.indexOf(0)]}`}</h4><p>${q.e}</p></div>`;
  }
}
function choose(k) {
  const Q = state.quiz, it = Q.items[Q.i];
  if (Q.cfg.mode === 'practice') {
    if (it.locked) return;
    it.chosen = k; it.locked = true; stamp();
    const ok = it.order[k] === 0;
    Q.streak = ok ? Q.streak + 1 : 0; Q.bestStreak = Math.max(Q.bestStreak, Q.streak);
    if (ok && Q.streak > 0 && Q.streak % 5 === 0) toast(`🔥 ${Q.streak} in a row! Keep it up`);
    paintOptions();
    const pills = $('.pills');
    const correctSoFar = Q.items.filter(x => x.locked && x.order[x.chosen] === 0).length;
    pills.children[0].textContent = '✓ ' + correctSoFar; pills.children[1].textContent = '🔥 ' + Q.streak;
    $('.progress > i').style.width = pct(Q.items.filter(x => x.locked).length, Q.items.length) + '%';
    $('#next').focus({ preventScroll: true });
    setTimeout(() => { const fb = $('#fb'); fb && fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  } else {
    it.chosen = k; paintOptions();
    $('.pills .chip').textContent = `${Q.items.filter(x => x.chosen !== null).length}/${Q.items.length} answered`;
  }
}
function next() {
  const Q = state.quiz;
  if (Q.cfg.mode === 'test') stamp();
  if (Q.i < Q.items.length - 1) { Q.i++; go('quiz'); }
  else finishQuiz();
}
function exitQuiz() {
  const Q = state.quiz, answered = Q.items.filter(x => Q.cfg.mode === 'practice' ? x.locked : x.chosen !== null).length;
  modal(`<span class="eyebrow">Leave quiz?</span><h2>You've answered ${answered} of ${Q.items.length}</h2>
    <p class="muted">${answered ? 'You can finish now and get an analysis of the questions you have answered, or discard this attempt.' : 'Nothing has been answered yet, so this attempt will not be saved.'}</p>
    <div class="row" style="margin-top:24px"><button class="btn ghost" id="stay">Keep going</button><span class="spacer"></span>
    <button class="btn" id="discard">Discard</button>${answered ? '<button class="btn primary" id="finish">Finish now</button>' : ''}</div>`,
  (w, close) => {
    $('#stay', w).addEventListener('click', close);
    $('#discard', w).addEventListener('click', () => { close(); state.quiz = null; go('home'); });
    $('#finish', w) && $('#finish', w).addEventListener('click', () => { close(); finishQuiz(true); });
  });
}
function finishQuiz(partial) {
  const Q = state.quiz; stamp();
  const items = Q.items.filter(x => Q.cfg.mode === 'practice' ? x.locked : (partial ? x.chosen !== null : true));
  const res = items.map(x => ({ qid: x.q.id, s: x.q.s, t: x.q.topic, k: x.q.k || null, chosen: x.chosen === null ? null : x.order[x.chosen], c: x.chosen !== null && x.order[x.chosen] === 0 ? 1 : 0, order: x.order, secs: Math.round(x.secs) }));
  const correct = res.reduce((a, r) => a + r.c, 0);
  const bySub = {};
  res.forEach(r => { const b = bySub[r.s] || (bySub[r.s] = [0, 0]); b[0] += r.c; b[1]++; });
  const attempt = { id: uid(), ts: Date.now(), ao: Q.cfg.ao, kind: Q.cfg.kind, topic: Q.cfg.topic || null, sub: Q.cfg.sub || null, title: Q.title, mode: Q.cfg.mode, n: res.length, correct, secs: Math.round((Date.now() - Q.start) / 1000), bestStreak: Q.bestStreak, bySub, items: res };
  const d = state.data;
  res.forEach(r => d.log.push({ q: r.qid, s: r.s, t: r.t, c: r.c, a: Q.cfg.ao, ...(r.k ? { k: r.k } : {}), ts: attempt.ts }));
  if (d.log.length > 6000) d.log = d.log.slice(-6000);
  d.attempts.push(attempt); if (d.attempts.length > 200) d.attempts = d.attempts.slice(-200);
  if (!d.days.includes(today())) d.days.push(today());
  Data.save(state.profile.id, d);
  state.quiz = null; state.result = attempt;
  go('results');
}

// ---------- Results & analysis
function analyse(a) {
  return Object.entries(a.bySub).map(([s, [c, n]]) => ({ s, c, n, p: pct(c, n), r: rate(pct(c, n)) }))
    .sort((x, y) => x.p - y.p || y.n - x.n);
}
function headline(p, ao = 1) {
  if (ao === 3) {
    if (p >= 90) return ['Outstanding scientific judgement', 'You analysed and evaluated experimental evidence like an examiner. Try test mode, or move on to a new topic.'];
    if (p >= STRONG) return ['Sound analysis and evaluation', 'A strong performance on demanding questions. Use the skill breakdown to sharpen the last few gaps.'];
    if (p >= DEVELOPING) return ['Developing evaluation skills', 'You can often interpret the data, but some judgements slip. The skill tips below show how examiners expect you to reason.'];
    return ['Let\'s build your evaluation toolkit', 'AO3 is the hardest objective. Work through the skill tips, secure the AO1 points for the flagged sub-topics, and then retry.'];
  }
  if (ao === 2) {
    if (p >= 90) return ['Outstanding application', 'You applied your knowledge to unfamiliar data and contexts with confidence. Try test mode, or move on to a new topic.'];
    if (p >= STRONG) return ['Confident application', 'A strong performance. Look at the skill breakdown and the few gaps flagged below.'];
    if (p >= DEVELOPING) return ['Developing application', 'You can often apply what you know. The skill and sub-topic breakdowns show where marks slip.'];
    return ['Let\'s build the bridge from knowledge to application', 'Secure the key AO1 points for the flagged sub-topics first, then use the skill tips to approach AO2 questions step by step.'];
  }
  if (p >= 90) return ['Outstanding recall', 'Your AO1 knowledge here is excellent. Now try test mode, or move on to a new topic.'];
  if (p >= STRONG) return ['Secure knowledge', 'A strong performance. Tidy up the few gaps flagged below to make it watertight.'];
  if (p >= DEVELOPING) return ['Developing well', 'You have a working foundation. The revision plan below targets the sub-topics holding you back.'];
  return ['Let\'s build the foundations', 'This is useful diagnostic information. Work through the targeted revision plan, then retry the questions you missed.'];
}
function viewResults() {
  setBg('result');
  const a = state.result, p = pct(a.correct, a.n), rows = analyse(a), ao = aoOf(a);
  state.ao = ao;
  const [h1, sub] = headline(p, ao);
  const skillRows = ao > 1 ? AO_SKILLS(ao).map(k => { const its = a.items.filter(i => (i.k || (BY_ID[i.qid] || {}).k) === k); if (!its.length) return null; const c = its.reduce((s, i) => s + i.c, 0), pp = pct(c, its.length); return { k, c, n: its.length, p: pp, r: rate(pp) }; }).filter(Boolean) : [];
  const strengths = rows.filter(r => r.r === 's').sort((x, y) => y.p - x.p);
  const needs = rows.filter(r => r.r !== 's');
  const wrongIds = a.items.filter(i => !i.c).map(i => i.qid);
  const topicRows = [...new Set(a.items.map(i => i.t))].length > 1
    ? TOPICS.map(t => { const its = a.items.filter(i => i.t === t.id); return its.length ? { t, c: its.reduce((s, i) => s + i.c, 0), n: its.length } : null; }).filter(Boolean)
    : null;
  const barCol = r => r === 's' ? 'var(--good)' : r === 'd' ? 'var(--mid)' : 'var(--bad)';
  app().innerHTML = `<div class="shell view">
    <header class="topbar no-print">${BRAND}<button class="btn sm ghost" id="home">← Dashboard</button></header>
    <section class="card pad res-hero">
      ${ringSVG(p, 200, 14, 190).replace('class="ring"', 'class="big-ring"')}
      <div><span class="eyebrow">AO${ao} · ${esc(a.title)} · ${a.mode === 'practice' ? 'Practice' : 'Test'} · ${esc(state.profile.first)} ${esc(state.profile.last)}</span>
        <h1>${h1}</h1><p class="muted">${sub}</p>
        <div class="res-kpis"><div><b>${a.correct}/${a.n}</b><span>Correct</span></div><div><b>${fmtTime(a.secs)}</b><span>Time taken</span></div><div><b>${a.n ? Math.round(a.secs / a.n) : 0}s</b><span>Per question</span></div>${a.mode === 'practice' ? `<div><b>${a.bestStreak} 🔥</b><span>Best streak</span></div>` : ''}</div>
        <div class="row no-print" style="margin-top:22px">
          ${wrongIds.length ? `<button class="btn primary" id="retry">Retry ${wrongIds.length} incorrect</button>` : ''}
          ${needs.length ? `<button class="btn" id="weak">Practise weak areas</button>` : ''}
          <button class="btn ghost" id="csv">⬇ Report (CSV)</button><button class="btn ghost" id="print">🖨 Print / PDF</button>
        </div></div>
    </section>

    ${topicRows ? `<section class="card pad" style="margin-top:14px"><span class="eyebrow">By topic</span><h2 style="font-size:1.25rem;margin-top:4px">Topic breakdown</h2>
      <div class="sw-list">${topicRows.map(x => { const pp = pct(x.c, x.n), r = rate(pp); return `<div class="sw"><div class="name"><small>${x.t.code}</small>${x.t.title}</div><span class="badge ${r}">${pp}% · ${x.c}/${x.n}</span><div class="bar"><i data-w="${pp}" style="background:${barCol(r)}"></i></div></div>`; }).join('')}</div></section>` : ''}

    ${skillRows.length ? `<section class="card pad" style="margin-top:14px"><span class="eyebrow">By AO${ao} skill</span><h2 style="font-size:1.25rem;margin-top:4px">${ao === 3 ? 'How you analyse and evaluate' : 'How you apply your knowledge'}</h2>
      <div class="sw-list">${skillRows.map(x => `<div class="sw"><div class="name"><small>${SKILLS[x.k].ico}</small>${SKILLS[x.k].n}</div><span class="badge ${x.r}">${x.p}% · ${x.c}/${x.n}</span><div class="bar"><i data-w="${x.p}" style="background:${barCol(x.r)}"></i></div></div>`).join('')}</div>
      ${skillRows.filter(x => x.r !== 's').map(x => `<div class="task" style="margin-top:12px"><span aria-hidden="true">${SKILLS[x.k].ico}</span><span><b>${SKILLS[x.k].n}:</b> ${SKILLS[x.k].tip} <button class="btn sm no-print" data-skill="${x.k}" style="margin-left:6px">Practise this skill →</button></span></div>`).join('')}</section>` : ''}

    <div class="grid-2" style="margin-top:14px">
      <section class="card pad"><span class="eyebrow" style="color:var(--good)">Strengths</span><h2 style="font-size:1.25rem;margin-top:4px">${ao === 3 ? 'Where your judgement is secure' : ao === 2 ? 'What you apply securely' : 'What you know securely'}</h2>
        ${strengths.length ? `<div class="sw-list">${strengths.map(r => swRow(r, barCol)).join('')}</div>` : `<p class="muted" style="margin-top:12px">No sub-topics reached ${STRONG}% this time. Use the revision plan, then retry.</p>`}</section>
      <section class="card pad"><span class="eyebrow" style="color:var(--bad)">Weaknesses &amp; developing areas</span><h2 style="font-size:1.25rem;margin-top:4px">Where marks are being lost</h2>
        ${needs.length ? `<div class="sw-list">${needs.map(r => swRow(r, barCol)).join('')}</div>` : `<p class="muted" style="margin-top:12px">Nothing flagged: every sub-topic tested was a strength. 🎉</p>`}</section>
    </div>
    <p class="legend"><span><span class="badge s">Strength</span> ≥ ${STRONG}%</span><span><span class="badge d">Developing</span> ${DEVELOPING}–${STRONG - 1}%</span><span><span class="badge w">Weakness</span> &lt; ${DEVELOPING}%</span><span>Sub-topics with only one question are less reliable evidence. Use “Practise this sub-topic” to confirm.</span></p>

    ${needs.length ? `<section style="margin-top:26px"><span class="eyebrow">Personalised for ${esc(state.profile.first)}</span><h2 style="font-size:1.35rem;margin-top:4px">Your targeted revision plan</h2>
      <p class="muted" style="margin-top:4px">Prioritised from weakest first. For each sub-topic, revise the key AO1 points, do the active task, then practise again.${ao > 1 ? ` AO${ao} questions need secure knowledge first, so check these points before you retry.` : ''}</p>
      <div class="plan">${needs.map((r, i) => { const S = SUBTOPICS[r.s] || { t: r.s, k: [], task: '' }; return `
        <article class="card plan-item ${r.r === 'd' ? 'dev' : ''}">
          <div class="row"><span class="chip">${i + 1}</span><h3 style="margin:0">${r.s} ${S.t}</h3><span class="spacer"></span><span class="badge ${r.r}">${RATE_LABEL[r.r]} · ${r.c}/${r.n}</span></div>
          <ul>${S.k.map(k => `<li>${k}</li>`).join('')}</ul>
          ${S.task ? `<div class="task"><span aria-hidden="true">✍️</span><span><b>Active revision:</b> ${S.task}</span></div>` : ''}
          <div class="row no-print" style="margin-top:12px"><button class="btn sm" data-sub="${r.s}">Practise this sub-topic →</button><span class="muted" style="font-size:.8rem">Spec ref ${r.s} · ${AO_BANK(ao).filter(q => q.s === r.s).length} AO${ao} questions in bank</span></div>
        </article>`; }).join('')}</div></section>` : ''}

    <section style="margin-top:26px"><span class="eyebrow">Check your answers</span><h2 style="font-size:1.35rem;margin-top:4px">Question review</h2>
      <div class="review">${a.items.map((it, i) => { const q = BY_ID[it.qid]; if (!q) return ''; return `
        <details class="rv"${!it.c && i < 3 ? '' : ''}><summary><span class="dot ${it.c ? 'ok' : 'no'}">${it.c ? '✓' : '✕'}</span><span>${i + 1}. ${strip(q.q).slice(0, 140)}${strip(q.q).length > 140 ? '…' : ''}</span><span class="chip">${q.s}</span></summary>
          <div class="body"><p>${q.q}</p>${q.fig ? `<div class="figure">${renderFigure(q.fig)}</div>` : ''}${q.t ? renderTable(q.t) : ''}
            ${it.chosen === null ? '<p class="ans-no">Not answered</p>' : `<p class="${it.c ? 'ans-ok' : 'ans-no'}"><b>Your answer:</b> ${q.o[it.chosen]}</p>`}
            ${!it.c ? `<p class="ans-ok"><b>Correct answer:</b> ${q.o[0]}</p>` : ''}<p><b>Explanation:</b> ${q.e}</p></div></details>`; }).join('')}</div>
    </section>
    <div class="row no-print" style="margin-top:28px;justify-content:center"><button class="btn primary" id="home2">Back to dashboard</button></div>
  </div>`;
  requestAnimationFrame(() => setTimeout(() => $$('.bar > i').forEach(b => b.style.width = b.dataset.w + '%'), 80));
  if (p >= 80 && window.confetti) { bg.burst(); setTimeout(() => window.confetti({ particleCount: 140, spread: 80, origin: { y: .3 }, colors: ['#22d3ee', '#818cf8', '#c084fc', '#34d399'] }), 300); }
  $('#home').addEventListener('click', () => go('home'));
  $('#home2').addEventListener('click', () => go('home'));
  $('#retry') && $('#retry').addEventListener('click', () => startQuiz({ kind: 'retry', ids: wrongIds, mode: 'practice' }));
  $('#weak') && $('#weak').addEventListener('click', () => {
    const ids = AO_BANK(ao).filter(q => needs.some(r => r.s === q.s)).map(q => q.id);
    startQuiz({ kind: 'retry', ids: pickSmart(ids.map(id => BY_ID[id]), 12).map(q => q.id), mode: 'practice' });
    state.quiz.title = 'Weak areas from your last quiz';
    render();
  });
  $$('[data-sub]').forEach(b => b.addEventListener('click', () => startQuiz({ kind: 'sub', sub: b.dataset.sub, n: 10, mode: 'practice' })));
  $$('[data-skill]').forEach(b => b.addEventListener('click', () => startQuiz({ kind: 'skill', skill: b.dataset.skill, n: 10, mode: 'practice' })));
  $('#csv').addEventListener('click', () => downloadCSV([a], `streak-AO${ao}-${state.profile.first}-${today()}.csv`));
  $('#print').addEventListener('click', () => { $$('details.rv').forEach(d => d.open = true); print(); });
}
function swRow(r, barCol) {
  return `<div class="sw"><div class="name"><small>${r.s}</small>${esc(subTitle(r.s))}</div><span class="badge ${r.r}">${r.p}% · ${r.c}/${r.n}</span><div class="bar"><i data-w="${r.p}" style="background:${barCol(r.r)}"></i></div></div>`;
}

// ---------- Progress
function radarSVG() {
  const S = 460, cx = S / 2, cy = S / 2 + 6, R = 150, n = TOPICS.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  let g = '';
  [0.25, 0.5, 0.75, 1].forEach(f => g += `<polygon points="${TOPICS.map((_, i) => pt(i, f).join(',')).join(' ')}" fill="none" stroke="rgba(148,163,184,.18)"/>`);
  TOPICS.forEach((t, i) => {
    const [x, y] = pt(i, 1); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,.15)"/>`;
    const [lx, ly] = pt(i, 1.2); g += `<text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle"><tspan x="${lx}" font-weight="700" fill="hsl(${t.hue} 90% 72%)">${t.code}</tspan><tspan x="${lx}" dy="14">${t.short}</tspan></text>`;
  });
  const vals = TOPICS.map(t => { const m = topicMastery(t.id); return m ? m.p / 100 : 0; });
  g += `<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".55"/><stop offset="1" stop-color="#c084fc" stop-opacity=".45"/></linearGradient></defs>`;
  g += `<polygon points="${vals.map((v, i) => pt(i, Math.max(v, 0.02)).join(',')).join(' ')}" fill="url(#rg)" stroke="#67e8f9" stroke-width="2"/>`;
  vals.forEach((v, i) => { const [x, y] = pt(i, Math.max(v, 0.02)); g += `<circle cx="${x}" cy="${y}" r="4" fill="#e0f2fe"/>`; });
  return `<svg class="radar" viewBox="0 0 ${S} ${S + 10}" role="img" aria-label="Radar chart of mastery by topic">${g}</svg>`;
}
function viewProgress() {
  setBg('home');
  const d = state.data, p = state.profile;
  if (!LIVE_AO.includes(state.ao)) state.ao = 1;
  const attempts = [...ATTEMPTS()].reverse(), ao = state.ao;
  app().innerHTML = `<div class="shell view">
    <header class="topbar">${BRAND}<button class="btn sm ghost" id="home">← Dashboard</button></header>
    <section class="greet">${avatar(p, 'lg')}<div><span class="eyebrow">${p.group ? esc(p.group) + ' · ' : ''}AO${ao} progress</span><h1>${esc(p.first)} ${esc(p.last)}</h1></div></section>
    <div class="seg ao-tabs" role="group" aria-label="Assessment objective">${LIVE_AO.map(n => `<button data-pao="${n}" aria-pressed="${ao === n}">AO${n} · ${AO_INFO[n].short}</button>`).join('')}</div>
    <div class="grid-2" style="margin-top:22px">
      <section class="card pad"><span class="eyebrow">Mastery by topic</span><h2 style="font-size:1.2rem;margin:4px 0 8px">Your AO${ao} profile</h2>${LOG().length ? radarSVG() : '<p class="muted">Complete a quiz to build your profile.</p>'}<p class="muted" style="font-size:.8rem;text-align:center">Based on your 40 most recent answers in each topic</p></section>
      <section class="card pad"><span class="eyebrow">Overview</span><h2 style="font-size:1.2rem;margin:4px 0 8px">Topic summary</h2>
        <div class="sw-list">${TOPICS.map(t => { const m = topicMastery(t.id), r = m ? rate(m.p) : 'n'; return `<div class="sw"><div class="name"><small>${t.code}</small>${t.short}</div><span class="badge ${r}">${m ? m.p + '%' : 'Not started'}</span><div class="bar"><i data-w="${m ? m.p : 0}" style="background:${r === 's' ? 'var(--good)' : r === 'd' ? 'var(--mid)' : 'var(--bad)'}"></i></div></div>`; }).join('')}</div></section>
    </div>
    <section class="card pad" style="margin-top:14px"><span class="eyebrow">Specification heat map</span><h2 style="font-size:1.2rem;margin-top:4px">Every sub-topic at a glance</h2>
      <p class="muted" style="font-size:.85rem;margin-top:4px">Each tile shows accuracy over your last 10 answers in that sub-topic. Tap a tile to practise it.</p>
      <div class="heat">${Object.entries(SUBTOPICS).map(([s, S]) => { const m = subMastery(s), r = m ? rate(m.p) : 'n';
        const bgc = { s: 'rgba(52,211,153,.16)', d: 'rgba(251,191,36,.16)', w: 'rgba(251,113,133,.16)', n: 'rgba(148,163,184,.06)' }[r];
        return `<button class="cell" data-sub="${s}" style="background:${bgc};text-align:left;cursor:pointer"><b>${s}</b><span>${S.t}</span><span class="badge ${r}" style="justify-self:start">${m ? m.p + '% · ' + m.n + ' ans' : 'Not assessed'}</span></button>`; }).join('')}</div></section>
    <section class="card pad" style="margin-top:14px"><div class="row"><div><span class="eyebrow">History</span><h2 style="font-size:1.2rem;margin-top:4px">Recent quizzes</h2></div><span class="spacer"></span>
      <div class="row" style="gap:8px"><button class="btn sm" id="csvAll">⬇ Save progress file / full report (CSV)</button><button class="btn sm ghost" id="importBtn">📂 Upload progress file</button><input type="file" id="importFile" accept=".csv,text/csv" hidden></div></div>
      <p class="muted" style="font-size:.8rem;margin-top:8px">Using more than one computer or tablet? Save your progress file at the end of each session and upload it on the next device. Results from both devices are combined, and nothing is counted twice.</p>
      ${attempts.length ? `<div class="table-scroll" style="margin-top:12px"><table class="hist"><thead><tr><th>Date</th><th>Quiz</th><th>Mode</th><th>Score</th><th>Time</th><th></th></tr></thead><tbody>
        ${attempts.slice(0, 30).map(a => `<tr><td>${fmtDate(a.ts)}</td><td>${esc(a.title)}</td><td>${a.mode === 'practice' ? 'Practice' : 'Test'}</td><td><span class="badge ${rate(pct(a.correct, a.n))}">${pct(a.correct, a.n)}%</span> <span class="muted">${a.correct}/${a.n}</span></td><td>${fmtTime(a.secs)}</td><td><button class="btn sm ghost" data-att="${a.id}">View</button></td></tr>`).join('')}
      </tbody></table></div>` : '<p class="muted" style="margin-top:10px">No quizzes yet.</p>'}
    </section>
    <div class="row" style="margin-top:22px;justify-content:center"><button class="btn ghost sm" id="reset">Reset my progress on this device</button></div>
  </div>`;
  requestAnimationFrame(() => setTimeout(() => $$('.bar > i').forEach(b => b.style.width = b.dataset.w + '%'), 80));
  $('#home').addEventListener('click', () => go('home'));
  $$('[data-sub]').forEach(b => b.addEventListener('click', () => startQuiz({ kind: 'sub', sub: b.dataset.sub, n: 10, mode: 'practice' })));
  $$('[data-att]').forEach(b => b.addEventListener('click', () => { state.result = d.attempts.find(a => a.id === b.dataset.att); go('results'); }));
  $$('[data-pao]').forEach(b => b.addEventListener('click', () => { state.ao = +b.dataset.pao; render(); }));
  $('#csvAll').addEventListener('click', saveProgress);
  bindImport(p.id);
  $('#reset').addEventListener('click', () => modal(`<span class="eyebrow">Reset progress</span><h2>Delete all of ${esc(p.first)}'s results?</h2><p class="muted">This permanently removes quiz history and mastery data from this device. It cannot be undone.</p>
    <div class="row" style="margin-top:22px"><button class="btn ghost" id="no">Cancel</button><span class="spacer"></span><button class="btn" id="yes" style="border-color:var(--bad);color:var(--bad)">Delete everything</button></div>`,
    (w, close) => { $('#no', w).addEventListener('click', close); $('#yes', w).addEventListener('click', () => { state.data = emptyData(); Data.save(p.id, state.data); close(); toast('Progress reset'); render(); }); }));
}

// ---------- CSV export (for teachers)
async function downloadCSV(attempts, name) {
  const p = state.profile, q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['Student', 'Group', 'Date', 'AO', 'Quiz', 'Mode', 'Spec ref', 'Sub-topic', 'Correct', 'Questions', 'Percent', 'Rating'].map(q).join(',')];
  attempts.forEach(a => {
    const date = new Date(a.ts).toISOString().replace('T', ' ').slice(0, 16);
    const A = 'AO' + aoOf(a);
    lines.push([p.first + ' ' + p.last, p.group, date, A, a.title, a.mode, 'ALL', 'Overall', a.correct, a.n, pct(a.correct, a.n), RATE_LABEL[rate(pct(a.correct, a.n))]].map(q).join(','));
    if (aoOf(a) > 1) AO_SKILLS(aoOf(a)).forEach(k => { const its = a.items.filter(i => (i.k || (BY_ID[i.qid] || {}).k) === k); if (its.length) { const c = its.reduce((s, i) => s + i.c, 0); lines.push([p.first + ' ' + p.last, p.group, date, A, a.title, a.mode, 'SKILL', SKILLS[k].n, c, its.length, pct(c, its.length), RATE_LABEL[rate(pct(c, its.length))]].map(q).join(',')); } });
    analyse(a).forEach(r => lines.push([p.first + ' ' + p.last, p.group, date, A, a.title, a.mode, r.s, subTitle(r.s), r.c, r.n, r.p, RATE_LABEL[r.r]].map(q).join(',')));
  });
  try { lines.push(...await syncRows(p, state.data)); } catch { toast('Progress data could not be added to the file'); }
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob), aEl = document.createElement('a');
  aEl.href = url; aEl.download = name.replace(/[^\w.-]+/g, '_'); document.body.appendChild(aEl); aEl.click(); aEl.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Report downloaded');
}
function saveProgress() {
  const p = state.profile;
  downloadCSV(state.data.attempts, `streak-${p.first}-${p.last}-progress-${today()}.csv`);
}

// ---------- Import a progress file (continue on another device)
function bindImport(targetId) {
  const btn = $('#importBtn'), input = $('#importFile');
  if (!btn || !input) return;
  btn.addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0]; input.value = '';
    if (!file) return;
    if (file.size > 20e6) { toast('That file is too large to be a Streak progress file'); return; }
    let imp;
    try { imp = await readSync(await file.text()); }
    catch (e) { modal(`<span class="eyebrow">Upload progress</span><h2>That file could not be imported</h2><p class="muted">${esc(e.message)}</p><div class="row" style="margin-top:22px"><span class="spacer"></span><button class="btn primary" id="ok">OK</button></div>`, (w, close) => $('#ok', w).addEventListener('click', close)); return; }
    const same = x => x.first.toLowerCase() === imp.profile.first.toLowerCase() && x.last.toLowerCase() === imp.profile.last.toLowerCase();
    if (targetId) {
      const cur = Profiles.all().find(x => x.id === targetId);
      if (cur && !same(cur)) {
        return modal(`<span class="eyebrow">Upload progress</span><h2>This file belongs to ${esc(imp.profile.first)} ${esc(imp.profile.last)}</h2><p class="muted">You are signed in as ${esc(cur.first)} ${esc(cur.last)}. Add ${esc(imp.profile.first)}'s results to this profile anyway?</p>
          <div class="row" style="margin-top:22px"><button class="btn ghost" id="no">Cancel</button><span class="spacer"></span><button class="btn primary" id="yes">Add the results</button></div>`,
          (w, close) => { $('#no', w).addEventListener('click', close); $('#yes', w).addEventListener('click', () => { close(); applyImport(targetId, imp); }); });
      }
      return applyImport(targetId, imp);
    }
    const list = Profiles.all();
    let p = list.find(same);
    if (!p) { p = { id: uid(), ...imp.profile }; list.push(p); Profiles.save(list); }
    else if (!p.group && imp.profile.group) { p.group = imp.profile.group; Profiles.save(list); }
    applyImport(p.id, imp);
  });
}
function applyImport(pid, imp) {
  const { merged, addedAttempts, addedAnswers } = mergeData(Data.load(pid), imp.data);
  Data.save(pid, merged);
  const when = imp.exported ? ` saved ${fmtDate(imp.exported)}` : '';
  if (state.profile && state.profile.id === pid) { state.data = merged; render(); }
  else signIn(pid);
  toast(addedAttempts || addedAnswers ? `Progress file${when} imported: ${addedAttempts} quiz${addedAttempts === 1 ? '' : 'zes'} added` : 'Already up to date: everything in that file is already on this device');
}

// ---------------------------------------------------------------- Keyboard
document.addEventListener('keydown', e => {
  if (state.view !== 'quiz' || document.querySelector('.modal-wrap') || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toUpperCase();
  const idx = LETTERS.indexOf(k) >= 0 ? LETTERS.indexOf(k) : ['1', '2', '3', '4'].indexOf(k);
  if (idx >= 0) { e.preventDefault(); choose(idx); }
  else if (e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement)) { const n = $('#next'); if (n && !n.disabled) { e.preventDefault(); n.click(); } }
});

// ---------------------------------------------------------------- Boot
(function boot() {
  const p = Profiles.current();
  if (p) { state.profile = p; state.data = Data.load(p.id); state.view = 'home'; }
  render();
  import('./background.js').then(m => { bg = m.initBackground($('#bg')); bg.setMode(({ welcome: 'hero', quiz: 'focus', results: 'result' })[state.view] || 'home'); }).catch(() => {});
})();

// Exposed for automated checks
window.__streak = { BANK, TOPICS, SUBTOPICS, SKILLS };
