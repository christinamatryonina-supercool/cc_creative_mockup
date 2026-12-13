// DEPT Creative Questions: a question-led creative app in the DEPT Cross-Client Pulse look.
// Each tab opens with a headline answer (hero), then one card per business question:
// the question, a sentence that answers it from the data, the evidence, and "how we read it".
import css from './styles.css';
import { deptLogo, asterisk } from './logo.js';
import { injectLoaderCss, loaderHTML, startRotator } from './loader.js';
import { fmt, esc, isNum, longDate, shortDate } from '../../creative-pulse/src/format.js';
import {
  EX, DASH, PERIODS, FILTERS, b, s, fb, fr, g, c, ca, pubColor, fmtColor, CFI_MEDIUM, CFI_HIGH,
} from './model.js';

const TABS = [
  { key: 'pulse', label: 'Pulse', eyebrow: 'Are creatives earning their spend?' },
  { key: 'winners', label: 'Winners & leaks', eyebrow: 'Where should budget move?' },
  { key: 'fatigue', label: 'Fatigue', eyebrow: 'What needs a refresh?' },
  { key: 'where', label: 'Where', eyebrow: 'Where does it work?' },
  { key: 'pipeline', label: 'Pipeline & health', eyebrow: 'Are we feeding the machine?' },
];
const LOADING = {
  pulse: 'Reading the creative pulse…', winners: 'Sorting winners from leaks…', fatigue: 'Checking for tired creatives…',
  where: 'Mapping the spend…', pipeline: 'Counting new launches…',
};
const GEO_LEVELS = [{ key: 'country', label: 'Country' }, { key: 'state', label: 'US state' }, { key: 'all', label: 'All geos' }];

const num = (v) => (v && typeof v === 'object' && 'value' in v ? Number(v.value) : Number(v));
const val = (row, f) => { const v = row?.[f]; return v && typeof v === 'object' && 'value' in v ? v.value : v; };
const N = (row, f) => { const v = val(row, f); return isNum(v) ? Number(v) : null; };
const pct = (v, d = 1) => (isNum(v) ? `${(Number(v) * 100).toFixed(d)}%` : '—');
const chg = (v) => (isNum(v) ? `${v > 0 ? '+' : v < 0 ? '−' : '±'}${Math.abs(v * 100).toFixed(1)}%` : 'n/a');
const sum = (a, f) => a.reduce((t, r) => t + (Number(f(r)) || 0), 0);
// Looker filter value escaping (commas, quotes, wildcards, leading minus).
const escFilter = (v) => String(v).replace(/\^/g, '^^').replace(/,/g, '^,').replace(/"/g, '^"').replace(/%/g, '^%').replace(/_/g, '^_').replace(/^-/, '^-');

function chip(change, good) {
  if (!isNum(change)) return '<span class="chip muted">n/a</span>';
  const x = Number(change);
  const cls = good === 'none' || Math.abs(x) < 0.005 ? '' : (x > 0) === (good === 'up') ? 'good' : 'bad';
  return `<span class="chip ${cls}">${x > 0 ? '▲' : x < 0 ? '▼' : '●'} ${Math.abs(x * 100).toFixed(1)}%</span>`;
}
const level = (v) => (!isNum(v) ? null : v >= CFI_HIGH ? 'High' : v >= CFI_MEDIUM ? 'Medium' : 'Low');
const levelCls = (v) => ({ High: 'hi', Medium: 'mid', Low: 'lo' }[level(v)] || 'none');
const levelBadge = (l) => `<span class="badge ${{ High: 'bad', Medium: 'warn', Low: 'good' }[l] || 'muted'}">${esc(l || 'Insufficient data')}</span>`;

export function createApp(root, api, host = {}) {
  const st = { tab: 'pulse', period: 'd30', client: '', publisher: '', conv: '', geoLevel: 'country' };
  const opts = { clients: [], publishers: [], convs: [] };
  const data = {};
  const busy = {};
  const err = {};
  let lag = null;
  let token = 0;

  if (!document.getElementById('dept-cq-css')) {
    const tag = document.createElement('style');
    tag.id = 'dept-cq-css';
    tag.textContent = css;
    document.head.appendChild(tag);
  }
  injectLoaderCss();
  startRotator();
  const el = document.createElement('div');
  el.className = 'cq';
  root.appendChild(el);

  const period = () => PERIODS.find((p) => p.key === st.period);

  // ------------------------------------------------------------------ queries
  function filtersFor(ex, { date = true } = {}) {
    const f = {};
    if (date && FILTERS.date[ex]) f[FILTERS.date[ex]] = period().expr;
    if (st.client && FILTERS.client[ex]) f[FILTERS.client[ex]] = escFilter(st.client);
    if (st.publisher && FILTERS.publisher[ex]) f[FILTERS.publisher[ex]] = escFilter(st.publisher);
    if (st.conv && FILTERS.conv[ex]) f[FILTERS.conv[ex]] = escFilter(st.conv);
    if (ex === 'cfi') f[c('geo_level')] = st.geoLevel;
    return f;
  }
  const run = (ex, fields, extra = {}, sorts = [], limit = 500, o = {}) =>
    api.run({ explore: EX[ex], fields, filters: { ...filtersFor(ex, o), ...extra }, sorts, limit }).then((r) => r || []);

  const LOADERS = {
    async pulse() {
      const K = ['total_spend', 'ctr', 'cpa', 'selected_conversions', 'cpm', 'active_creatives'];
      const [kpi, ads, formats] = await Promise.all([
        run('perf', [...K.flatMap((k) => [b(`${k}_cur`), b(`${k}_chg`)]), b('data_through')]),
        run('perf', [b('ad_key'), b('ad_name'), b('publisher'), b('client'), b('total_spend_cur'), b('ctr_cur'), b('ctr_prev'), b('cpa_cur'), b('cpa_prev')],
          {}, [`${b('total_spend_cur')} desc`], 60),
        run('perf', [b('creative_format_group'), b('total_spend_cur'), b('ctr_cur'), b('cpa_cur')], {}, [`${b('total_spend_cur')} desc`], 50),
      ]);
      return { kpi: kpi[0] || {}, ads, formats };
    },
    async winners() {
      const [rows, bench] = await Promise.all([
        run('score', [s('ad_key'), s('ad_name'), s('client'), s('publisher'), s('creative_format'), s('spend'), s('ctr'), s('ctr_index'),
          s('cpa_index'), s('spend_share_index'), s('signal'), s('budget_quadrant')], { [s('is_ranked')]: 'Yes' }, [`${s('spend')} desc`], 500),
        run('bench', [fb('creative_format'), fb('publisher'), fb('ctr_index'), fb('clients'), fb('creatives')],
          { [fb('is_known_format')]: 'Yes', [fb('date_filter')]: '90 days' }, [], 500),
      ]);
      return { rows, bench };
    },
    async fatigue() {
      const [kpi, matrix, top, drivers] = await Promise.all([
        run('cfi', [c('cfi_weighted'), c('any_partial'), c('high_creatives'), c('medium_creatives'), c('scored_creatives'),
          c('insufficient_creatives'), c('share_spend_high'), c('spend_l7_high'), c('spend_l7')]),
        run('cfi', [c('geo_value'), c('publisher'), c('cfi_weighted'), c('any_partial'), c('spend_l7')], {}, [`${c('spend_l7')} desc`], 1000),
        run('cfi', [c('publisher'), c('geo_value'), c('campaign'), c('ad_name'), c('fatigue_level'), c('recommended_action'), c('cfi_score'),
          c('cfi_partial'), c('spend_l7'), c('main_driver'), c('level_rank'), c('as_of_date')],
          { [c('has_score')]: 'Yes' }, [`${c('level_rank')} desc`, `${c('cfi_score')} desc`, `${c('spend_l7')} desc`], 10),
        run('cfi', [c('main_driver'), c('scored_creatives'), c('spend_l7')], { [c('has_score')]: 'Yes' }, [`${c('spend_l7')} desc`], 10),
      ]);
      return { kpi: kpi[0] || {}, matrix, top, drivers };
    },
    async where() {
      const [kpi, geos, creatives] = await Promise.all([
        run('geo', [g('total_spend'), g('countries'), g('us_states'), g('share_spend_unknown_country'), g('ctr'), g('cpa')]),
        run('geo', [g('geo'), g('total_spend'), g('total_impressions'), g('ctr'), g('conversions'), g('cpa')], {}, [`${g('total_spend')} desc`], 200),
        run('geo', [g('geo'), ca('ad_name'), g('publisher'), g('total_spend'), g('ctr'), g('cpa')],
          { [g('total_impressions')]: '>=1000' }, [`${g('total_spend')} desc`], 500),
      ]);
      return { kpi: kpi[0] || {}, geos, creatives };
    },
    async pipeline() {
      const [rows, fresh, dq] = await Promise.all([
        run('score', [s('ad_key'), s('first_active'), s('days_live'), s('spend'), s('is_new_in_period')], {}, [`${s('spend')} desc`], 5000,
          {}),
        run('fresh', [fr('publisher'), fr('feed_type'), fr('max_date'), fr('days_behind')], {}, [`${fr('days_behind')} desc`], 100, { date: false }),
        run('perf', [b('share_spend_usd_flagged'), b('share_spend_non_usd'), b('share_spend_unknown_format'), b('share_spend_off_roster'), b('data_through')]),
      ]);
      return { rows, fresh, dq: dq[0] || {} };
    },
  };

  async function load() {
    const t = st.tab;
    const my = ++token;
    busy[t] = true;
    err[t] = null;
    paint();
    try {
      const d = await LOADERS[t]();
      if (my !== token) return;
      data[t] = d;
    } catch (e) {
      if (my !== token) return;
      err[t] = String((e && e.message) || e);
    }
    busy[t] = false;
    paint();
  }

  async function loadOptions() {
    try {
      const [cl, pu, fresh] = await Promise.all([
        api.run({ explore: EX.perf, fields: [b('client'), b('total_spend_cur')], filters: { [b('date_filter')]: '90 days' }, sorts: [`${b('total_spend_cur')} desc`], limit: 100 }),
        api.run({ explore: EX.perf, fields: [b('publisher'), b('total_spend_cur')], filters: { [b('date_filter')]: '90 days' }, sorts: [`${b('total_spend_cur')} desc`], limit: 100 }),
        api.run({ explore: EX.fresh, fields: [fr('publisher'), fr('feed_type'), fr('days_behind')], filters: {}, sorts: [`${fr('days_behind')} desc`], limit: 50 }),
      ]);
      opts.clients = (cl || []).map((r) => val(r, b('client'))).filter(Boolean);
      opts.publishers = (pu || []).map((r) => val(r, b('publisher'))).filter(Boolean);
      const worst = (fresh || []).reduce((m, r) => (!m || N(r, fr('days_behind')) > N(m, fr('days_behind')) ? r : m), null);
      if (worst && N(worst, fr('days_behind')) > 2) lag = { pub: val(worst, fr('publisher')), feed: val(worst, fr('feed_type')), days: N(worst, fr('days_behind')) };
    } catch (e) { /* the pickers just stay empty */ }
    await loadConvs();
    paint();
  }
  async function loadConvs() {
    try {
      const f = { [b('date_filter')]: '90 days' };
      if (st.client) f[b('client')] = escFilter(st.client);
      const r = await api.run({ explore: EX.perf, fields: [b('conversion_type_clean'), b('total_all_conversions_cur')], filters: { ...f, [b('conversion_type_clean')]: '-NULL' },
        sorts: [`${b('total_all_conversions_cur')} desc`], limit: 60 });
      opts.convs = (r || []).map((x) => val(x, b('conversion_type_clean'))).filter(Boolean);
      if (st.conv && !opts.convs.includes(st.conv)) st.conv = '';
    } catch (e) { opts.convs = []; }
  }

  function set(patch) {
    const clientChanged = 'client' in patch && patch.client !== st.client;
    Object.assign(st, patch);
    for (const k of Object.keys(data)) if (!('tab' in patch && Object.keys(patch).length === 1)) delete data[k];
    if (clientChanged) loadConvs().then(paint);
    load();
  }

  // ------------------------------------------------------------------ chrome
  function header() {
    return `<header class="bar"><div class="brand">${deptLogo()}
      <div class="brand-txt"><span class="eyebrow">Internal · Creative</span><span class="brand-name">Creative Questions</span></div></div>
      <nav class="tabs" role="tablist">${TABS.map((t) => `<button role="tab" data-tab="${t.key}" aria-selected="${t.key === st.tab}" class="${t.key === st.tab ? 'on' : ''}">${t.label}</button>`).join('')}</nav></header>`;
  }
  function select(key, label, list, empty) {
    return `<label class="pick ${st[key] ? 'on' : ''}"><span>${label}</span><select data-k="${key}">
      <option value="">${empty}</option>${list.map((v) => `<option ${v === st[key] ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
  }
  function controls() {
    const cfi = st.tab === 'fatigue';
    const periodSeg = cfi
      ? `<div class="seg ink" title="CFI geo level">${GEO_LEVELS.map((x) => `<button data-geo="${x.key}" class="${x.key === st.geoLevel ? 'on' : ''}">${x.label}</button>`).join('')}</div>`
      : `<div class="seg">${PERIODS.map((p) => `<button data-period="${p.key}" class="${p.key === st.period ? 'on' : ''}">${p.label}</button>`).join('')}</div>`;
    const right = cfi
      ? '<div class="range"><b>Last 7 days vs days 8-35</b><span>fixed CFI windows</span></div>'
      : `<div class="range"><b>Last ${period().days} days</b><span>vs the ${period().days} days before</span></div>`;
    return `<div class="controls">${periodSeg}
      ${select('client', 'Client', opts.clients, 'All clients')}
      ${select('publisher', 'Platform', opts.publishers, 'All platforms')}
      ${cfi ? '' : select('conv', 'Conversion', opts.convs, 'Primary (per publisher)')}
      ${right}</div>
      ${lag ? `<div class="lag">⚠ <span><b>${esc(lag.pub)} ${esc(String(lag.feed || '').toLowerCase())}</b> are <b>${lag.days} days behind</b>: recent numbers for that platform will rise when the feed catches up.</span></div>` : ''}`;
  }
  const scope = () => [st.client || 'All clients', st.publisher || 'all platforms'].join(' · ');
  function hero(h1, lede) {
    const t = TABS.find((x) => x.key === st.tab);
    return `<section class="hero">${asterisk('hero-mark')}<span class="eyebrow">${esc(scope())} · ${esc(t.eyebrow)}</span>
      <h1>${h1}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</section>`;
  }
  const q = (n, question, answer, body, how, sub = '') =>
    `<div class="card q"><div class="card-head"><h3><span class="qnum">${n}</span>${question}</h3>${sub ? `<span class="sub">${sub}</span>` : ''}</div>
     <p class="answer">${answer}</p>${body}${how ? `<div class="how"><b>How we read it:</b> ${how}</div>` : ''}</div>`;
  function skeleton() {
    return `${loaderHTML('Loading beautiful insights for you…')}<p class="sub" style="text-align:center;margin:-14px 0 18px">${LOADING[st.tab]}</p>
      <div class="sk" style="height:104px"></div><div class="sk" style="height:300px"></div><div class="sk" style="height:240px"></div>`;
  }
  function foot() {
    return `<footer class="foot">${asterisk('foot-mark')}<span>Spend in USD (Meta and Reddit counted as USD) · conversions = each client × publisher's primary conversion unless you pick one ·
      geo: no LinkedIn / Reddit, Microsoft PMax missing · CFI frequency is a proxy until reach lands</span>
      ${host.openDashboard ? '<a data-act="dash">Open the LookML dashboard</a>' : ''}</footer>`;
  }

  // ------------------------------------------------------------------ views
  function kpiCard(label, value, change, good, foot, heroK = false) {
    return `<div class="kpi ${heroK ? 'hero-kpi' : ''}"><span class="kpi-label">${label}</span><span class="kpi-val">${value}</span>
      <span class="kpi-foot">${change !== undefined ? chip(change, good) : ''}<em>${foot || ''}</em></span></div>`;
  }
  function bars(items, { color = () => 'var(--ink)', total, fmtV = (v) => fmt(v, 'usdc'), extra } = {}) {
    const max = Math.max(...items.map((i) => i.v), 0) || 1;
    const tot = total ?? sum(items, (i) => i.v);
    return `<ul class="pbars ${extra ? 'wide' : ''}">${extra ? `<li class="pb-head"><span>${extra.head[0]}</span><span></span><span class="pb-val">Spend</span><span class="pb-share">Share</span><span class="pb-val">${extra.head[1]}</span><span class="pb-val">${extra.head[2]}</span></li>` : ''}
      ${items.map((i) => `<li title="${esc(i.k)}"><span class="pb-name"><i style="background:${color(i.k)}"></i>${esc(i.k)}</span>
        <span class="pb-track"><span class="pb-fill" style="width:${(100 * i.v / max).toFixed(1)}%;background:${color(i.k)}"></span></span>
        <span class="pb-val">${fmtV(i.v)}</span><span class="pb-share">${tot ? Math.round(100 * i.v / tot) : 0}%</span>
        ${extra ? extra.cells(i).map((x) => `<span class="pb-val">${x}</span>`).join('') : ''}</li>`).join('')}</ul>`;
  }

  // Tab 1 · Pulse
  function viewPulse(d) {
    const k = d.kpi;
    const v = (m) => N(k, b(m));
    const spend = v('total_spend_cur'); const spendC = v('total_spend_chg');
    const cpa = v('cpa_cur'); const cpaC = v('cpa_chg'); const ctrC = v('ctr_chg'); const convC = v('selected_conversions_chg');
    const active = v('active_creatives_cur');
    let verdict;
    if (isNum(cpaC) && isNum(spendC)) {
      if (cpaC < -0.02) verdict = `Yes: each conversion costs <b class="good">${pct(Math.abs(cpaC))}</b> less than last period (${fmt(cpa, 'usd2')}), while spend moved ${chg(spendC)}.`;
      else if (cpaC > 0.02) verdict = `Not as well as before: CPA is <b class="bad">up ${pct(cpaC)}</b> to ${fmt(cpa, 'usd2')}, with spend ${chg(spendC)}.`;
      else verdict = `Steady: CPA held at ${fmt(cpa, 'usd2')} (${chg(cpaC)}) while spend moved ${chg(spendC)}.`;
    } else verdict = 'Not enough conversions in both periods to compare CPA.';
    const h1 = `<span class="accent">${fmt(spend, 'usdc')}</span> on <span class="u">${fmt(active, 'int')}</span> creatives`;
    const lede = `CTR ${isNum(ctrC) ? `<b class="${ctrC >= 0 ? 'up' : 'down'}">${chg(ctrC)}</b>` : 'n/a'}, conversions ${isNum(convC) ? `<b class="${convC >= 0 ? 'up' : 'down'}">${chg(convC)}</b>` : 'n/a'} and CPA ${isNum(cpaC) ? `<b class="${cpaC <= 0 ? 'good' : 'bad'}">${chg(cpaC)}</b>` : 'n/a'} on the previous ${period().days} days. Data through ${longDate(val(k, b('data_through')))}.`;

    const kpis = `<div class="kpis">${[
      kpiCard('Spend', fmt(spend, 'usdc'), spendC, 'none', 'vs previous', true),
      kpiCard('CTR', pct(v('ctr_cur'), 2), ctrC, 'up'),
      kpiCard('CPM', fmt(v('cpm_cur'), 'usd2'), v('cpm_chg'), 'down'),
      kpiCard('Conversions', fmt(v('selected_conversions_cur'), 'compact'), convC, 'up'),
      kpiCard('CPA', fmt(cpa, 'usd2'), cpaC, 'down'),
      kpiCard('Active creatives', fmt(active, 'int'), v('active_creatives_chg'), 'none'),
    ].join('')}</div>`;

    // movers: top-spend creatives with CTR in both periods
    const ads = d.ads.map((r) => ({ name: val(r, b('ad_name')) || val(r, b('ad_key')), pub: val(r, b('publisher')), client: val(r, b('client')),
      spend: N(r, b('total_spend_cur')), ctr: N(r, b('ctr_cur')), ctrP: N(r, b('ctr_prev')), cpa: N(r, b('cpa_cur')), cpaP: N(r, b('cpa_prev')) }))
      .filter((a) => isNum(a.ctr) && isNum(a.ctrP) && a.ctrP > 0).map((a) => ({ ...a, rel: a.ctr / a.ctrP - 1 }));
    const up = [...ads].sort((x, y) => y.rel - x.rel).filter((a) => a.rel > 0).slice(0, 5);
    const down = [...ads].sort((x, y) => x.rel - y.rel).filter((a) => a.rel < 0).slice(0, 5);
    const mv = (list, cls) => {
      if (!list.length) return '<p class="empty">No creative moved this way.</p>';
      const max = Math.max(...list.map((a) => Math.abs(a.rel))) || 1;
      return `<ul class="movers ${cls}">${list.map((a, i) => `<li><span class="rank">${i + 1}</span>
        <span class="m-name" title="${esc(a.name)}">${esc(a.name)}<small>${esc(a.pub)} · ${esc(a.client)} · ${fmt(a.spend, 'usdc')}</small></span>
        <span class="m-bar"><span style="width:${(100 * Math.abs(a.rel) / max).toFixed(0)}%"></span></span>
        <span class="m-abs ${a.rel > 0 ? 'good' : 'bad'}">${chg(a.rel)}</span><span class="m-rel">${pct(a.ctr, 2)}</span></li>`).join('')}</ul>`;
    };
    const changed = up.length || down.length
      ? `Among the top ${ads.length} creatives by spend, <b>${esc(up[0]?.name || '—')}</b> gained the most CTR (${up[0] ? chg(up[0].rel) : 'n/a'}) and <b>${esc(down[0]?.name || '—')}</b> lost the most (${down[0] ? chg(down[0].rel) : 'n/a'}).`
      : 'No top-spend creative ran in both periods.';

    const fm = d.formats.map((r) => ({ k: val(r, b('creative_format_group')) || 'Other / Unknown', v: N(r, b('total_spend_cur')) || 0, ctr: N(r, b('ctr_cur')), cpa: N(r, b('cpa_cur')) }))
      .reduce((acc, x) => { const e = acc.find((a) => a.k === x.k); if (e) { e.v += x.v; } else acc.push({ ...x }); return acc; }, [])
      .sort((x, y) => y.v - x.v);
    const fTot = sum(fm, (x) => x.v);
    const fAnswer = fm.length ? `<b>${esc(fm[0].k)}</b> carries <span class="accent">${Math.round(100 * fm[0].v / (fTot || 1))}%</span> of spend${fm[1] ? `, then ${esc(fm[1].k)} (${Math.round(100 * fm[1].v / (fTot || 1))}%)` : ''}.${fm.find((x) => x.k === 'Other / Unknown') ? ` ${Math.round(100 * fm.find((x) => x.k === 'Other / Unknown').v / (fTot || 1))}% has no known format.` : ''}` : 'No spend in this period.';

    return hero(h1, lede)
      + q(1, 'Are our creatives earning their spend?', verdict, kpis, 'CPA is spend ÷ conversions of one type (the primary conversion per client and platform unless you pick one). Green = better than the previous period of the same length.')
      + `<div class="grid g-1-1">${q(2, 'What changed since last period?', changed,
        `<div class="grid g-1-1" style="margin:0"><div><div class="sub" style="margin-bottom:6px">CTR up</div>${mv(up, 'up')}</div><div><div class="sub" style="margin-bottom:6px">CTR down</div>${mv(down, 'down')}</div></div>`,
        'Top 60 creatives by spend that ran in both periods; % = change in CTR, right = CTR now.')}
        ${q(3, 'Which formats carry the budget?', fAnswer,
          bars(fm.slice(0, 8), { color: fmtColor, total: fTot, extra: { head: ['Format', 'CTR', 'CPA'], cells: (i) => [pct(i.ctr, 2), fmt(i.cpa, 'usd0')] } }),
          'Format comes from the platform\'s creative type; Unknown / Other cannot be benchmarked.')}</div>`;
  }

  // Tab 2 · Winners & leaks
  function viewWinners(d) {
    const rows = d.rows.map((r) => ({ key: val(r, s('ad_key')), name: val(r, s('ad_name')), client: val(r, s('client')), pub: val(r, s('publisher')),
      format: val(r, s('creative_format')), spend: N(r, s('spend')) || 0, ctr: N(r, s('ctr')), ctrI: N(r, s('ctr_index')), cpaI: N(r, s('cpa_index')),
      shareI: N(r, s('spend_share_index')), signal: val(r, s('signal')), quad: val(r, s('budget_quadrant')) }));
    const tot = sum(rows, (r) => r.spend);
    const scale = rows.filter((r) => r.signal === 'Scale' || r.quad === 'Under-funded winner').sort((x, y) => ((y.ctrI || 100) - 100) * Math.log10(y.spend + 10) - ((x.ctrI || 100) - 100) * Math.log10(x.spend + 10));
    const leaks = rows.filter((r) => r.quad === 'Budget leak').sort((x, y) => y.spend - x.spend);
    const scaleSpend = sum(scale, (r) => r.spend); const leakSpend = sum(leaks, (r) => r.spend);
    const h1 = `<span class="accent">${scale.length}</span> creatives deserve more budget`;
    const lede = `They took only <b>${pct(scaleSpend / (tot || 1), 0)}</b> of spend while beating their peers on CTR. Budget leaks (below-par CTR at or above fair share) took <b class="down">${pct(leakSpend / (tot || 1), 0)}</b>.`;
    const tbl = (list, cols) => list.length ? `<div class="tbl-wrap" style="max-height:380px"><table class="tbl"><thead><tr>${cols.map((x) => `<th class="${x.n ? 'n' : 't'}">${x.h}</th>`).join('')}</tr></thead>
      <tbody>${list.map((r) => `<tr>${cols.map((x) => `<td class="${x.n ? 'n' : 't'} ${x.cls || ''}">${x.f(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="empty">None in this period.</p>';
    const idx = (v) => (isNum(v) ? `<span class="${v >= 120 ? 'pos' : v < 80 ? 'neg' : ''}">${Math.round(v)}</span>` : '—');
    const cols = [
      { h: 'Creative', f: (r) => `<span class="name" title="${esc(r.name)}">${esc(r.name)}</span>`, cls: 'name' },
      { h: 'Client · platform', f: (r) => `<span class="muted">${esc(r.client)} · ${esc(r.pub)}</span>` },
      { h: 'Format', f: (r) => `<span class="sw" style="background:${fmtColor(r.format)}"></span>${esc(r.format)}` },
      { h: 'Spend', n: 1, f: (r) => fmt(r.spend, 'usdc') },
      { h: 'CTR index', n: 1, f: (r) => idx(r.ctrI) },
      { h: 'CPA eff.', n: 1, f: (r) => idx(r.cpaI) },
      { h: 'Spend share idx', n: 1, f: (r) => (isNum(r.shareI) ? Math.round(r.shareI) : '—') },
    ];
    // format x publisher heatmap (cross-client)
    const fmts = [...new Set(d.bench.map((r) => val(r, fb('creative_format'))))].filter(Boolean);
    const pubs = [...new Set(d.bench.map((r) => val(r, fb('publisher'))))].filter(Boolean);
    const cell = (f, p) => d.bench.find((r) => val(r, fb('creative_format')) === f && val(r, fb('publisher')) === p);
    const ok = (r) => r && N(r, fb('clients')) >= 2 && N(r, fb('creatives')) >= 10 && isNum(val(r, fb('ctr_index')));
    let best = null;
    for (const f of fmts) for (const p of pubs) { const r = cell(f, p); if (ok(r) && (!best || N(r, fb('ctr_index')) > best.v)) best = { f, p, v: N(r, fb('ctr_index')) }; }
    const heat = fmts.length ? `<div class="tbl-wrap"><table class="mx"><thead><tr><th class="rowh">Format</th>${pubs.map((p) => `<th>${esc(p)}</th>`).join('')}</tr></thead><tbody>
      ${fmts.map((f) => `<tr><td class="rowh"><span class="sw" style="background:${fmtColor(f)}"></span>${esc(f)}</td>${pubs.map((p) => {
        const r = cell(f, p);
        if (!ok(r)) return '<td class="none" title="Fewer than 2 clients or 10 creatives">—</td>';
        const v = N(r, fb('ctr_index'));
        return `<td class="${v >= 115 ? 'lo' : v < 85 ? 'hi' : 'mid'}" title="${N(r, fb('clients'))} clients · ${N(r, fb('creatives'))} creatives">${Math.round(v)}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="legend" style="margin-top:8px">CTR index vs each client's own baseline <i style="background:#E3F3EB"></i> ≥ 115 <i style="background:#FCF0D9"></i> 85-115 <i style="background:#FBE6E1"></i> &lt; 85 <i style="background:#F3F1EE"></i> too few clients</div>`
      : '<p class="empty">No benchmark cells yet.</p>';
    return hero(h1, lede)
      + q(1, 'Which creatives should get more budget?',
        scale.length ? `<b>${esc(scale[0].name)}</b> leads: CTR index ${Math.round(scale[0].ctrI || 0)} on ${fmt(scale[0].spend, 'usdc')}. ${scale.length} creatives beat their peers but get less than a fair share of their peer group's spend.` : 'No creative beats its peers while under-funded right now.',
        tbl(scale.slice(0, 15), cols), 'Sorted by how far CTR beats peers, weighted by spend (so a tiny test does not top the list). Peers = same client × platform × format in the period. Index 100 = peer average. Spend share index 100 = an even split of the peer group\'s spend.')
      + q(2, 'Where is budget leaking?',
        leaks.length ? `<span class="accent">${fmt(leakSpend, 'usdc')}</span> (${pct(leakSpend / (tot || 1), 0)} of spend) sits on ${leaks.length} creatives with below-par CTR that still take at least their fair share. Biggest: <b>${esc(leaks[0].name)}</b>.` : 'No budget leaks: every creative at or above fair share beats its peers.',
        tbl(leaks.slice(0, 15), cols), 'Leak = CTR index below 100 and spend share at or above fair share. Refresh or cut these first.')
      + q(3, 'Which formats win across clients?',
        best ? `<b>${esc(best.f)}</b> on <b>${esc(best.p)}</b> wins most clearly: <span class="accent">${Math.round(best.v)}</span> CTR index, i.e. ${Math.round(best.v - 100)}% more clicks than those clients' own baseline.` : 'No format × platform cell has enough clients to compare yet.',
        heat, 'Last 90 days. Each format is compared with its client × platform × month baseline, so clients of different sizes sit on one scale. Cells need ≥ 2 clients and ≥ 10 creatives.');
  }

  // Tab 3 · Fatigue
  function viewFatigue(d) {
    const k = d.kpi;
    const v = (m) => N(k, c(m));
    const high = v('high_creatives') || 0; const share = v('share_spend_high'); const w = v('cfi_weighted');
    const asOf = val(d.top[0], c('as_of_date'));
    const h1 = high ? `<span class="accent">${fmt(high, 'int')}</span> creatives need a refresh next sprint` : 'No creative is <span class="accent">highly fatigued</span>';
    const lede = `<b>${fmt(v('spend_l7_high'), 'usdc')}</b> of last-7-day spend (${pct(share, 0)}) sits on High-fatigue creatives. Spend-weighted CFI is <b>${isNum(w) ? Math.round(w) : '—'}${v('any_partial') > 0 ? '*' : ''}</b>${asOf ? `, as of ${longDate(asOf)}` : ''}. ${fmt(v('insufficient_creatives'), 'int')} creatives have too little data to score.`;
    const kpis = `<div class="kpis k4">${[
      kpiCard('CFI (spend-weighted)', isNum(w) ? `${Math.round(w)}${v('any_partial') > 0 ? '*' : ''}` : '—', undefined, '', level(w) ? `${level(w)} fatigue` : '', true),
      kpiCard('High (≥ 70)', fmt(high, 'int'), undefined, '', 'refresh next sprint'),
      kpiCard('Medium (40-70)', fmt(v('medium_creatives'), 'int'), undefined, '', 'add to next brief'),
      kpiCard('Scored', fmt(v('scored_creatives'), 'int'), undefined, '', `${fmt(v('insufficient_creatives'), 'int')} insufficient data`),
    ].join('')}</div>`;

    // matrix
    const geoSpend = {};
    for (const r of d.matrix) geoSpend[val(r, c('geo_value'))] = (geoSpend[val(r, c('geo_value'))] || 0) + (N(r, c('spend_l7')) || 0);
    const geos = Object.entries(geoSpend).sort((a, x) => x[1] - a[1]).slice(0, 14).map((x) => x[0]);
    const pubSpend = {};
    for (const r of d.matrix) pubSpend[val(r, c('publisher'))] = (pubSpend[val(r, c('publisher'))] || 0) + (N(r, c('spend_l7')) || 0);
    const pubs = Object.entries(pubSpend).sort((a, x) => x[1] - a[1]).map((x) => x[0]);
    const find = (geo, p) => d.matrix.find((r) => val(r, c('geo_value')) === geo && val(r, c('publisher')) === p);
    let worst = null;
    const matrix = geos.length ? `<div class="tbl-wrap"><table class="mx"><thead><tr><th class="rowh">Geo</th>${pubs.map((p) => `<th><span class="sw" style="background:${pubColor(p)}"></span>${esc(p)}</th>`).join('')}<th>Spend L7D</th></tr></thead><tbody>
      ${geos.map((geo) => `<tr><td class="rowh" title="${esc(geo)}">${esc(geo)}</td>${pubs.map((p) => {
        const r = find(geo, p);
        const x = r ? N(r, c('cfi_weighted')) : null;
        if (!isNum(x)) return '<td class="none" title="No scored creative">—</td>';
        const sp = N(r, c('spend_l7')) || 0;
        if (!worst || x * Math.sqrt(sp) > worst.score) worst = { geo, p, x, sp, score: x * Math.sqrt(sp) };
        return `<td class="${levelCls(x)} ${sp < 200 ? 'thin' : ''}" title="${esc(geo)} · ${esc(p)} · spend L7D ${fmt(sp, 'usd0')}">${Math.round(x)}${N(r, c('any_partial')) > 0 ? '*' : ''}</td>`;
      }).join('')}<td class="spend">${fmt(geoSpend[geo], 'usdc')}</td></tr>`).join('')}</tbody></table></div>
      <div class="legend" style="margin-top:8px"><i style="background:#FBE6E1"></i> High ≥ 70 <i style="background:#FCF0D9"></i> Medium 40-70 <i style="background:#E3F3EB"></i> Low &lt; 40 <i style="background:#F3F1EE"></i> — no data · * partial · faded = under $200 spend</div>`
      : '<p class="empty">No scored creatives for these filters.</p>';
    const mAnswer = worst ? `The hot spot is <b>${esc(worst.p)}</b> in <b>${esc(worst.geo)}</b>: CFI <span class="accent">${Math.round(worst.x)}</span> on ${fmt(worst.sp, 'usdc')} of last-7-day spend.` : 'Nothing to score for these filters.';

    const top = d.top;
    const topTbl = top.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="t">#</th><th class="t">Platform</th><th class="t">Geo</th><th class="t">Campaign</th><th class="t">Creative / Ad</th>
      <th class="t">Fatigue</th><th class="t">Recommended action</th><th class="n">CFI</th><th class="n">Spend L7D</th><th class="t">Main driver</th></tr></thead><tbody>
      ${top.map((r, i) => `<tr><td class="t muted">${i + 1}</td><td class="t"><span class="sw" style="background:${pubColor(val(r, c('publisher')))}"></span>${esc(val(r, c('publisher')))}</td>
        <td class="t">${esc(val(r, c('geo_value')))}</td><td class="t muted name" title="${esc(val(r, c('campaign')))}">${esc(val(r, c('campaign')))}</td>
        <td class="t name" title="${esc(val(r, c('ad_name')))}">${esc(val(r, c('ad_name')))}</td><td class="t">${levelBadge(val(r, c('fatigue_level')))}</td>
        <td class="t">${esc(val(r, c('recommended_action')))}</td><td class="n"><b>${isNum(val(r, c('cfi_score'))) ? Math.round(N(r, c('cfi_score'))) : '—'}${val(r, c('cfi_partial')) === 'Yes' || val(r, c('cfi_partial')) === true ? '*' : ''}</b></td>
        <td class="n">${fmt(N(r, c('spend_l7')), 'usd0')}</td><td class="t muted">${esc(val(r, c('main_driver')) || '')}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="empty ok">✓ No creative to refresh.</p>';
    const tAnswer = top.length ? `Start with <b>${esc(val(top[0], c('ad_name')))}</b> on ${esc(val(top[0], c('publisher')))} in ${esc(val(top[0], c('geo_value')))}: CFI ${Math.round(N(top[0], c('cfi_score')) || 0)}, driven by ${esc(String(val(top[0], c('main_driver')) || 'several signals').toLowerCase())}.` : 'Nothing to refresh.';

    const dr = d.drivers.map((r) => ({ k: val(r, c('main_driver')) || 'None', v: N(r, c('spend_l7')) || 0, n: N(r, c('scored_creatives')) || 0 })).filter((x) => x.k !== 'None');
    const dTot = sum(dr, (x) => x.v);
    const DCOL = { 'CTR decline': '#FF5A1F', 'Frequency (proxy)': '#111111', 'CPM increase': '#7B5BE3', 'CPA increase': '#E7A33E' };
    const dAnswer = dr.length ? `<b>${esc(dr.sort((a, x) => x.v - a.v)[0].k)}</b> is the main driver behind ${pct(dr[0].v / (dTot || 1), 0)} of scored spend.` : 'No driver stands out.';
    return hero(h1, lede)
      + kpis
      + q(1, 'Which creatives need a refresh, and where?', mAnswer, matrix,
        `Cell = spend-weighted CFI of that platform in that geo (last 7 days vs days 8-35). ${st.geoLevel === 'all' ? 'All geos uses the main table (every platform).' : 'Country / US state use the geo table, so LinkedIn and Reddit are not in it: pick All geos to see them.'}`,
        'geo × platform')
      + q(2, 'Top 10 refresh priorities', tAnswer, topTbl, 'Sorted by fatigue level, then CFI, then last-7-day spend. High ≥ 70 = refresh required next sprint · Medium 40-70 = add to next creative brief · Low = no refresh needed.')
      + q(3, 'Why are they fatigued?', dAnswer, bars(dr, { color: (x) => DCOL[x] || '#B9B4AE', total: dTot }),
        'CFI = 35% frequency (proxy: daily impressions growing while the campaign\'s delivery is flat) + 30% CTR decline + 20% CPM increase + 15% CPA increase. Only the worse direction counts; a 50% deterioration (100% for CPA) scores 100. * = a component had too little data and its weight was spread over the others.');
  }

  // Tab 4 · Where
  function viewWhere(d) {
    const k = d.kpi;
    const geos = d.geos.map((r) => ({ k: val(r, g('geo')), v: N(r, g('total_spend')) || 0, ctr: N(r, g('ctr')), cpa: N(r, g('cpa')), conv: N(r, g('conversions')) }));
    const tot = sum(geos, (x) => x.v) || N(k, g('total_spend')) || 0;
    const top3 = geos.slice(0, 3); const top3Share = sum(top3, (x) => x.v) / (tot || 1);
    const h1 = geos.length ? `<span class="accent">${esc(geos[0].k)}</span> takes ${pct(geos[0].v / (tot || 1), 0)} of spend` : 'No geo data';
    const lede = `Top 3 geos take <b>${pct(top3Share, 0)}</b> of ${fmt(tot, 'usdc')} · ${fmt(N(k, g('countries')), 'int')} countries and ${fmt(N(k, g('us_states')), 'int')} US states with spend. ${pct(N(k, g('share_spend_unknown_country')), 0)} of geo spend could not be placed.`;
    const avgCtr = N(k, g('ctr')); const avgCpa = N(k, g('cpa'));
    const big = geos.filter((x) => x.v >= 0.01 * tot && isNum(x.cpa) && x.conv >= 5);
    const bestCpa = [...big].sort((a, x) => a.cpa - x.cpa)[0]; const worstCpa = [...big].sort((a, x) => x.cpa - a.cpa)[0];
    const workAnswer = bestCpa ? `<b>${esc(bestCpa.k)}</b> converts cheapest at <span class="accent">${fmt(bestCpa.cpa, 'usd0')}</span> CPA (average ${fmt(avgCpa, 'usd0')}); <b>${esc(worstCpa.k)}</b> is the most expensive at ${fmt(worstCpa.cpa, 'usd0')}.` : 'Too few conversions per geo to compare CPA.';
    const rel = (x, avg, lowGood) => (isNum(x) && isNum(avg) && avg ? `<span class="${(x < avg) === lowGood ? 'pos' : 'neg'}">${chg(x / avg - 1)}</span>` : '—');
    const workTbl = big.length ? `<div class="tbl-wrap" style="max-height:420px"><table class="tbl"><thead><tr><th class="t">Geo</th><th class="n">Spend</th><th class="n">CTR</th><th class="n">vs avg</th><th class="n">Conversions</th><th class="n">CPA</th><th class="n">vs avg</th></tr></thead><tbody>
      ${big.slice(0, 20).map((x) => `<tr><td class="t name">${esc(x.k)}</td><td class="n">${fmt(x.v, 'usdc')}</td><td class="n">${pct(x.ctr, 2)}</td><td class="n">${rel(x.ctr, avgCtr, false)}</td>
        <td class="n">${fmt(x.conv, 'int')}</td><td class="n">${fmt(x.cpa, 'usd0')}</td><td class="n">${rel(x.cpa, avgCpa, true)}</td></tr>`).join('')}</tbody></table></div>`
      : '<p class="empty">No geo with 1%+ of spend and 5+ conversions.</p>';
    const leaders = top3.concat(geos.slice(3, 8)).map((geo) => {
      const rows = d.creatives.filter((r) => val(r, g('geo')) === geo.k);
      const r = rows[0];
      return r ? { geo: geo.k, name: val(r, ca('ad_name')) || '(name not in creative table)', pub: val(r, g('publisher')), v: N(r, g('total_spend')), ctr: N(r, g('ctr')), share: N(r, g('total_spend')) / (geo.v || 1) } : null;
    }).filter(Boolean);
    const leadTbl = leaders.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th class="t">Geo</th><th class="t">Leading creative</th><th class="t">Platform</th><th class="n">Spend</th><th class="n">Share of geo</th><th class="n">CTR</th></tr></thead><tbody>
      ${leaders.map((x) => `<tr><td class="t name">${esc(x.geo)}</td><td class="t name" title="${esc(x.name)}">${esc(x.name)}</td><td class="t"><span class="sw" style="background:${pubColor(x.pub)}"></span>${esc(x.pub)}</td>
        <td class="n">${fmt(x.v, 'usdc')}</td><td class="n">${pct(x.share, 0)}</td><td class="n">${pct(x.ctr, 2)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No creative data per geo.</p>';
    const conc = leaders.filter((x) => x.share >= 0.5);
    return hero(h1, lede)
      + `<div class="grid g-1-1">${q(1, 'Where does the spend go?', geos.length ? `<b>${esc(geos[0].k)}</b>, <b>${esc(geos[1]?.k || '—')}</b> and <b>${esc(geos[2]?.k || '—')}</b> take ${pct(top3Share, 0)} of geo spend.` : 'No geo spend.',
        bars(geos.slice(0, 12), { total: tot, color: (x, i) => 'var(--ink)' }), 'US is split by state where the platform reports it; other countries are whole.')}
        ${q(2, 'Where does it work best?', workAnswer, workTbl, 'Geos with at least 1% of spend and 5 conversions. vs avg compares with the geo-table average for the same filters.')}</div>`
      + q(3, 'Which creative leads in each top geo?',
        leaders.length ? `${conc.length ? `In ${conc.length} of ${leaders.length} top geos a single creative takes half the spend or more: a localised variant could reduce the risk of fatigue there.` : 'Spend in the top geos is spread over several creatives.'}` : 'No creative data per geo.',
        leadTbl, 'Creative names come from the main creative table (same Ad Key). Rows need 1,000+ impressions.')
      + '<p class="note">Geo coverage: LinkedIn and Reddit do not report geo; Microsoft PMax (~14% of Microsoft spend) and ~1% of Google spend have no geo; The Trade Desk is indicative. Totals here are a little below the Pulse tab.</p>';
  }

  // Tab 5 · Pipeline & health
  function viewPipeline(d) {
    const rows = d.rows.map((r) => ({ first: String(val(r, s('first_active')) || '').slice(0, 10), days: N(r, s('days_live')), spend: N(r, s('spend')) || 0, isNew: val(r, s('is_new_in_period')) === 'Yes' }));
    const tot = sum(rows, (r) => r.spend);
    const fresh = rows.filter((r) => r.isNew);
    const newShare = sum(fresh, (r) => r.spend) / (tot || 1);
    const old = rows.filter((r) => r.days > 60); const oldShare = sum(old, (r) => r.spend) / (tot || 1);
    const h1 = `<span class="accent">${fmt(fresh.length, 'int')}</span> new creatives in the last ${period().days} days`;
    const lede = `They took <b>${pct(newShare, 0)}</b> of spend. <b class="${oldShare > 0.6 ? 'down' : 'up'}">${pct(oldShare, 0)}</b> of spend runs on creatives live for over 60 days.`;
    // launches per week (last 12 weeks, from first_active of creatives with spend in the period)
    const weekOf = (iso) => { const dt = new Date(`${iso}T00:00:00Z`); const day = (dt.getUTCDay() + 6) % 7; dt.setUTCDate(dt.getUTCDate() - day); return dt.toISOString().slice(0, 10); };
    const latest = rows.reduce((m, r) => (r.first > m ? r.first : m), '');
    const weeks = [];
    if (latest) { let w = weekOf(latest); for (let i = 0; i < 12; i++) { weeks.unshift(w); const dt = new Date(`${w}T00:00:00Z`); dt.setUTCDate(dt.getUTCDate() - 7); w = dt.toISOString().slice(0, 10); } }
    const counts = weeks.map((w) => rows.filter((r) => r.first && weekOf(r.first) === w).length);
    const maxC = Math.max(...counts, 1);
    // The latest week is usually partial: judge the pipeline on the last full week vs the weeks before it.
    const full = counts.slice(0, -1);
    const lastFull = full.length ? full[full.length - 1] : 0;
    const avg = full.length > 1 ? full.slice(0, -1).reduce((a, x) => a + x, 0) / (full.length - 1) : 0;
    const cols = weeks.length ? `<div class="cols">${weeks.map((w, i) => `<div class="col ${i === weeks.length - 1 ? 'last' : ''}" title="Week of ${shortDate(w)}: ${counts[i]} launches"><span class="cval">${counts[i]}</span><span class="cbar" style="height:${(130 * counts[i] / maxC).toFixed(0)}px"></span><span class="clab">${shortDate(w)}</span></div>`).join('')}</div>` : '<p class="empty">No launches found.</p>';
    const launchAnswer = weeks.length ? `<b>${lastFull}</b> launches in the last full week vs <b>${avg.toFixed(1)}</b> a week on average before that.${lastFull < avg * 0.6 ? ' <b class="bad">The pipeline is slowing</b>: brief new creatives before fatigue sets in.' : lastFull > avg * 1.4 ? ' <b class="good">The pipeline is picking up.</b>' : ''}` : 'No launches in the period.';
    const buckets = [['0-14 days', 0, 14], ['15-30', 15, 30], ['31-60', 31, 60], ['61-120', 61, 120], ['120+ days', 121, 1e9]]
      .map(([k, a, z]) => ({ k, v: sum(rows.filter((r) => r.days >= a && r.days <= z), (r) => r.spend) }));
    const AGE = { '0-14 days': '#FF5A1F', '15-30': '#FF8F66', '31-60': '#B9B4AE', '61-120': '#5E5A56', '120+ days': '#111111' };
    const ageAnswer = `${pct(oldShare, 0)} of spend is on creatives older than 60 days${oldShare > 0.6 ? ': <b class="bad">the account leans on old work</b>, check the Fatigue tab' : ''}.`;
    // freshness + data quality
    const fr2 = d.fresh.map((r) => ({ pub: val(r, fr('publisher')), feed: val(r, fr('feed_type')), max: val(r, fr('max_date')), days: N(r, fr('days_behind')) }));
    const late = fr2.filter((x) => x.days > 2);
    const fb2 = (x) => (x.days <= 1 ? '<span class="badge good">on time</span>' : x.days <= 3 ? `<span class="badge warn">${x.days}d</span>` : `<span class="badge bad">${x.days}d</span>`);
    const dq = d.dq; const dv = (m) => N(dq, b(m));
    const stat = (label, v, warnAt, sub) => `<div class="stat ${isNum(v) && v > warnAt ? 'warn' : 'good'}"><span class="kpi-label">${label}</span><span class="stat-val">${pct(v, 0)}</span><span class="sub">${sub}</span></div>`;
    const trust = late.length ? `<b class="bad">${late.length} feed${late.length > 1 ? 's are' : ' is'} late</b>: ${late.slice(0, 3).map((x) => `${esc(x.pub)} ${esc(String(x.feed).toLowerCase())} (${x.days}d)`).join(', ')}. The rest is fresh through ${longDate(val(dq, b('data_through')))}.` : `All feeds are fresh through ${longDate(val(dq, b('data_through')))}.`;
    return hero(h1, lede)
      + `<div class="grid g-1-1">${q(1, 'Are we launching enough new creatives?', launchAnswer, cols, 'Creatives with spend in the period, by the week they first delivered. Orange = the current (partial) week, so it is left out of the comparison.')}
        ${q(2, 'Is the budget running on old creatives?', ageAnswer, bars(buckets, { total: tot, color: (k) => AGE[k] }), 'Age = days from first to last delivery. Old is not bad by itself; old and fatigued is.')}</div>`
      + q(3, 'Can we trust the data?', trust,
        `<div class="stats">${stat('Spend flagged USD', dv('share_spend_usd_flagged'), 2, 'rest: NOT DESCRIBED (Meta, Reddit) counted as USD')}
          ${stat('Non-USD spend left out', dv('share_spend_non_usd'), 0.01, 'accounts billing in another currency')}
          ${stat('Spend with unknown format', dv('share_spend_unknown_format'), 0.15, 'cannot be benchmarked by format')}
          ${stat('Spend not on client roster', dv('share_spend_off_roster'), 0.25, 'In_Client_Roster = false')}</div>
         <div class="tbl-wrap" style="max-height:300px"><table class="tbl"><thead><tr><th class="t">Platform</th><th class="t">Feed</th><th class="t">Latest date</th><th class="t">Status</th></tr></thead><tbody>
         ${fr2.map((x) => `<tr><td class="t"><span class="sw" style="background:${pubColor(x.pub)}"></span>${esc(x.pub)}</td><td class="t muted">${esc(x.feed)}</td><td class="t">${longDate(x.max)}</td><td class="t">${fb2(x)}</td></tr>`).join('')}</tbody></table></div>`,
        'Latest date with data per platform and feed, compared with today. Amber = 2-3 days behind, red = more.');
  }

  const VIEWS = { pulse: viewPulse, winners: viewWinners, fatigue: viewFatigue, where: viewWhere, pipeline: viewPipeline };

  // ------------------------------------------------------------------ paint + events
  function paint() {
    const t = st.tab;
    let body;
    if (err[t]) {
      const notDeployed = /404|not found/i.test(err[t]);
      body = `<div class="card err"><b>${notDeployed ? 'This explore is not deployed yet.' : 'Could not load this tab.'}</b>
        <p class="note" style="color:inherit">${esc(err[t])}</p><button class="btn" data-act="retry">Try again</button></div>`;
    } else if (!data[t]) body = skeleton();
    else {
      try { body = VIEWS[t](data[t]); } catch (e) { body = `<div class="card err"><b>Could not draw this tab.</b><p class="note" style="color:inherit">${esc(e.message)}</p></div>`; }
    }
    el.innerHTML = `${header()}${controls()}<main class="body ${busy[t] && data[t] ? 'is-busy' : ''}">${body}</main>${foot()}`;
  }

  el.addEventListener('click', (e) => {
    const x = e.target.closest('button,a');
    if (!x) return;
    if (x.dataset.tab && x.dataset.tab !== st.tab) { st.tab = x.dataset.tab; if (data[st.tab]) paint(); load(); }
    else if (x.dataset.period && x.dataset.period !== st.period) set({ period: x.dataset.period });
    else if (x.dataset.geo && x.dataset.geo !== st.geoLevel) { st.geoLevel = x.dataset.geo; delete data.fatigue; load(); }
    else if (x.dataset.act === 'retry') load();
    else if (x.dataset.act === 'dash' && host.openDashboard) host.openDashboard(DASH);
  });
  el.addEventListener('change', (e) => {
    const k = e.target.dataset.k;
    if (k) set({ [k]: e.target.value });
  });

  paint();
  loadOptions();
  load();
}
