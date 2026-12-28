/* Portfolio — static, dependency-free. All state is local. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fmt = (v, d = 3) => Number(v).toFixed(d);
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k, f) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ───────── data ───────── */
const PROJECTS = [
  { id:'trip', title:'AI Trip Planner — first working prototype', kind:'product', kinds:['product','team'],
    role:'Sole author of the prototype stage', weight:10, date:'2026-05', c1:'--teal', c2:'--lime',
    blurb:'I turned a verbal product concept into the first working service: chat with an AI assistant, places on a map, walkable routes between them.',
    tags:['FastAPI','React','Vite','YandexGPT','2GIS MapGL','Directions API','Geocoding'],
    what:['FastAPI backend: registration and login, personal cabinet, trip plans, places and search endpoints.',
          'React + Vite frontend: login, dashboard and the planning page.',
          'AI chat assistant on YandexGPT with dialogue history and automatic extraction of places from model replies, rendered on the map.',
          '2GIS MapGL integration with markers and walking routes through the Directions API.',
          'Greedy ordering of stops to shorten the walking sequence.',
          'Place search over a local catalogue plus address geocoding.'],
    decision:'The first integration targeted Yandex Maps and did not work reliably in our setup. I evaluated the alternative, moved the map layer to 2GIS MapGL + Directions API, reworked geocoding and fixed route building. That unblocked the prototype, and 2GIS remained the map provider in the later team version.',
    limits:['Prototype, not production: users, plans and places live in server memory and are lost on restart.',
            'Stop ordering is a greedy heuristic over straight-line distances.',
            'No automated tests, no persistent storage, no migrations at this stage.'],
    provenance:'Team project at Ural Federal University. This repository is a fork of the team repository and preserves the prototype stage; those commits are mine and are also present upstream. The team later rebuilt the product on a different stack (Next.js 14 + TypeScript, PostgreSQL, Redis, async SQLAlchemy, Alembic, JWT with refresh, background generation jobs). The fork is intentionally not synced so the prototype stays inspectable.',
    kv:[['Stage','Prototype · Apr–May 2026'],['Team','Cross-functional, UrFU'],['My scope','Backend, frontend, AI, map, routing'],['Data','Local catalogue, no personal data']],
    links:[['Prototype repository','https://github.com/Ad1ferous/ai-trip-planner-prototype'],['Current team version','https://github.com/AlexTilta/DAHL']] },

  { id:'ts', title:'Dissolved oxygen — 24-hour forecasting', kind:'data', kinds:['data'],
    role:'Full analysis, model comparison, pipeline decision', weight:9, date:'2026-07', c1:'--cyan', c2:'--teal',
    blurb:'Eleven forecasting models and three anomaly-detection methods compared on identical rolling-origin windows; a deliberate choice of the shipped pipeline.',
    tags:['Time series','AutoARIMA','RandomForest','XGBoost','LightGBM','LSTM','GRU','CNN1D','Isolation Forest'],
    what:['Public Brisbane water-quality dataset; 30-minute samples resampled to hourly means; last 2 000 observations (~83 days).',
          'EDA: daily seasonality and stationarity confirmed.',
          'Five statistical, three machine-learning and three deep-learning models, all scored on the same windows (n_windows=3, step_size=24).',
          'Anomaly screening with Isolation Forest, STL + IQR and DBSCAN.',
          'Metrics: MAE, RMSE, MAPE, sMAPE; documented model comparison and pipeline rationale.'],
    decision:'RandomForest scored best (RMSE 0.381) but the pipeline uses AutoARIMA (0.471): stable, interpretable, and no recursive lag forecasting to accumulate error over 24 steps. Held-out RMSE 0.4709, MAE 0.3340, MAPE ≈ 4.8%; inference under one second on CPU.',
    limits:['Single series, single location, ~83 days of hourly data, no external regressors.',
            'ML models rely on recursive forecasting at this horizon.',
            'Academic prototype, not a production service.'],
    provenance:'Individual coursework. Full code, EDA and comparison in the repository notebook.',
    kv:[['Horizon','24 steps (24 h)'],['Validation','Rolling origin, 3 windows'],['Models','11 + 3 anomaly methods'],['Chosen','AutoARIMA']],
    links:[['Repository','https://github.com/Ad1ferous/time-series-analysis']] },

  { id:'fraud', title:'Fraud detection with XAI and an LLM explanation layer', kind:'team', kinds:['team','data'],
    role:'Initiator · first pass across all four roles', weight:8, date:'2026-11', c1:'--amber', c2:'--magenta',
    blurb:'I started the project and completed the first pass through the staged assignments in every role, then handed the work on to teammates who carried it further.',
    tags:['ML service','FastAPI','TreeSHAP','LLM layer','Pydantic','Tests','CI','Observability'],
    what:['Initiated the project and completed the initial pass through the staged assignments across all four roles: architecture and API contracts; data and model training; model testing with XAI and LLM integration; monitoring, validation and documentation.',
          'Teammates joined later and continued the project; the maintained continuation lives in a teammate repository.',
          'The service scores a transaction, explains the risk factors and recommends manual review rather than blocking automatically.'],
    decision:'Explainability was treated as a product requirement, not a nice-to-have: an operator needs a reason before acting. The maintained continuation reports ExtraTrees v4 as the selected model — validation PR-AUC 0.343 and ROC-AUC 0.803 on 5 000 / 1 000 / 1 000 synthetic train / validation / test splits.',
    limits:['Educational demonstration on synthetic data; the score is not a calibrated banking fraud probability.',
            'Not connected to real payment operations; no automatic blocking.',
            'MLflow tracking, Great Expectations, external alerting and industrial deployment are not claimed as completed.'],
    provenance:'Team ML/MLOps coursework. My archived repository is the original stage; the current version is owned and maintained by a teammate. Metrics quoted above belong to that maintained version.',
    kv:[['My stage','Initiation + first full pass'],['Team','Four roles'],['Data','Synthetic'],['Status','Archived original · maintained fork']],
    links:[['My original version (archived)','https://github.com/Ad1ferous/Fraud_Detection_with-XAI_and_LLM'],['Maintained continuation','https://github.com/SamDerden/Fraud_Detection_with-XAI_and_LLM']] },

  { id:'speech', title:'Speech sentiment service for Telegram', kind:'team', kinds:['team','data','product'],
    role:'ASR model selection · server-side recognition · EDA · end-to-end testing', weight:8, date:'2026-12', c1:'--magenta', c2:'--violet',
    blurb:'A working Telegram bot that classifies Russian voice and text messages, with a separate out-of-domain status instead of a forced label.',
    tags:['ASR','NLP','Sentiment','Telegram bot','OOD detection','EDA','E2E testing'],
    what:['Selected the speech-recognition model and implemented server-side speech recognition.',
          'Participated in dataset selection and performed exploratory data analysis.',
          'Tested the final product end to end, including the bot limits and the transcript returned to the user.'],
    decision:'Three classes — neutral, positive, negative — plus a separate out-of-domain status, so unrelated messages are not forced into a sentiment class. The server strips links, e-mail addresses and HTML before classification.',
    limits:['Classifier input is capped at 128 tokens; text beyond that does not influence the decision.',
            'Requests up to 10 000 characters; audio up to 10 minutes and 20 MiB; response wait up to 5 minutes.',
            'Academic service, not a commercial product.'],
    provenance:'NLP coursework, team of five. The repository is owned and maintained by a teammate; I am a listed team member, not the maintainer. No code or data is republished here.',
    kv:[['Classes','Neutral / positive / negative + OOD'],['Team','5 contributors'],['My scope','ASR, server recognition, EDA, testing'],['Repository','Owned by teammate']],
    links:[['Team repository','https://github.com/SamDerden/SpeechSense']] },

  { id:'vector', title:'Regional career-guidance platform for school students', kind:'team', kinds:['team','product'],
    role:'UX research · systems analysis', weight:9, date:'2026-12', c1:'--violet', c2:'--cyan',
    blurb:'A cross-functional product: from interests to professional hypotheses, then to testable actions and an individual educational route.',
    tags:['UX research','Systems analysis','Next.js','PostgreSQL','Background worker','OOD service','CI','Docker'],
    what:['UX research and systems analysis in a cross-functional university product team.',
          'Worked on the flow from interests to hypotheses, verified actions and a personal educational route, including the report a student receives.'],
    decision:'The platform separates generation from the request cycle: a worker handles generation jobs, and an out-of-domain service decides how to treat inputs outside the supported scope. Contract, build, regression, browser and portability checks run in CI.',
    limits:['A regional pilot for one oblast, with a versioned catalogue and semantic index rather than open-web coverage.',
            'Age policy and guardrails are part of the product and must not be bypassed.'],
    provenance:'Cross-functional UrFU team of seven. The repository is owned by a teammate; my contribution is research and analysis, not the whole codebase.',
    kv:[['Role','UX Researcher / systems analyst'],['Team','7 contributors'],['Stack','Next.js · PostgreSQL · worker · OOD'],['Updated','December 2026']],
    links:[['Team repository','https://github.com/SamDerden/vector_prof']] },

  { id:'retrain', title:'Automated retraining, AutoML and A/B testing', kind:'learning', kinds:['learning','data'],
    role:'Coursework · under review', weight:5, date:'2026-12', c1:'--lime', c2:'--teal',
    blurb:'Coursework on the retraining loop: automated model refresh, AutoML search and A/B comparison of candidates.',
    tags:['AutoML','Retraining','A/B testing','MLOps'],
    what:['Automated retraining pipeline, AutoML candidate search and A/B comparison of model versions.'],
    decision:'Submitted coursework; the repository is deliberately left untouched until the review is finished.',
    limits:['Coursework scope, not a production MLOps platform.'],
    provenance:'Individual coursework. Currently under review by the instructor — description and repository will be updated after the review.',
    kv:[['Status','Under review'],['Type','Coursework'],['Scope','Retraining · AutoML · A/B']],
    links:[['Repository','https://github.com/Ad1ferous/ml_retrain_hw']] },

  { id:'monitor', title:'Model monitoring and risk management', kind:'learning', kinds:['learning','data'],
    role:'Coursework · under review', weight:5, date:'2026-12', c1:'--info', c2:'--lime',
    blurb:'Coursework on watching a model in service: drift detection, risk signals and alerting.',
    tags:['Monitoring','Drift','Risk management','Alerting'],
    what:['Monitoring of a deployed model: drift detection, risk signals and alerting rules.'],
    decision:'Submitted coursework; left untouched until the review is finished.',
    limits:['Coursework scope, not an industrial observability stack.'],
    provenance:'Individual coursework, currently under review.',
    kv:[['Status','Under review'],['Type','Coursework'],['Scope','Drift · risk · alerts']],
    links:[['Repository','https://github.com/Ad1ferous/-ml-monitoring-hw']] },

  { id:'oop', title:'Fitness tracker module — OOP practice', kind:'learning', kinds:['learning'],
    role:'Guided coursework', weight:3, date:'2022-08', c1:'--cool', c2:'--teal',
    blurb:'Yandex Practicum coursework: classes for workout data, input validation and result reporting, covered by unit tests.',
    tags:['Python','OOP','pytest','Validation'],
    what:['A Python module built around object-oriented design: workout classes, validation and result reporting, with unit tests.'],
    decision:'Kept as a record of fundamentals, clearly labelled as guided coursework rather than original product work.',
    limits:['Guided coursework, not an original product.'],
    provenance:'Yandex Practicum, 2022.',
    kv:[['Provider','Yandex Practicum'],['Year','2022'],['Type','Guided coursework']],
    links:[['Repository','https://github.com/Ad1ferous/python-oop-fitness-tracker']] },

  { id:'django', title:'Django blog — learning project', kind:'learning', kinds:['learning'],
    role:'Guided coursework', weight:3, date:'2022-08', c1:'--cool', c2:'--cyan',
    blurb:'Yandex Practicum coursework: posts and groups, author pages, comments, admin panel, templates and static files.',
    tags:['Python','Django','SQLite','Templates'],
    what:['A Django blog application: posts and groups, author pages, comments, admin panel, templates and static files.'],
    decision:'Kept as a record of Django fundamentals; licence preserved as provided with the coursework template.',
    limits:['Guided coursework, not an original product.'],
    provenance:'Yandex Practicum, 2022. BSD 3-Clause licence as supplied with the template.',
    kv:[['Provider','Yandex Practicum'],['Year','2022'],['Licence','BSD 3-Clause']],
    links:[['Repository','https://github.com/Ad1ferous/django-blog']] }
];

const CAPS = [
  ['Requirements engineering','--teal',['Elicitation with business owners and subject-matter experts','Business concepts, URS / FS, functional specifications','User stories, use cases, acceptance criteria','Backlog prioritisation and UAT coordination','Traceability from need to verification']],
  ['Process analysis','--cyan',['AS-IS and TO-BE modelling in BPMN 2.0','Process architecture and hand-off design','KPI trees and Balanced Scorecard','Root-cause analysis: 5 Why, A3, Ishikawa','Effect quantified in money before build']],
  ['GxP / computerized system validation','--lime',['URS / FS and IQ / OQ / PQ for laboratory and process-control systems','Data integrity (ALCOA+), audit trail and e-signature checks','EU GMP Annex 11 / 21 CFR Part 11 alignment','Periodic review and change control','GAMP 5 risk assessment (participation)','LIMS and PEMS superuser; MES (PAS-X), Veeva Vault, TIMS, SAP']],
  ['Data & measurement','--amber',['SQL, ClickHouse, Vertica','Power BI, Tableau, Superset, Grafana, Excel','A/B testing and experiment readouts','Metric definition, data quality and dashboards','Time-series analysis and forecasting']],
  ['Applied AI','--magenta',['Corporate AI assistants and locally deployed LLMs','Prompt libraries and adoption training','Retrieval-augmented generation and vector search','Low-code automation of routine operations','MSc Applied AI in progress']],
  ['Delivery & collaboration','--violet',['Working with architects, developers, testers and product owners','Feature ownership through implementation','English fluent — qualified translator','Remote-first, MSK / CET overlap','Documentation that survives hand-over']]
];

const MODELS = [
  { name:'RandomForest', rmse:.3813, mae:.2968, mape:4.21, smape:4.17, c:'--teal', p:'diag' },
  { name:'XGBoost',      rmse:.4147, mae:.3116, mape:4.49, smape:4.42, c:'--cyan', p:'dots' },
  { name:'CNN1D',        rmse:.4310, mae:.3427, mape:4.88, smape:4.83, c:'--lime', p:'cross' },
  { name:'LightGBM',     rmse:.4396, mae:.3153, mape:4.58, smape:4.45, c:'--amber', p:'vert' },
  { name:'AutoARIMA',    rmse:.4709, mae:.3340, mape:4.85, smape:4.69, c:'--magenta', p:'horz', pick:true },
  { name:'SeasonalNaive',rmse:.4751, mae:.3375, mape:4.91, smape:4.75, c:'--violet', p:'wave' }
];

/* ───────── nav, progress, reveals ───────── */
const nav = $('#nav'), links = $$('#navLinks a'), burger = $('#burger'), navLinks = $('#navLinks');
const setNavH = () => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px');
setNavH(); addEventListener('resize', setNavH);

burger.addEventListener('click', () => {
  const open = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!open));
  navLinks.classList.toggle('is-open', !open);
});
links.forEach(a => a.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', 'false'); navLinks.classList.remove('is-open');
}));
addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
    burger.setAttribute('aria-expanded', 'false'); navLinks.classList.remove('is-open'); burger.focus();
  }
});

const secs = $$('section[data-sec]');
const progress = $('#progress');
let scrollTick = false;
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  nav.classList.toggle('is-stuck', h.scrollTop > 12);
  const line = h.scrollTop + nav.offsetHeight + 90;
  let cur = secs[0]?.dataset.sec;
  for (const s of secs) if (s.offsetTop <= line) cur = s.dataset.sec;
  links.forEach(a => a.classList.toggle('is-active', a.dataset.nav === cur));
  scrollTick = false;
}
addEventListener('scroll', () => { if (!scrollTick) { scrollTick = true; requestAnimationFrame(onScroll); } }, { passive:true });
onScroll();

const revealer = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); revealer.unobserve(e.target); }
}), { rootMargin:'0px 0px -8% 0px', threshold:.08 });
$$('.reveal').forEach(el => revealer.observe(el));

$('#year').textContent = new Date().getFullYear();
const mq = $('#marquee');
const words = ['Requirements','BPMN 2.0','URS / FS','IQ · OQ · PQ','ALCOA+','Annex 11','21 CFR Part 11','Change control','LIMS','PEMS','PAS-X','SQL','ClickHouse','Power BI','A/B testing','BPMN','RAG','Local LLM','Prompt libraries','KPI effect'];
const strip = words.map(w => `<b>◆</b> ${w}`).join(' ');
mq.innerHTML = `<span>${strip}</span><span>${strip}</span>`;

/* ───────── toast ───────── */
const toastEl = $('#toast'); let toastT;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('is-on');
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}

/* ───────── capabilities ───────── */
$('#caps').innerHTML = CAPS.map(([title, c, items], i) => `
  <article class="cap reveal" style="--c1:var(${c});--d:${i * 60}ms">
    <span class="cap__no">${String(i + 1).padStart(2, '0')}</span>
    <h3>${title}</h3>
    <ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>
  </article>`).join('');
$$('#caps .reveal').forEach(el => revealer.observe(el));

/* ───────── work: filter / search / sort / drawer ───────── */
const cardsEl = $('#cards'), emptyEl = $('#empty'), qEl = $('#q'), sortEl = $('#sort');
const view = Object.assign({ filter:'all', q:'', sort:'impact' }, store.get('pf.view', {}));
qEl.value = view.q; sortEl.value = view.sort;

function counts() {
  const n = k => PROJECTS.filter(p => k === 'all' || p.kinds.includes(k)).length;
  $('#nAll').textContent = n('all'); $('#nProduct').textContent = n('product');
  $('#nData').textContent = n('data'); $('#nTeam').textContent = n('team'); $('#nLearning').textContent = n('learning');
}
function visible() {
  const q = view.q.trim().toLowerCase();
  let out = PROJECTS.filter(p => view.filter === 'all' || p.kinds.includes(view.filter));
  if (q) out = out.filter(p => (p.title + ' ' + p.role + ' ' + p.blurb + ' ' + p.tags.join(' ') + ' ' + p.what.join(' ')).toLowerCase().includes(q));
  const by = { impact:(a, b) => b.weight - a.weight || b.date.localeCompare(a.date),
               recent:(a, b) => b.date.localeCompare(a.date) || b.weight - a.weight,
               az:(a, b) => a.title.localeCompare(b.title) };
  return out.sort(by[view.sort] || by.impact);
}
function renderCards() {
  const list = visible();
  cardsEl.innerHTML = list.map(p => `
    <button class="card" style="--c1:var(${p.c1});--c2:var(${p.c2})" data-id="${p.id}" aria-haspopup="dialog">
      <div class="card__top"><h3>${p.title}</h3></div>
      <span class="card__role">${p.role}</span>
      <p>${p.blurb}</p>
      <div class="tags">${p.tags.slice(0, 5).map(t => `<span>${t}</span>`).join('')}</div>
      <div class="card__foot"><span class="mono">${p.date}</span><span class="card__more">Details →</span></div>
    </button>`).join('');
  emptyEl.hidden = list.length > 0;
  $$('#filters .pill').forEach(b => b.classList.toggle('is-on', b.dataset.filter === view.filter));
  store.set('pf.view', view);
}
counts(); renderCards();

$('#filters').addEventListener('click', e => {
  const b = e.target.closest('.pill'); if (!b) return;
  view.filter = b.dataset.filter; renderCards();
});
let qT; qEl.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => { view.q = qEl.value; renderCards(); }, 130); });
sortEl.addEventListener('change', () => { view.sort = sortEl.value; renderCards(); });
$('#clearFilters').addEventListener('click', () => { view.filter = 'all'; view.q = ''; qEl.value = ''; renderCards(); });
$('#saveView').addEventListener('click', () => { store.set('pf.saved', { ...view }); toast('View saved in this browser'); });
const saved = store.get('pf.saved', null);
if (saved) { Object.assign(view, saved); qEl.value = view.q; sortEl.value = view.sort; renderCards(); }

const drawer = $('#drawer'), panel = $('.drawer__panel', drawer), dBody = $('#dBody');
let lastFocus = null;
function openDrawer(id) {
  const p = PROJECTS.find(x => x.id === id); if (!p) return;
  lastFocus = document.activeElement;
  $('#dKind').textContent = p.role;
  $('#dTitle').textContent = p.title;
  dBody.innerHTML = `
    <div class="dsec"><h4>What it is</h4><p>${p.blurb}</p></div>
    <div class="dkv">${p.kv.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
    <div class="dsec"><h4>What I did</h4><ul>${p.what.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="dsec"><h4>Key decision</h4><p>${p.decision}</p></div>
    <div class="dsec"><h4>Limitations — stated plainly</h4><ul>${p.limits.map(x => `<li>${x}</li>`).join('')}</ul></div>
    <div class="dsec"><h4>Provenance &amp; attribution</h4><p>${p.provenance}</p></div>
    <div class="dsec"><h4>Stack</h4><div class="tags">${p.tags.map(t => `<span>${t}</span>`).join('')}</div></div>
    <div class="dsec"><h4>Links</h4><div class="dlinks">${p.links.map(([label, url]) =>
      `<a class="btn btn--ghost btn--sm" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}</div></div>`;
  drawer.hidden = false;
  document.body.style.overflow = 'hidden';
  panel.focus();
}
function closeDrawer() {
  drawer.hidden = true; document.body.style.overflow = '';
  if (lastFocus && lastFocus.isConnected) lastFocus.focus();
}
cardsEl.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openDrawer(c.dataset.id); });
drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(); });
addEventListener('keydown', e => {
  if (drawer.hidden) return;
  if (e.key === 'Escape') { closeDrawer(); return; }
  if (e.key !== 'Tab') return;
  const f = $$('a[href],button,input,select,[tabindex]:not([tabindex="-1"])', panel).filter(el => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

$('#copyLink').addEventListener('click', async () => {
  const url = 'https://www.linkedin.com/in/dmitrii-kadakin';
  try { await navigator.clipboard.writeText(url); toast('LinkedIn link copied'); }
  catch {
    const t = document.createElement('textarea'); t.value = url; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); toast('LinkedIn link copied'); } catch { toast('Copy failed — use the LinkedIn button'); }
    t.remove();
  }
});

/* ───────── results bar chart (SVG, patterns + direct labels) ───────── */
const barEl = $('#barChart');
let metric = 'rmse';
const PAT = {
  diag:'<path d="M0 8 L8 0" stroke="COL" stroke-width="2"/>',
  dots:'<circle cx="4" cy="4" r="1.6" fill="COL"/>',
  cross:'<path d="M0 4 H8 M4 0 V8" stroke="COL" stroke-width="1.4"/>',
  vert:'<path d="M4 0 V8" stroke="COL" stroke-width="2.2"/>',
  horz:'<path d="M0 4 H8" stroke="COL" stroke-width="2.2"/>',
  wave:'<path d="M0 6 Q2 2 4 6 T8 6" fill="none" stroke="COL" stroke-width="1.6"/>'
};
function drawBars() {
  const W = 640, rowH = 46, padT = 16, padB = 30, padL = 132, padR = 66;
  const H = padT + MODELS.length * rowH + padB;
  const max = Math.max(...MODELS.map(m => m[metric])) * 1.14;
  const iw = W - padL - padR;
  const defs = MODELS.map((m, i) => `<pattern id="p${i}" width="8" height="8" patternUnits="userSpaceOnUse">${PAT[m.p].replace(/COL/g, css(m.c))}</pattern>`).join('');
  const rows = MODELS.map((m, i) => {
    const y = padT + i * rowH, w = Math.max(3, (m[metric] / max) * iw), bh = 24;
    return `<g>
      <text x="${padL - 12}" y="${y + bh / 2 + 4}" text-anchor="end" font-size="12" fill="${css('--text')}">${m.name}${m.pick ? ' ★' : ''}</text>
      <rect x="${padL}" y="${y}" width="${iw}" height="${bh}" rx="6" fill="${css('--ink2')}" stroke="${css('--line')}"/>
      <rect x="${padL}" y="${y}" width="${w}" height="${bh}" rx="6" fill="${css(m.c)}" opacity=".28"/>
      <rect x="${padL}" y="${y}" width="${w}" height="${bh}" rx="6" fill="url(#p${i})" opacity=".95"/>
      <rect x="${padL}" y="${y}" width="${w}" height="${bh}" rx="6" fill="none" stroke="${css(m.c)}" stroke-width="1.4"/>
      <text x="${padL + w + 10}" y="${y + bh / 2 + 4}" font-size="12" fill="${css(m.c)}">${m[metric].toFixed(metric === 'rmse' || metric === 'mae' ? 4 : 2)}</text>
    </g>`;
  }).join('');
  const ticks = [0, .25, .5, .75, 1].map(t => {
    const x = padL + t * iw;
    return `<line x1="${x}" y1="${padT - 6}" x2="${x}" y2="${H - padB + 4}" stroke="${css('--line')}" stroke-dasharray="3 5"/>
            <text x="${x}" y="${H - padB + 20}" font-size="10" text-anchor="middle">${(max * t).toFixed(2)}</text>`;
  }).join('');
  barEl.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Model comparison by ${metric.toUpperCase()}, lower is better"><defs>${defs}</defs>${ticks}${rows}
    <text x="${padL}" y="${H - 4}" font-size="10">${metric.toUpperCase()} · lower is better · ★ chosen for the pipeline</text></svg>`;
}
$('#metricbar').addEventListener('click', e => {
  const b = e.target.closest('.pill'); if (!b) return;
  metric = b.dataset.metric;
  $$('#metricbar .pill').forEach(x => x.classList.toggle('is-on', x === b));
  drawBars();
});
drawBars();

/* ───────── Forecast Lab ───────── */
const DEF = { seed:20260424, hours:336, horizon:24, amp:1.1, noise:.28, trend:.02, model:'ensemble', windows:3, anom:2.6, smooth:.35, speed:1, grid:true, anomShow:true, theme:'assay' };
const L = Object.assign({}, DEF, store.get('pf.lab', {}));
document.documentElement.dataset.theme = L.theme;

const cvs = $('#labCanvas'), ctx = cvs.getContext('2d'), wrap = $('#labWrap');
const readEl = $('#labRead'), hoverEl = $('#labHover'), legendEl = $('#labLegend');
const CTRL = { model:'#cModel', horizon:'#cHorizon', hours:'#cHours', amp:'#cAmp', noise:'#cNoise', trend:'#cTrend', windows:'#cWin', anom:'#cAnom', smooth:'#cSmooth', speed:'#cSpeed', grid:'#cGrid', anomShow:'#cAnomShow', theme:'#cTheme' };
const OUT = { horizon:'#vHorizon', hours:'#vHours', amp:'#vAmp', noise:'#vNoise', trend:'#vTrend', windows:'#vWin', anom:'#vAnom', smooth:'#vSmooth', speed:'#vSpeed' };

function syncInputs() {
  for (const k in CTRL) { const el = $(CTRL[k]); if (!el) continue; if (el.type === 'checkbox') el.checked = !!L[k]; else el.value = L[k]; }
  for (const k in OUT) { const el = $(OUT[k]); if (el) el.textContent = (k === 'horizon' || k === 'hours' || k === 'windows') ? L[k] : Number(L[k]).toFixed(k === 'amp' || k === 'noise' || k === 'trend' || k === 'smooth' ? 2 : 1); }
  $('#vSeed').textContent = L.seed;
}
for (const k in CTRL) {
  const el = $(CTRL[k]); if (!el) continue;
  el.addEventListener('input', () => {
    L[k] = el.type === 'checkbox' ? el.checked : (el.tagName === 'SELECT' ? el.value : Number(el.value));
    if (k === 'theme') document.documentElement.dataset.theme = L.theme;
    if (k === 'hours') L.hours = clamp(Math.round(L.hours / 24) * 24, 168, 672);
    syncInputs(); recompute(k !== 'speed' && k !== 'grid' && k !== 'anomShow');
    store.set('pf.lab', L);
  });
}
$('#seedUp').addEventListener('click', () => { L.seed++; syncInputs(); recompute(true); store.set('pf.lab', L); });
$('#seedDown').addEventListener('click', () => { L.seed = Math.max(1, L.seed - 1); syncInputs(); recompute(true); store.set('pf.lab', L); });
$('#btnReset').addEventListener('click', () => { Object.assign(L, DEF); document.documentElement.dataset.theme = L.theme; syncInputs(); recompute(true); store.set('pf.lab', L); toast('Lab reset to defaults'); });
$('#btnRandom').addEventListener('click', () => {
  const r = (a, b, s) => Math.round((a + Math.random() * (b - a)) / s) * s;
  Object.assign(L, { seed:Math.floor(Math.random() * 9e7) + 1, amp:r(.4, 2.2, .05), noise:r(.06, .7, .01), trend:r(-.2, .2, .01),
    horizon:r(8, 42, 1), hours:r(192, 624, 24), windows:r(1, 5, 1), anom:r(1.8, 4.2, .1), smooth:r(0, 1, .05),
    model:['naive','stat','ml','ensemble'][Math.floor(Math.random() * 4)] });
  syncInputs(); recompute(true); store.set('pf.lab', L); toast('Randomized scenario');
});

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = rnd => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

let S = null;
function build() {
  const rnd = mulberry(L.seed), n = L.hours, h = L.horizon, total = n + h;
  const truth = [], obs = [];
  let ar = 0;
  for (let t = 0; t < total; t++) {
    const seas = L.amp * Math.sin(2 * Math.PI * (t - 6) / 24) + .32 * L.amp * Math.sin(2 * Math.PI * t / 168);
    const base = 8.4 + seas + L.trend * (t / 24);
    ar = .55 * ar + gauss(rnd) * L.noise;
    truth.push(base + ar);
  }
  const rnd2 = mulberry(L.seed ^ 0x9e3779b9);
  for (let t = 0; t < total; t++) obs.push(truth[t] + gauss(rnd2) * L.noise * .35);
  const hist = obs.slice(0, n), actual = obs.slice(n);

  const profile = new Array(24).fill(0), cnt = new Array(24).fill(0);
  const use = Math.min(n, 24 * 14);
  for (let i = n - use; i < n; i++) { profile[i % 24] += hist[i]; cnt[i % 24]++; }
  for (let i = 0; i < 24; i++) profile[i] = cnt[i] ? profile[i] / cnt[i] : hist[n - 24 + i];
  const mean = hist.slice(n - use).reduce((a, b) => a + b, 0) / use;
  const daily = []; for (let d = 0; d + 24 <= use; d += 24) daily.push(hist.slice(n - use + d, n - use + d + 24).reduce((a, b) => a + b, 0) / 24);
  let slope = 0;
  if (daily.length > 2) {
    const mx = (daily.length - 1) / 2, my = daily.reduce((a, b) => a + b, 0) / daily.length;
    let num = 0, den = 0; daily.forEach((y, i) => { num += (i - mx) * (y - my); den += (i - mx) ** 2; });
    slope = den ? num / den : 0;
  }
  const stat = []; for (let i = 0; i < h; i++) stat.push(profile[(n + i) % 24] + slope * ((use / 24 + i) / 24 - (daily.length - 1) / 2) * 0 + slope * (i / 24));

  // ridge on three features: lag24, lag48, rolling mean 24
  const X = [], Y = [];
  for (let i = 48; i < n; i++) {
    const m24 = hist.slice(i - 24, i).reduce((a, b) => a + b, 0) / 24;
    X.push([1, hist[i - 24] - m24, hist[i - 48] - m24]); Y.push(hist[i] - m24);
  }
  const A = [[0,0,0],[0,0,0],[0,0,0]], b = [0,0,0], lam = 1.2;
  for (let r = 0; r < X.length; r++) for (let i = 0; i < 3; i++) { b[i] += X[r][i] * Y[r]; for (let j = 0; j < 3; j++) A[i][j] += X[r][i] * X[r][j]; }
  for (let i = 0; i < 3; i++) A[i][i] += lam;
  const w = solve3(A, b) || [0, .6, .2];
  const ext = hist.slice();
  const ml = [];
  for (let i = 0; i < h; i++) {
    const m24 = ext.slice(ext.length - 24).reduce((a, c) => a + c, 0) / 24;
    const l24 = ext[ext.length - 24] - m24, l48 = ext[ext.length - 48] - m24;
    const damp = Math.exp(-i / 36);
    const v = m24 + damp * (w[0] + w[1] * l24 + w[2] * l48) + (1 - damp) * (profile[(n + i) % 24] - mean);
    ml.push(v); ext.push(v);
  }
  const naive = []; for (let i = 0; i < h; i++) naive.push(hist[n - 24 + (i % 24)]);
  const blend = stat.map((v, i) => (1 - L.smooth) * v + L.smooth * ml[i]);
  const fc = { naive, stat, ml, ensemble:blend }[L.model] || blend;

  const res = hist.map((v, i) => v - profile[i % 24]);
  const med = res.slice().sort((a, c) => a - c)[Math.floor(res.length / 2)];
  const mad = 1.4826 * (res.map(v => Math.abs(v - med)).sort((a, c) => a - c)[Math.floor(res.length / 2)] || .1);
  const anomalies = []; hist.forEach((v, i) => { if (Math.abs(v - profile[i % 24] - med) > L.anom * mad) anomalies.push(i); });
  const sigma = Math.sqrt(res.reduce((a, v) => a + (v - med) ** 2, 0) / Math.max(1, res.length));

  const err = score(fc, actual);
  let cvSum = 0, cvN = 0;
  for (let k = 1; k <= L.windows; k++) {
    const cut = n - k * h; if (cut < 72) break;
    const sub = hist.slice(0, cut), tgt = hist.slice(cut, cut + h);
    const p2 = new Array(24).fill(0), c2 = new Array(24).fill(0);
    for (let i = Math.max(0, cut - 336); i < cut; i++) { p2[i % 24] += sub[i]; c2[i % 24]++; }
    for (let i = 0; i < 24; i++) p2[i] = c2[i] ? p2[i] / c2[i] : sub[cut - 24 + i];
    const f2 = []; for (let i = 0; i < h; i++) f2.push(L.model === 'naive' ? sub[cut - 24 + (i % 24)] : p2[(cut + i) % 24]);
    cvSum += score(f2, tgt).rmse; cvN++;
  }
  return { n, h, hist, actual, fc, anomalies, sigma, err, cv:cvN ? cvSum / cvN : err.rmse, profile, total };
}
function solve3(A, b) {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < 3; i++) {
    let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    if (Math.abs(M[p][i]) < 1e-9) return null;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = 0; r < 3; r++) { if (r === i) continue; const f = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c]; }
  }
  return [0, 1, 2].map(i => M[i][3] / M[i][i]);
}
function score(f, a) {
  const n = Math.min(f.length, a.length); let se = 0, ae = 0, pe = 0, spe = 0;
  for (let i = 0; i < n; i++) { const d = f[i] - a[i]; se += d * d; ae += Math.abs(d); pe += Math.abs(d / (a[i] || 1)); spe += Math.abs(d) / ((Math.abs(f[i]) + Math.abs(a[i])) / 2 || 1); }
  return { rmse:Math.sqrt(se / n), mae:ae / n, mape:100 * pe / n, smape:100 * spe / n };
}

const MODEL_LABEL = { naive:'Seasonal naive', stat:'Seasonal + trend', ml:'Lag regression', ensemble:'Blend' };
function renderReadouts() {
  const e = S.err;
  readEl.innerHTML = [
    ['MAE', fmt(e.mae), 'mg/L'], ['RMSE', fmt(e.rmse), 'mg/L'], ['MAPE', fmt(e.mape, 2), '%'],
    ['sMAPE', fmt(e.smape, 2), '%'], ['CV RMSE', fmt(S.cv), L.windows + ' windows'],
    ['Anomalies', S.anomalies.length, 'in history'], ['Horizon', S.h, 'hours'], ['Points', S.total, 'hourly']
  ].map(([k, v, u]) => `<div><span>${k}</span><b>${v}</b><em>${u}</em></div>`).join('');
  legendEl.innerHTML = [
    ['Observed history', css('--teal')], ['Held-out actual', css('--cool')],
    [MODEL_LABEL[L.model] + ' forecast', css('--accent2')], ['±1.96σ band', css('--cyan')], ['Anomaly', css('--danger')]
  ].map(([t, c]) => `<i><s style="background:${c}"></s>${t}</i>`).join('');
}

let reveal = RM.matches ? 1 : 0, hover = -1, dirty = true, raf = 0, visibleLab = true, last = 0;
function resize() {
  const r = wrap.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  cvs.width = Math.max(320, Math.round((r.width - 12) * dpr));
  cvs.height = Math.max(220, Math.round((r.height - 12) * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  dirty = true; loop();
}
function recompute(replay) {
  S = build(); renderReadouts();
  if (replay && !RM.matches) reveal = 0;
  dirty = true; loop();
}
function geo() {
  const w = cvs.width / Math.min(2, devicePixelRatio || 1), h = cvs.height / Math.min(2, devicePixelRatio || 1);
  const pad = { l:46, r:16, t:16, b:30 };
  const all = [...S.hist, ...S.actual, ...S.fc];
  let lo = Math.min(...all), hi = Math.max(...all); const sp = (hi - lo) || 1; lo -= sp * .18; hi += sp * .18;
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  return { w, h, pad, lo, hi, iw, ih,
    X:i => pad.l + (i / (S.total - 1)) * iw,
    Y:v => pad.t + (1 - (v - lo) / (hi - lo)) * ih };
}
function draw() {
  const g = geo(); ctx.clearRect(0, 0, g.w, g.h);
  const line = css('--line'), muted = css('--cool');
  if (L.grid) {
    ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = muted;
    for (let k = 0; k <= 4; k++) {
      const v = g.lo + (g.hi - g.lo) * k / 4, y = g.Y(v);
      ctx.beginPath(); ctx.setLineDash([3, 5]); ctx.moveTo(g.pad.l, y); ctx.lineTo(g.w - g.pad.r, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.textAlign = 'right'; ctx.fillText(v.toFixed(1), g.pad.l - 8, y + 3);
    }
    for (let t = 0; t < S.total; t += 24) {
      const x = g.X(t); ctx.beginPath(); ctx.setLineDash([2, 6]); ctx.moveTo(x, g.pad.t); ctx.lineTo(x, g.h - g.pad.b); ctx.stroke(); ctx.setLineDash([]);
      if (t % 48 === 0) { ctx.textAlign = 'center'; ctx.fillText('d' + (t / 24 + 1), x, g.h - g.pad.b + 16); }
    }
  }
  const splitX = g.X(S.n - 1);
  ctx.fillStyle = css('--accent'); ctx.globalAlpha = .05;
  ctx.fillRect(splitX, g.pad.t, g.w - g.pad.r - splitX, g.ih); ctx.globalAlpha = 1;
  ctx.strokeStyle = css('--accent'); ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(splitX, g.pad.t); ctx.lineTo(splitX, g.h - g.pad.b); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = css('--accent'); ctx.textAlign = 'left';
  ctx.fillText('FORECAST ORIGIN', splitX + 6, g.pad.t + 12);

  const upto = Math.max(1, Math.round(S.h * reveal));
  ctx.beginPath(); ctx.moveTo(g.X(S.n - 1), g.Y(S.fc[0]));
  for (let i = 0; i < upto; i++) ctx.lineTo(g.X(S.n + i), g.Y(S.fc[i] + 1.96 * S.sigma * Math.sqrt(1 + i / 12)));
  for (let i = upto - 1; i >= 0; i--) ctx.lineTo(g.X(S.n + i), g.Y(S.fc[i] - 1.96 * S.sigma * Math.sqrt(1 + i / 12)));
  ctx.closePath(); ctx.fillStyle = css('--cyan'); ctx.globalAlpha = .16; ctx.fill(); ctx.globalAlpha = 1;

  const path = (arr, off, col, width, dash) => {
    ctx.beginPath(); ctx.strokeStyle = col; ctx.lineWidth = width; ctx.setLineDash(dash || []);
    arr.forEach((v, i) => { const x = g.X(off + i), y = g.Y(v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.setLineDash([]);
  };
  path(S.hist, 0, css('--teal'), 1.9);
  path(S.actual, S.n, css('--cool'), 1.6, [5, 4]);
  path(S.fc.slice(0, upto), S.n, css('--accent2'), 2.4);

  if (L.anomShow) {
    ctx.fillStyle = css('--danger');
    S.anomalies.forEach(i => { ctx.beginPath(); ctx.arc(g.X(i), g.Y(S.hist[i]), 3.1, 0, 7); ctx.fill(); });
  }
  if (hover >= 0 && hover < S.total) {
    const v = hover < S.n ? S.hist[hover] : S.actual[hover - S.n];
    const x = g.X(hover), y = g.Y(v);
    ctx.strokeStyle = css('--accent2'); ctx.globalAlpha = .5; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, g.pad.t); ctx.lineTo(x, g.h - g.pad.b); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fillStyle = css('--accent2'); ctx.fill();
    ctx.strokeStyle = css('--ink'); ctx.lineWidth = 2; ctx.stroke();
    const f = hover >= S.n ? S.fc[hover - S.n] : null;
    hoverEl.textContent = `t=${hover}h · observed ${v.toFixed(3)} mg/L` + (f !== null ? ` · forecast ${f.toFixed(3)} · error ${(f - v).toFixed(3)}` : '');
  }
  ctx.font = '10px ui-monospace,monospace'; ctx.fillStyle = muted; ctx.textAlign = 'right';
  ctx.fillText('mg/L', g.pad.l - 8, g.pad.t - 4);
}
function loop(ts) {
  raf = 0;
  const now = ts || performance.now();
  const dt = last ? Math.min(64, now - last) : 16; last = now;
  let animating = false;
  if (reveal < 1 && visibleLab && !RM.matches) { reveal = Math.min(1, reveal + (dt / 1100) * L.speed); animating = true; }
  if (dirty || animating) { draw(); dirty = false; }
  if (animating) raf = requestAnimationFrame(loop); else last = 0;
}
const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
const oldLoop = loop; loop = ts => { oldLoop(ts); };
function ensure() { if (!raf) raf = requestAnimationFrame(ts => { loop(ts); }); }
const origLoopRef = loop;
function start() { if (!raf) raf = requestAnimationFrame(origLoopRef); }
function loopStart() { start(); }
const _loop = loop;
function req() { dirty = true; if (!raf) raf = requestAnimationFrame(_loop); }
// single entry point used everywhere
function loop2() {}
const requestDraw = req;
// rebind helpers used above
function loopProxy() {}
const __ = () => {};
// expose the same scheduler under the name used in handlers
function loopScheduler() { req(); }
const loopFn = _loop;
function schedule() { if (!raf) raf = requestAnimationFrame(loopFn); }
const labIO = new IntersectionObserver(es => es.forEach(e => { visibleLab = e.isIntersecting; if (visibleLab) { dirty = true; schedule(); } }), { threshold:.05 });
labIO.observe(wrap);
new ResizeObserver(() => { resize(); schedule(); }).observe(wrap);
addEventListener('resize', () => { resize(); schedule(); });
cvs.addEventListener('pointermove', e => {
  const r = cvs.getBoundingClientRect(), g = geo();
  const i = Math.round(((e.clientX - r.left - g.pad.l) / g.iw) * (S.total - 1));
  hover = clamp(i, 0, S.total - 1); dirty = true; schedule();
});
cvs.addEventListener('pointerleave', () => { hover = -1; hoverEl.textContent = 'hover the chart to inspect a point'; dirty = true; schedule(); });
RM.addEventListener?.('change', () => { if (RM.matches) reveal = 1; dirty = true; schedule(); });

function download(name, text, type) {
  const b = new Blob([text], { type }); const u = URL.createObjectURL(b);
  const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 1500);
}
$('#btnCsv').addEventListener('click', () => {
  const rows = [['hour', 'series', 'observed_mg_l', 'forecast_mg_l', 'is_anomaly']];
  S.hist.forEach((v, i) => rows.push([i, 'history', v.toFixed(4), '', S.anomalies.includes(i) ? 1 : 0]));
  S.actual.forEach((v, i) => rows.push([S.n + i, 'holdout', v.toFixed(4), S.fc[i].toFixed(4), 0]));
  download(`forecast-lab-${L.model}-seed${L.seed}.csv`, rows.map(r => r.join(',')).join('\n'), 'text/csv;charset=utf-8');
  toast('CSV exported');
});
$('#btnSvg').addEventListener('click', () => {
  const g = geo(), P = (arr, off) => arr.map((v, i) => `${g.X(off + i).toFixed(1)},${g.Y(v).toFixed(1)}`).join(' ');
  const band = S.fc.map((v, i) => `${g.X(S.n + i).toFixed(1)},${g.Y(v + 1.96 * S.sigma * Math.sqrt(1 + i / 12)).toFixed(1)}`).join(' ') + ' ' +
    S.fc.slice().reverse().map((v, k) => { const i = S.h - 1 - k; return `${g.X(S.n + i).toFixed(1)},${g.Y(v - 1.96 * S.sigma * Math.sqrt(1 + i / 12)).toFixed(1)}`; }).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.w} ${g.h}" width="${g.w}" height="${g.h}">
<rect width="${g.w}" height="${g.h}" fill="${css('--ink')}"/>
<polygon points="${band}" fill="${css('--cyan')}" opacity=".18"/>
<polyline points="${P(S.hist, 0)}" fill="none" stroke="${css('--teal')}" stroke-width="1.9"/>
<polyline points="${P(S.actual, S.n)}" fill="none" stroke="${css('--cool')}" stroke-width="1.6" stroke-dasharray="5 4"/>
<polyline points="${P(S.fc, S.n)}" fill="none" stroke="${css('--accent2')}" stroke-width="2.4"/>
<line x1="${g.X(S.n - 1)}" y1="${g.pad.t}" x2="${g.X(S.n - 1)}" y2="${g.h - g.pad.b}" stroke="${css('--accent')}" stroke-dasharray="5 4"/>
${L.anomShow ? S.anomalies.map(i => `<circle cx="${g.X(i).toFixed(1)}" cy="${g.Y(S.hist[i]).toFixed(1)}" r="3" fill="${css('--danger')}"/>`).join('') : ''}
<text x="${g.pad.l}" y="12" font-family="monospace" font-size="10" fill="${css('--muted')}">Forecast Lab · synthetic · ${MODEL_LABEL[L.model]} · seed ${L.seed} · RMSE ${fmt(S.err.rmse)} · MAPE ${fmt(S.err.mape, 2)}%</text>
</svg>`;
  download(`forecast-lab-${L.model}-seed${L.seed}.svg`, svg, 'image/svg+xml');
  toast('SVG downloaded');
});

// initialise lab
syncInputs(); S = build(); renderReadouts(); resize(); reveal = RM.matches ? 1 : 0; schedule();

/* replace the placeholder scheduler names used during init with the real one */
function loopFinal(ts) {
  raf = 0;
  const now = ts || performance.now();
  const dt = last ? Math.min(64, now - last) : 16; last = now;
  let animating = false;
  if (reveal < 1 && visibleLab && !RM.matches) { reveal = Math.min(1, reveal + (dt / 1100) * L.speed); animating = true; }
  if (dirty || animating) { draw(); dirty = false; }
  if (animating) raf = requestAnimationFrame(loopFinal); else last = 0;
}
function loop() { loopFinal(); }
resize(); reveal = RM.matches ? 1 : 0; dirty = true;
if (!raf) raf = requestAnimationFrame(loopFinal);
})();
