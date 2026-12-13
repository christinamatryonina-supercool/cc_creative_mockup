// DEPT Creative Pulse: the app. Plain DOM + template strings; every query goes through api.run().
import css from './styles.css';
import mark from './dept-mark.svg';
import {
  EX, DASH, b, s, fb, fr, g, c, ca, CFI_GEO, CFI_LEVELS, CFI_COMPONENTS, cfiTone, PERIODS, BENCH_PERIODS, FILTER_FIELDS, DATE_FIELD, KPIS, TREND_METRICS,
  pubColor, fmtColor, SIGNALS, QUADRANTS, GLOSSARY,
} from './model.js';
import { fmt, fmtChg, fmtIdx, idxTone, tone, arrow, esc, isNum, longDate, shortDate } from './format.js';
import { loaderBlock, rotateLines } from './loader.js';
import { sparkline, stackedWithLine, stack100, quadrant, fatigueCurve, indexGauge } from './charts.js';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'board', label: 'Leaderboard' },
  { key: 'creative', label: 'Creative' },
  { key: 'fatigue', label: 'Fatigue' },
  { key: 'geo', label: 'Geo' },
  { key: 'bench', label: 'Benchmarks' },
  { key: 'health', label: 'Data health' },
];

const N = (v) => (isNum(v) ? Number(v) : 0);

// theme: { variant: 'pulse' (default, DEPT Pulse look) | 'suite' (Reporting Suite look), css, title, logo }
export function createApp(root, api, host = {}, theme = {}) {
  const T = { variant: 'pulse', css, title: 'Creative Pulse', logo: mark, ...theme };
  const suite = T.variant === 'suite';
  const pend = {}; // suite: staged filter values until Apply
  const st = {
    tab: 'overview', period: 'd30', benchPeriod: 'd90', trend: 'ctr',
    client: '', publisher: '', channel: '', format: '', conv: '',
    creative: null, board: { signal: 'All', q: '', sort: 'spend', dir: -1, ranked: true },
    benchMetric: 'ctr', dark: false, glossary: false,
    cfiGeo: 'country', cfi: { level: 'All', geo: '', minSpend: 0 }, geoLoc: 'both', lag: null,
  };
  const opts = { clients: [], publishers: [], channels: [], formats: [], convs: [] };
  const cache = new Map();
  let ticket = 0;

  // ------------------------------------------------------------------ queries

  function filtersFor(ex, { date = true, extra = {}, dateExpr } = {}) {
    const f = {};
    if (date && DATE_FIELD[ex]) f[DATE_FIELD[ex]] = dateExpr || PERIODS.find((p) => p.key === st.period).expr;
    for (const k of Object.keys(FILTER_FIELDS)) {
      const fld = FILTER_FIELDS[k][ex];
      if (fld && st[k]) f[fld] = k === 'conv' ? st[k] : st[k].replace(/,/g, '^,');
    }
    return { ...f, ...extra };
  }

  async function q(ex, fields, { filters = {}, sorts = [], limit = 500 } = {}) {
    const key = JSON.stringify([ex, fields, filters, sorts, limit]);
    if (cache.has(key)) return cache.get(key);
    const p = api.run({ explore: EX[ex], fields, filters, sorts, limit }).catch((e) => { cache.delete(key); throw e; });
    cache.set(key, p);
    return p;
  }

  const scoreFields = [
    s('ad_key'), s('ad_name'), s('client'), s('publisher'), s('campaign'), s('creative_format'), s('media_channel'),
    s('days_live'), s('first_active'), s('is_new_in_period'), s('spend'), s('impressions'), s('clicks'), s('conversions'),
    s('ctr'), s('vcr'), s('cpa'), s('ctr_index'), s('vcr_index'), s('cpm_index'), s('cpa_index'),
    s('spend_share_index'), s('peer_creatives'), s('signal'), s('budget_quadrant'), s('ctr_vs_launch'),
  ];
  const scorecard = () => q('score', scoreFields, { filters: filtersFor('score'), sorts: [`${s('spend')} desc`], limit: 3000 });

  // ------------------------------------------------------------------ shell

  root.innerHTML = `<style>${T.css}</style><div class="cp"></div>`;
  const el = root.querySelector('.cp');

  function shell() {
    if (suite) return suiteShell();
    const per = PERIODS.find((p) => p.key === st.period);
    el.className = `cp${st.dark ? ' dark' : ''}`;
    el.innerHTML = `
      <header class="hero">
        <div class="brand">
          <span class="mark">${mark}</span>
          <div><h1>Creative Pulse</h1>
            <div class="sub">Cross-client creative performance · which creatives earn their spend, on which publishers, in which formats</div></div>
          <div class="hero-right">
            <span class="fresh" id="fresh"><i></i>loading…</span>
            <button class="icon-btn" data-act="glossary" title="How to read this">? How to read</button>
            <button class="icon-btn" data-act="theme" title="Light / dark">${st.dark ? '☀' : '☾'}</button>
            ${host.openDashboard ? '<button class="icon-btn" data-act="lookml" title="Open the LookML dashboard">↗ Looker</button>' : ''}
          </div>
        </div>
        <nav class="tabs">${TABS.map((t) => `<button class="tab${st.tab === t.key ? ' on' : ''}" data-act="tab" data-v="${t.key}">${t.label}${t.key === 'creative' && st.creative ? ' ●' : ''}</button>`).join('')}</nav>
      </header>
      <div class="bar">
        ${st.tab === 'fatigue' ? `<div class="grp"><label>CFI geo level</label><div class="seg">${CFI_GEO.map((x) => `<button data-act="cfiGeo" data-v="${x.key}" class="${st.cfiGeo === x.key ? 'on' : ''}">${x.label}</button>`).join('')}</div></div>`
          : st.tab === 'bench' ? `<div class="grp"><label>Benchmark window</label><div class="seg">${BENCH_PERIODS.map((p) => `<button data-act="benchPeriod" data-v="${p.key}" class="${st.benchPeriod === p.key ? 'on' : ''}">${p.label}</button>`).join('')}</div></div>`
          : `<div class="grp"><label>Period</label><div class="seg">${PERIODS.map((p) => `<button data-act="period" data-v="${p.key}" class="${st.period === p.key ? 'on' : ''}">${p.label}</button>`).join('')}</div></div>`}
        ${sel('client', 'Client', opts.clients)}
        ${st.tab === 'bench' ? '' : sel('publisher', 'Publisher', opts.publishers)}
        ${sel('channel', 'Channel', opts.channels)}
        ${['bench', 'fatigue', 'geo'].includes(st.tab) ? '' : sel('format', 'Format', opts.formats)}
        ${['bench', 'health', 'fatigue'].includes(st.tab) ? '' : sel('conv', 'Conversion', opts.convs, 'Primary per client')}
        <span class="compare">${st.tab === 'fatigue' ? '<b>Last 7 days</b> vs days 8-35 · fixed windows' : st.tab === 'bench' ? `Indexed vs each client's own baseline · ${BENCH_PERIODS.find((p) => p.key === st.benchPeriod).label}` : `<b>${per.label}</b> vs the same number of days before`}</span>
      </div>
      <main class="page" id="page"></main>
      ${st.glossary ? glossary() : ''}`;
  }

  function sel(key, label, list, empty = 'All') {
    if (suite) return ssSel(key, label, list.map((v) => [v, v]), empty);
    return `<div class="grp"><label>${label}</label><select class="select" data-act="sel" data-k="${key}">
      <option value="">${empty}</option>${list.map((v) => `<option value="${esc(v)}"${st[key] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></div>`;
  }

  // ---------------------------------------------------------------- Reporting Suite shell
  // Checkr Reporting Suite pattern: client wordmark | product + status, pill tabs; a staged filter bar
  // (Choose client, Selected conversion first) with Apply; view header with the question the view
  // answers; (i) tooltips in one fixed floating layer.

  const QUESTIONS = {
    overview: 'Which creatives earn their spend?',
    board: 'Which creatives get more budget, a refresh, or a cut?',
    creative: 'Is this creative still working, and is it tiring?',
    fatigue: 'Which creatives need a refresh, and where?',
    geo: 'Where does the spend go, and where does it work?',
    bench: 'Which formats beat the client\'s own baseline?',
    health: 'Can the numbers be trusted?',
  };
  const VIEW_SUB = {
    overview: 'Headline numbers vs the previous period, weekly spend and efficiency, where formats are tested, and the top creatives.',
    board: 'Every creative in the period, indexed against its peers (same client × publisher × format = 100), with a signal per creative.',
    creative: 'One creative against its peer group: fatigue curve, efficiency indices and every conversion type it reports.',
    fatigue: 'Creative Fatigue Index per creative × platform × geo: last 7 days against days 8-35, with the action it calls for.',
    geo: 'Spend, CTR and CPA by country and US state, and the creatives that work best in each. LinkedIn and Reddit have no geo data.',
    bench: 'Format × publisher, indexed against each client\'s own baseline. Hidden under 2 clients or 10 creatives.',
    health: 'What is in, and what is left out of, the numbers; freshest date per feed.',
  };

  const cur = (k) => (k in pend ? pend[k] : st[k]);
  const changed = (k) => k in pend && pend[k] !== st[k];
  const dirty = () => Object.keys(pend).some(changed);
  const info = (t) => `<span class="ss-info" tabindex="0" data-tip="${esc(t)}">i</span>`;
  const DEFAULTS = { period: 'd30', benchPeriod: 'd90', cfiGeo: 'country', client: '', publisher: '', channel: '', format: '', conv: '' };

  function ssSel(key, label, pairs, empty, tip, cls = '') {
    const v = cur(key);
    const on = st[key] !== DEFAULTS[key] ? ' on' : '';
    return `<div class="ss-pill${on}${changed(key) ? ' dirty' : ''}${cls ? ` ${cls}` : ''}"><label>${label}${tip ? info(tip) : ''}</label><select data-act="sel" data-k="${key}" aria-label="${esc(label)}">
      ${empty == null ? '' : `<option value="">${esc(empty)}</option>`}${pairs.map(([val, lab]) => `<option value="${esc(val)}"${v === val ? ' selected' : ''}>${esc(lab)}</option>`).join('')}</select></div>`;
  }

  function wordmark() {
    if (!st.client) return `<span class="ss-logo">${T.logo}</span><span class="ss-word all">All clients</span>`;
    return `<span class="ss-word">${esc(st.client)}</span>`;
  }

  function suiteShell() {
    const bench = st.tab === 'bench';
    const per = PERIODS.find((p) => p.key === st.period);
    const tab = TABS.find((t) => t.key === st.tab);
    el.className = `cp suite${st.dark ? ' dark' : ''}`;
    el.innerHTML = `
      <div class="ss-shell">
        <header class="ss-top">
          <div class="ss-brand">${wordmark()}
            <div><h1>${esc(T.title)}</h1><p id="fresh" class="ss-live">Checking data…</p></div></div>
          <nav class="ss-tabs" role="tablist">${TABS.map((t) => `<button role="tab" class="ss-tab" aria-selected="${st.tab === t.key}" data-act="tab" data-v="${t.key}">${t.label}${t.key === 'creative' && st.creative ? '<i class="ss-dot"></i>' : ''}</button>`).join('')}</nav>
          <div class="ss-tools">
            <button class="ss-btn ghost" data-act="glossary">How to read</button>
            <button class="ss-btn ghost sq" data-act="theme" title="Light / dark">${st.dark ? '☀' : '☾'}</button>
            ${host.openDashboard ? '<button class="ss-btn ghost" data-act="lookml" title="Open the LookML dashboard">Looker ↗</button>' : ''}
          </div>
        </header>
        <div class="ss-fbar">
          ${ssSel('client', 'Choose client', opts.clients.map((v) => [v, v]), 'All clients', 'One client gives one clear picture: every number, peer group and benchmark below is that client only. All clients compares them side by side.', 'key')}
          ${bench || st.tab === 'health' || st.tab === 'fatigue' ? '' : ssSel('conv', 'Selected conversion', opts.convs.map((v) => [v, v]), 'Primary (per publisher)', 'Conversion types are never added up. Primary: each client × publisher\'s main conversion, set in manifest.lkml. Pick a type to use that one everywhere. The list follows the chosen client.', 'key')}
          ${st.tab === 'fatigue' ? ssSel('cfiGeo', 'CFI geo level', CFI_GEO.map((x) => [x.key, x.label]), null, 'Country / US state use the geo table (no LinkedIn, Reddit). All geos scores each creative once across geos, every publisher.')
            : bench ? ssSel('benchPeriod', 'Benchmark window', BENCH_PERIODS.map((p) => [p.key, p.label]), null, 'Each creative-month is indexed against its client × publisher × month baseline, so formats need some history.')
            : ssSel('period', 'Period', PERIODS.map((p) => [p.key, p.label]), null, 'Compared with the same number of days just before.')}
          ${bench ? '' : sel('publisher', 'Publisher', opts.publishers)}
          ${sel('channel', 'Media channel', opts.channels)}
          ${bench || st.tab === 'fatigue' || st.tab === 'geo' ? '' : sel('format', 'Creative format', opts.formats)}
          <div class="ss-fact">
            <span class="ss-unapplied"${dirty() ? '' : ' hidden'}>Unapplied changes</span>
            <button class="ss-btn" data-act="reset">Reset</button>
            <button class="ss-btn primary" data-act="apply"${dirty() ? '' : ' disabled'}>Apply</button>
          </div>
        </div>
        <div class="ss-vhead"><div><h1>${tab.label}</h1><p class="ss-q">${QUESTIONS[st.tab]}</p><p>${VIEW_SUB[st.tab]}</p></div>
          <span class="ss-scope">${st.client ? `<b>${esc(st.client)}</b> · ` : 'All clients · '}${st.tab === 'fatigue' ? '<b>last 7 days</b> vs days 8-35' : bench ? `indexed vs each client's own baseline · <b>${BENCH_PERIODS.find((p) => p.key === st.benchPeriod).label}</b>` : `<b>${per.label}</b> vs the same number of days before`}</span></div>
        <main class="page" id="page"></main>
      </div>
      <div class="ss-tipfloat" hidden></div>
      ${st.glossary ? glossary() : ''}`;
  }

  function syncDirty() {
    const d = dirty();
    const a = el.querySelector('[data-act="apply"]'); if (a) a.disabled = !d;
    const u = el.querySelector('.ss-unapplied'); if (u) u.hidden = !d;
    el.querySelectorAll('.ss-pill').forEach((p) => { const k = p.querySelector('select')?.dataset.k; p.classList.toggle('dirty', !!k && changed(k)); });
  }

  function showTip(t) {
    const tip = el.querySelector('.ss-tipfloat');
    if (!tip) return;
    tip.textContent = t.dataset.tip;
    tip.hidden = false;
    const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2, y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    x = Math.max(8, Math.min(x, innerWidth - w - 8));
    tip.style.left = `${x}px`; tip.style.top = `${Math.max(8, y)}px`;
  }
  const hideTip = () => { const tip = el.querySelector('.ss-tipfloat'); if (tip) tip.hidden = true; };

  function glossary() {
    return `<div class="drawer-bg" data-act="glossary"></div><aside class="drawer"><div class="drawer-head"><h3>How to read ${esc(T.title)}</h3><button class="x" data-act="glossary">✕</button></div>
      ${GLOSSARY.map(([t, d]) => `<div class="gl"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}
      <div class="gl"><b>Signals</b>${Object.entries(SIGNALS).map(([k, v]) => `<p><span class="pill ${v.tone}">${k}</span> ${esc(v.hint)}</p>`).join('')}</div></aside>`;
  }

  // ------------------------------------------------------------------ render

  async function render() {
    shell();
    const page = el.querySelector('#page');
    const my = ++ticket;
    page.innerHTML = skeleton();
    const stopLines = rotateLines(page, '.loading p');
    try {
      const html = await ({ overview, board, creative, fatigue, geo, bench, health })[st.tab]();
      stopLines();
      if (my === ticket) page.innerHTML = lagBanner() + html;
      if (my === ticket) freshBadge();
    } catch (e) {
      stopLines();
      if (my === ticket) page.innerHTML = `<div class="card err"><h3>Could not load this view</h3><pre>${esc(e && e.message || e)}</pre></div>`;
    }
  }

  function lagBanner() {
    if (!st.lag) return '';
    return `<div class="lag"><b>Data lag:</b> ${esc(st.lag.pub)} ${st.lag.feed ? `${esc(String(st.lag.feed).toLowerCase())} ` : ''}is ${st.lag.days} days behind, so recent days under-count it. <button class="link" data-act="tab" data-v="health">See data health →</button></div>`;
  }

  const skeleton = () => `${loaderBlock()}<div class="row c4">${'<div class="card sk"></div>'.repeat(4)}</div><div class="row c2"><div class="card sk tall"></div><div class="card sk tall"></div></div>`;

  async function freshBadge() {
    try {
      const rows = await q('fresh', [fr('publisher'), fr('max_date'), fr('days_behind')], { sorts: [`${fr('days_behind')} desc`], limit: 50 });
      const node = el.querySelector('#fresh');
      if (!node || !rows.length) return;
      const latest = rows.map((r) => r[fr('max_date')]).sort().pop();
      const worst = rows.reduce((m, r) => (N(r[fr('days_behind')]) > N(m[fr('days_behind')]) ? r : m), rows[0]);
      const bad = N(worst[fr('days_behind')]) > 3;
      const lag = bad ? { pub: worst[fr('publisher')], days: N(worst[fr('days_behind')]), feed: worst[fr('feed_type')] } : null;
      if (JSON.stringify(lag) !== JSON.stringify(st.lag)) {
        st.lag = lag;
        const page = el.querySelector('#page');
        page?.querySelector('.lag')?.remove();
        if (lag && page) page.insertAdjacentHTML('afterbegin', lagBanner());
      }
      if (suite) {
        node.className = `ss-live${bad ? ' stale' : ''}`;
        node.innerHTML = bad ? `<i></i>Data through ${longDate(latest)} · ${esc(worst[fr('publisher')])} ${N(worst[fr('days_behind')])}d behind`
          : `<i></i>Up to date · data through ${longDate(latest)}`;
        return;
      }
      node.className = `fresh${bad ? ' stale' : ''}`;
      node.innerHTML = `<i></i>Data through <b>${longDate(latest)}</b>${bad ? ` · ${esc(worst[fr('publisher')])} ${N(worst[fr('days_behind')])}d behind` : ''}`;
    } catch { /* badge is optional */ }
  }

  // ------------------------------------------------------------------ overview

  async function overview() {
    const kf = KPIS.flatMap((k) => [b(`${k.m}_cur`), b(`${k.m}_prev`), b(`${k.m}_chg`)]);
    const daily = [b('days_into_period'), b('period'), b('total_spend'), b('total_impressions'), b('total_clicks'),
      b('total_video_completions'), b('total_video_base'), b('selected_conversions'), b('active_creatives')];
    const weekF = [b('date_week'), b('publisher'), b('total_spend'), b('total_clicks'), b('total_impressions'),
      b('total_video_completions'), b('total_video_base'), b('selected_conversions')];
    const [k, d, wk, mix, sc] = await Promise.all([
      q('perf', kf, { filters: filtersFor('perf'), limit: 1 }),
      q('perf', daily, { filters: filtersFor('perf'), sorts: [b('days_into_period')], limit: 2000 }),
      q('perf', weekF, { filters: filtersFor('perf', { extra: { [b('period')]: 'Current' } }), sorts: [b('date_week')], limit: 2000 }),
      q('perf', [b('publisher'), b('creative_format_group'), b('total_spend')], { filters: filtersFor('perf', { extra: { [b('period')]: 'Current' } }), limit: 500 }),
      scorecard(),
    ]);
    const K = k[0] || {};
    return `
      ${secHead(1, 'Headline numbers', 'Selected period vs the same number of days just before · hover a card for its definition')}
      <div class="row c4">${KPIS.map((x) => kpiCard(x, K, d)).join('')}</div>
      ${await actionPlan(sc)}
      ${secHead(2, 'Spend and efficiency by week', 'Columns: spend per publisher · line: the metric you pick · orange dots: creatives launched that week')}
      <div class="row c-wide">
        <div class="card">${trendCard(wk, sc)}</div>
        <div class="card">${signalCard(sc)}</div>
      </div>
      ${secHead(3, 'Where formats are tested', '100% of spend per publisher, by creative format · thin slices are formats that are barely tested there')}
      <div class="row"><div class="card">${mixCard(mix)}</div></div>
      ${secHead(4, 'Top creatives by spend', 'Ranked with ≥ 1,000 impressions · index 100 = peer average (same client × publisher × format) · click a row for the creative')}
      <div class="row"><div class="card flush">${boardTable(sc.filter((r) => N(r[s('impressions')]) >= 1000).slice(0, 12), { compact: true })}
        <div class="card-foot"><button class="link" data-act="tab" data-v="board">See all ${sc.length.toLocaleString('en-US')} creatives →</button></div></div></div>`;
  }

  function secHead(n, title, sub) {
    return `<div class="sec"><span class="num">${n}</span><h2>${title}</h2><span class="sub">${sub}</span></div>`;
  }

  function kpiCard(x, K, daily) {
    const cur = K[b(`${x.m}_cur`)], prev = K[b(`${x.m}_prev`)], chg = K[b(`${x.m}_chg`)];
    const t = tone(chg, x.good, 'pct');
    const series = (per) => daily.filter((r) => r[b('period')] === per).map((r) => dayVal(x.key, r));
    return `<div class="card kpi${x.hero ? ' hero-kpi' : ''}"${suite ? '' : ` title="${esc(x.desc)}"`}>
      <div class="kpi-top"><span class="kpi-label">${x.label}</span>${x.sub ? `<span class="kpi-sub">${x.sub}</span>` : ''}${suite ? info(x.desc) : ''}</div>
      <div class="kpi-val">${fmt(cur, x.fmt)}</div>
      <div class="kpi-cmp"><span class="chip ${t}">${arrow(chg)} ${fmtChg(chg)}</span><span class="was">was ${fmt(prev, x.fmt)}</span></div>
      ${sparkline(series('Current'), series('Previous'), { id: x.key })}
    </div>`;
  }

  function dayVal(key, r) {
    const v = (n) => N(r[b(n)]);
    switch (key) {
      case 'spend': return v('total_spend');
      case 'impr': return v('total_impressions');
      case 'ctr': return v('total_impressions') ? v('total_clicks') / v('total_impressions') : null;
      case 'cpm': return v('total_impressions') ? (1000 * v('total_spend')) / v('total_impressions') : null;
      case 'vcr': return v('total_video_base') ? v('total_video_completions') / v('total_video_base') : null;
      case 'conv': return v('selected_conversions');
      case 'cpa': return v('selected_conversions') ? v('total_spend') / v('selected_conversions') : null;
      case 'active': return v('active_creatives');
      default: return null;
    }
  }

  function trendCard(rows, sc) {
    const tm = TREND_METRICS.find((t) => t.key === st.trend);
    const weeks = [...new Set(rows.map((r) => r[b('date_week')]))].sort();
    const pubs = [...new Set(rows.map((r) => r[b('publisher')]))];
    const totalBy = (p) => rows.filter((r) => r[b('publisher')] === p).reduce((a, r) => a + N(r[b('total_spend')]), 0);
    pubs.sort((a, c) => totalBy(c) - totalBy(a));
    const launches = {};
    for (const r of sc) {
      if (r[s('is_new_in_period')] !== 'Yes' && r[s('is_new_in_period')] !== true) continue;
      const d = r[s('first_active')];
      if (!d) continue;
      const wkStart = weeks.filter((w) => w <= String(d).slice(0, 10)).pop();
      if (wkStart) launches[wkStart] = (launches[wkStart] || 0) + 1;
    }
    const data = weeks.map((w) => {
      const rs = rows.filter((r) => r[b('date_week')] === w);
      const agg = rs.reduce((a, r) => ({
        spend: a.spend + N(r[b('total_spend')]), clicks: a.clicks + N(r[b('total_clicks')]), impr: a.impr + N(r[b('total_impressions')]),
        vc: a.vc + N(r[b('total_video_completions')]), vden: a.vden + N(r[b('total_video_base')]), conv: a.conv + N(r[b('selected_conversions')]),
      }), { spend: 0, clicks: 0, impr: 0, vc: 0, vden: 0, conv: 0 });
      return {
        label: shortDate(w),
        stacks: pubs.map((p) => ({ key: p, color: pubColor(p), value: N(rs.find((r) => r[b('publisher')] === p)?.[b('total_spend')]) })),
        line: tm.calc(agg), launches: launches[w] || 0,
      };
    });
    return `<div class="card-head"><div><h3>Spend by week, per publisher · ${tm.label} line</h3><div class="hint">Weeks start Monday · current period only</div></div>
      <div class="end"><div class="seg sm">${TREND_METRICS.map((t) => `<button data-act="trend" data-v="${t.key}" class="${st.trend === t.key ? 'on' : ''}">${t.label}</button>`).join('')}</div></div></div>
      ${weeks.length ? stackedWithLine(data, { lineLabel: tm.label, lineFmt: tm.fmt }) : empty('No delivery in this period.')}
      <div class="legend">${pubs.map((p) => `<span><i style="background:${pubColor(p)}"></i>${esc(p)}</span>`).join('')}<span><i class="ln"></i>${tm.label}</span><span><i class="lc"></i>New creatives</span></div>`;
  }

  function signalCard(sc) {
    const ranked = sc.filter((r) => r[s('signal')] !== 'Learning');
    const by = (sig) => sc.filter((r) => r[s('signal')] === sig);
    const spend = (rs) => rs.reduce((a, r) => a + N(r[s('spend')]), 0);
    const tot = spend(sc) || 1;
    const order = ['Scale', 'Fatigue', 'Watch', 'Hold', 'Learning'];
    return `<div class="card-head"><div><h3>What the signals say</h3><div class="hint">${ranked.length.toLocaleString('en-US')} ranked creatives · share of spend per signal</div></div></div>
      <div class="sigs">${order.map((k) => {
        const rs = by(k), sp = spend(rs);
        return `<button class="sig ${SIGNALS[k].tone}" data-act="sigjump" data-v="${k}" title="${esc(SIGNALS[k].hint)}">
          <span class="pill ${SIGNALS[k].tone}">${k}</span><b>${rs.length.toLocaleString('en-US')}</b>
          <span class="sig-bar"><span style="width:${((sp / tot) * 100).toFixed(1)}%"></span></span><span class="sig-sp">${fmt(sp, 'usdc')} · ${Math.round((sp / tot) * 100)}%</span></button>`;
      }).join('')}</div>
      <div class="callout">${calloutText(sc)}</div>`;
  }

  function calloutText(sc) {
    const fat = sc.filter((r) => r[s('signal')] === 'Fatigue').sort((a, c) => N(c[s('spend')]) - N(a[s('spend')]))[0];
    const scale = sc.filter((r) => r[s('signal')] === 'Scale').sort((a, c) => N(c[s('ctr_index')]) - N(a[s('ctr_index')]))[0];
    const bits = [];
    if (scale) bits.push(`<b>Scale first:</b> <a data-act="open" data-v="${esc(scale[s('ad_key')])}">${esc(scale[s('ad_name')] || scale[s('ad_key')])}</a> (${esc(scale[s('publisher')])}) runs at CTR index ${fmtIdx(scale[s('ctr_index')])} on a small share of its peers' budget.`);
    if (fat) bits.push(`<b>Refresh first:</b> <a data-act="open" data-v="${esc(fat[s('ad_key')])}">${esc(fat[s('ad_name')] || fat[s('ad_key')])}</a> spent ${fmt(fat[s('spend')], 'usdc')} with CTR ${fmtChg(fat[s('ctr_vs_launch')])} vs its first week.`);
    return bits.join('<br>') || 'No creative needs action in this period.';
  }

  function mixCard(rows) {
    const pubs = [...new Set(rows.map((r) => r[b('publisher')]))];
    const fmts = ['Video', 'Image / Static', 'Carousel / Collection', 'Text / Search', 'HTML5 / Rich media', 'Audio', 'Performance Max (mixed)', 'Other / Unknown'];
    const data = pubs.map((p) => ({
      label: p,
      parts: fmts.map((f) => ({ key: f, color: fmtColor(f), value: N(rows.find((r) => r[b('publisher')] === p && r[b('creative_format_group')] === f)?.[b('total_spend')]) })),
    })).sort((a, c) => c.parts.reduce((x, y) => x + y.value, 0) - a.parts.reduce((x, y) => x + y.value, 0));
    const used = fmts.filter((f) => rows.some((r) => r[b('creative_format_group')] === f && N(r[b('total_spend')]) > 0));
    return `<div class="card-head"><div><h3>Spend mix by creative format</h3><div class="hint">Other / Unknown = format not mapped yet (mostly Meta and LinkedIn today)</div></div></div>
      ${data.length ? stack100(data) : empty('No spend in this period.')}
      <div class="legend">${used.map((f) => `<span><i style="background:${fmtColor(f)}"></i>${esc(f)}</span>`).join('')}</div>`;
  }

  // ------------------------------------------------------------------ leaderboard

  const COLS = [
    { k: 'ad_name', label: 'Creative', sort: 'text' },
    { k: 'client', label: 'Client', sort: 'text' },
    { k: 'creative_format', label: 'Format', sort: 'text' },
    { k: 'days_live', label: 'Days live', f: 'int', num: true },
    { k: 'spend', label: 'Spend', f: 'usdc', num: true, bar: true },
    { k: 'impressions', label: 'Impr.', f: 'compact', num: true },
    { k: 'ctr', label: 'CTR', f: 'pct2', num: true },
    { k: 'ctr_index', label: 'CTR idx', idx: true, num: true },
    { k: 'vcr_index', label: 'VCR idx', idx: true, num: true },
    { k: 'cpa', label: 'CPA', f: 'usd2', num: true },
    { k: 'cpa_index', label: 'CPA eff.', idx: true, num: true },
    { k: 'signal', label: 'Signal', sort: 'text' },
  ];

  function boardTable(rows, { compact = false } = {}) {
    if (!rows.length) return empty('No creatives match these filters.');
    const maxSp = Math.max(1, ...rows.map((r) => N(r[s('spend')])));
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${COLS.map((c) => `<th class="${c.num ? 'n' : ''}${!compact ? ' sortable' : ''}${st.board.sort === c.k ? ' on' : ''}" ${compact ? '' : `data-act="sort" data-v="${c.k}"`}>${c.label}${!compact && st.board.sort === c.k ? (st.board.dir < 0 ? ' ↓' : ' ↑') : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr data-act="open" data-v="${esc(r[s('ad_key')])}">${COLS.map((c) => cell(c, r, maxSp)).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function cell(c, r, maxSp) {
    const v = r[s(c.k)];
    if (c.k === 'ad_name') {
      return `<td class="cr"><b>${esc(v || r[s('ad_key')])}</b><span><i style="background:${pubColor(r[s('publisher')])}"></i>${esc(r[s('publisher')])} · ${esc(r[s('campaign')] || '—')}</span></td>`;
    }
    if (c.k === 'signal') return `<td><span class="pill ${SIGNALS[v]?.tone || 'flat'}" title="${esc(SIGNALS[v]?.hint || '')}">${esc(v)}</span></td>`;
    if (c.idx) return `<td class="n"><span class="idx ${idxTone(v)}">${fmtIdx(v)}</span></td>`;
    if (c.bar) return `<td class="n"><span class="cellbar"><span style="width:${((N(v) / maxSp) * 100).toFixed(1)}%"></span></span>${fmt(v, c.f)}</td>`;
    if (c.f) return `<td class="n">${fmt(v, c.f)}</td>`;
    return `<td>${esc(v)}</td>`;
  }

  async function board() {
    const all = await scorecard();
    const B = st.board;
    let rows = all.filter((r) => (B.ranked ? N(r[s('impressions')]) >= 1000 : true));
    if (B.signal !== 'All') rows = rows.filter((r) => r[s('signal')] === B.signal);
    if (B.q) {
      const qq = B.q.toLowerCase();
      rows = rows.filter((r) => [s('ad_name'), s('campaign'), s('ad_key'), s('client'), s('publisher')].some((f) => String(r[f] || '').toLowerCase().includes(qq)));
    }
    const col = COLS.find((c) => c.k === B.sort);
    rows = [...rows].sort((a, c) => {
      const x = a[s(B.sort)], y = c[s(B.sort)];
      if (col?.num) return ((isNum(x) ? Number(x) : -Infinity) - (isNum(y) ? Number(y) : -Infinity)) * B.dir;
      return String(x || '').localeCompare(String(y || '')) * B.dir;
    });
    const counts = Object.keys(SIGNALS).map((k) => [k, all.filter((r) => r[s('signal')] === k).length]);
    return `${secHead('★', 'Creative leaderboard', 'Every creative in the period · index 100 = peer average (same client × publisher × format) · click a row to open it')}
      <div class="card flush">
        <div class="toolbar">
          <div class="seg sm"><button data-act="sig" data-v="All" class="${B.signal === 'All' ? 'on' : ''}">All</button>${counts.map(([k, n]) => `<button data-act="sig" data-v="${k}" class="${B.signal === k ? 'on' : ''}">${k} <span class="cnt">${n}</span></button>`).join('')}</div>
          <label class="chk"><input type="checkbox" data-act="ranked" ${B.ranked ? 'checked' : ''}/> Ranked only (≥ 1,000 impr.)</label>
          <input class="search" data-act="search" placeholder="Search creative, campaign, client…" value="${esc(B.q)}"/>
          <span class="muted">${rows.length.toLocaleString('en-US')} shown${rows.length > 300 ? ' · first 300' : ''}</span>
        </div>
        ${boardTable(rows.slice(0, 300))}
      </div>`;
  }

  // ------------------------------------------------------------------ creative detail

  async function creative() {
    if (!st.creative) return picker();
    const key = st.creative;
    const detailF = [...scoreFields, s('account'), s('ad_group'), s('headline'), s('body_text'), s('landing_url'), s('call_to_action'),
      s('creative_type_raw'), s('currency_code'), s('channel'), s('last_active'), s('cpm'), s('peer_ctr'), s('peer_cpm'), s('peer_vcr'),
      s('peer_cpa'), s('peer_group'), s('launch_ctr'), s('recent_ctr'), s('spend_share_of_peers'), s('fair_share')];
    const [one, hist, conv] = await Promise.all([
      q('score', detailF, { filters: { ...filtersFor('score'), [s('ad_key')]: key }, limit: 1 }),
      q('history', [b('date_date'), b('total_impressions'), b('total_clicks'), b('total_spend')],
        { filters: { [b('ad_key')]: key }, sorts: [b('date_date')], limit: 3000 }),
      q('history', [b('conversion_type_clean'), b('is_primary_conversion'), b('total_click_through_conversions'), b('total_view_through_conversions'),
        b('total_all_conversions'), b('total_all_conversion_value')],
      { filters: { [b('ad_key')]: key, [DATE_FIELD.history]: PERIODS.find((p) => p.key === st.period).expr, [b('period')]: 'Current', [b('conversion_type_clean')]: '-NULL' },
        sorts: [`${b('total_all_conversions')} desc`], limit: 200 }),
    ]);
    const r = one[0];
    if (!r) return `${backBar()}<div class="card">${empty('This creative has no delivery in the selected period and filters. Try a longer period.')}</div>`;
    const g = (n) => r[s(n)];
    // daily curve from first impression
    const live = hist.filter((h) => N(h[b('total_impressions')]) > 0);
    const first = live[0]?.[b('date_date')];
    const days = [];
    if (first) {
      const t0 = Date.parse(`${first}T00:00:00Z`);
      for (const h of hist) {
        const day = Math.round((Date.parse(`${h[b('date_date')]}T00:00:00Z`) - t0) / 864e5);
        if (day < 0) continue;
        days.push({ day, date: h[b('date_date')], impr: N(h[b('total_impressions')]), clicks: N(h[b('total_clicks')]), spend: N(h[b('total_spend')]) });
      }
      days.forEach((d, i) => {
        d.ctr = d.impr > 0 ? d.clicks / d.impr : null;
        const win = days.slice(Math.max(0, i - 6), i + 1);
        const wi = win.reduce((a, x) => a + x.impr, 0);
        d.roll = wi > 0 ? win.reduce((a, x) => a + x.clicks, 0) / wi : null;
      });
    }
    const wk1 = days.filter((d) => d.day < 7);
    const li = wk1.reduce((a, x) => a + x.impr, 0);
    const launch = li > 0 ? wk1.reduce((a, x) => a + x.clicks, 0) / li : null;
    const spend = N(g('spend'));
    const kp = [
      ['Spend', fmt(g('spend'), 'usdc'), g('currency_code') || 'USD', null],
      ['Impressions', fmt(g('impressions'), 'compact'), 'delivery rows', null],
      ['CTR', fmt(g('ctr'), 'pct2'), `peer ${fmt(g('peer_ctr'), 'pct2')}`, g('ctr_index')],
      ['CPM', fmt(g('cpm'), 'usd2'), `peer ${fmt(g('peer_cpm'), 'usd2')}`, g('cpm_index')],
      ['VCR', fmt(g('vcr'), 'pct1'), isNum(g('vcr')) ? `peer ${fmt(g('peer_vcr'), 'pct1')}` : 'video formats only', g('vcr_index')],
      ['CPA', fmt(g('cpa'), 'usd2'), isNum(g('cpa')) ? `peer ${fmt(g('peer_cpa'), 'usd2')}` : 'no conversions of this type', g('cpa_index')],
    ];
    return `${backBar()}
      <div class="row c-detail">
        <div class="card adcard">
          <div class="ad-kicker"><i style="background:${pubColor(g('publisher'))}"></i>${esc(g('publisher'))} · ${esc(g('creative_format'))}${g('creative_type_raw') ? ` <span class="muted">(${esc(g('creative_type_raw'))})</span>` : ''}</div>
          <div class="ad-mock ${g('creative_format') === 'Video' ? 'video' : ''}">
            ${g('creative_format') === 'Video' ? '<div class="play">▶</div>' : ''}
            <div class="ad-h">${esc(g('headline') || g('ad_name') || g('ad_key'))}</div>
            ${g('landing_url') ? `<div class="ad-u">${esc(g('landing_url'))}</div>` : ''}
            ${g('body_text') ? `<div class="ad-b">${esc(g('body_text'))}</div>` : ''}
            ${g('call_to_action') ? `<span class="ad-cta">${esc(g('call_to_action'))}</span>` : ''}
          </div>
          <div class="muted small">Preview rebuilt from headline, body, CTA and URL. The table has no image or video URL yet.</div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${esc(g('ad_name') || g('ad_key'))}</h3><div class="hint">Ad Key ${esc(g('ad_key'))}</div></div><div class="end"><span class="pill big ${SIGNALS[g('signal')]?.tone}">${esc(g('signal'))}</span></div></div>
          <dl class="attrs">
            ${attr('Client', g('client'))}${attr('Publisher', `${g('publisher')} · ${g('channel') || g('media_channel') || ''}`)}
            ${attr('Campaign', g('campaign'))}${attr('Ad group', g('ad_group'))}${attr('Account', g('account'))}
            ${attr('Format', g('creative_format'))}${attr('Live', `${longDate(g('first_active'))} – ${longDate(g('last_active'))} · ${fmt(g('days_live'), 'int')} days`)}
            ${attr('Peer group', `${g('peer_group')} · ${fmt(g('peer_creatives'), 'int')} ranked creatives`)}
            ${attr('Spend share', `${fmt(g('spend_share_of_peers'), 'pct1')} of peers (fair share ${fmt(g('fair_share'), 'pct1')})`)}
          </dl>
          <div class="sig-why">${esc(SIGNALS[g('signal')]?.hint || '')}</div>
        </div>
      </div>
      <div class="row c6">${kp.map(([l, v, sub, ix]) => `<div class="card kpi mini"><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div><div class="kpi-cmp"><span class="was">${esc(sub)}</span>${isNum(ix) ? `<span class="idx ${idxTone(ix)}">${fmtIdx(ix)}</span>` : ''}</div></div>`).join('')}</div>
      <div class="row c-wide">
        <div class="card"><div class="card-head"><div><h3>Fatigue curve</h3><div class="hint">CTR by days since first impression · orange: 7-day rolling · dashed: peer average · red: 70% of its first-7-day CTR</div></div></div>
          ${days.length > 1 ? fatigueCurve(days, { peer: isNum(g('peer_ctr')) ? Number(g('peer_ctr')) : null, launch }) : empty('Not enough daily history yet.')}</div>
        <div class="card"><div class="card-head"><div><h3>Against its peer group</h3><div class="hint">Same client × publisher × format · 100 = peer average · above 100 is better</div></div></div>
          ${[['CTR index', g('ctr_index')], ['CPM efficiency', g('cpm_index')], ['VCR index', g('vcr_index')], ['CPA efficiency', g('cpa_index')]].map(([l, v]) => `
            <div class="gauge-row"><span>${l}</span>${indexGauge(v)}<b class="idx ${idxTone(v)}">${fmtIdx(v)}</b></div>`).join('')}
          <div class="muted small">Shown only with ≥ 1,000 impressions in the period. Fatigue: CTR now ${fmt(g('recent_ctr'), 'pct2')} vs ${fmt(g('launch_ctr'), 'pct2')} in its first 7 days.</div>
        </div>
      </div>
      ${secHead(2, 'Conversions by conversion type', 'Every type the platform reports for this ad, never added together · click / view split where the platform gives it')}
      <div class="card flush">${convTable(conv, spend)}</div>`;
  }

  const attr = (k, v) => `<dt>${k}</dt><dd>${esc(v || '—')}</dd>`;
  const backBar = () => `<div class="back"><button class="link" data-act="tab" data-v="board">← Back to leaderboard</button><span class="muted">Same period, filters and conversion rules</span></div>`;

  function convTable(rows, spend) {
    if (!rows.length) return empty('No conversions reported for this creative in the period.');
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Conversion type</th><th class="n">Click-through</th><th class="n">View-through</th><th class="n">Total</th><th class="n">Value</th><th class="n">Cost per</th></tr></thead><tbody>
      ${rows.map((r) => {
        const tot = N(r[b('total_all_conversions')]);
        const prim = r[b('is_primary_conversion')] === 'Yes' || r[b('is_primary_conversion')] === true;
        return `<tr class="${st.conv === r[b('conversion_type_clean')] || (!st.conv && prim) ? 'sel' : ''}"><td>${esc(r[b('conversion_type_clean')])}${prim ? ' <span class="pill flat">primary</span>' : ''}</td>
          <td class="n">${fmt(r[b('total_click_through_conversions')], 'int')}</td><td class="n">${fmt(r[b('total_view_through_conversions')], 'int')}</td>
          <td class="n"><b>${fmt(tot, 'int')}</b></td><td class="n">${fmt(r[b('total_all_conversion_value')], 'usd0')}</td>
          <td class="n">${tot > 0 && spend > 0 ? fmt(spend / tot, 'usd2') : '—'}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }

  async function picker() {
    const all = await scorecard();
    const top = all.filter((r) => N(r[s('impressions')]) >= 1000).slice(0, 40);
    return `${secHead('★', 'Pick a creative', 'Click any creative on the leaderboard, or one of the biggest spenders below')}
      <div class="card flush">${boardTable(top, { compact: true })}</div>`;
  }

  // ------------------------------------------------------------------ benchmarks

  async function bench() {
    const per = BENCH_PERIODS.find((p) => p.key === st.benchPeriod).expr;
    const fields = [fb('creative_format'), fb('publisher'), fb('ctr_index'), fb('vcr_index'), fb('cpm_efficiency'), fb('clients'), fb('creatives'), fb('total_spend')];
    const [rows, sc] = await Promise.all([
      q('bench', fields, { filters: filtersFor('bench', { dateExpr: per, extra: { [fb('is_known_format')]: 'Yes' } }), limit: 500 }),
      q('score', scoreFields, { filters: filtersFor('score', { dateExpr: per }), sorts: [`${s('spend')} desc`], limit: 3000 }),
    ]);
    const metric = { ctr: [fb('ctr_index'), 'CTR index'], vcr: [fb('vcr_index'), 'VCR index'], cpm: [fb('cpm_efficiency'), 'CPM efficiency'] }[st.benchMetric];
    const pubs = [...new Set(rows.map((r) => r[fb('publisher')]))].sort();
    const fmts = [...new Set(rows.map((r) => r[fb('creative_format')]))].sort();
    const cellOf = (f, p) => rows.find((r) => r[fb('creative_format')] === f && r[fb('publisher')] === p);
    const heat = (v) => {
      if (!isNum(v)) return '';
      const t = Math.max(-1, Math.min(1, (Number(v) - 100) / 50));
      return t >= 0 ? `background:rgba(255,90,31,${(0.1 + 0.75 * t).toFixed(2)});${t > 0.55 ? 'color:#fff' : ''}` : `background:rgba(61,123,217,${(0.08 + 0.4 * -t).toFixed(2)})`;
    };
    const pts = sc.filter((r) => isNum(r[s('ctr_index')]) && N(r[s('spend')]) > 0 && N(r[s('peer_creatives')]) >= 2).map((r) => ({
      key: r[s('ad_key')], x: N(r[s('spend_share_index')]), y: N(r[s('ctr_index')]), r: N(r[s('spend')]),
      label: `${r[s('ad_name')] || r[s('ad_key')]} · ${r[s('publisher')]} · ${r[s('creative_format')]}`, color: pubColor(r[s('publisher')]),
    }));
    const qsum = QUADRANTS.map((qd) => {
      const rs = sc.filter((r) => r[s('budget_quadrant')] === qd.key && N(r[s('peer_creatives')]) >= 2);
      return { ...qd, n: rs.length, spend: rs.reduce((a, r) => a + N(r[s('spend')]), 0) };
    });
    const qtot = qsum.reduce((a, x) => a + x.spend, 0) || 1;
    const league = rows.filter((r) => isNum(r[fb('ctr_index')]) || isNum(r[fb('cpm_efficiency')]));
    const lt = league.reduce((a, r) => a + N(r[fb('total_spend')]), 0) || 1;
    return `
      ${secHead(1, 'Format × publisher heatmap', 'Cell = index vs each client\'s own baseline on that publisher (100 = baseline) · orange = stronger · blue = weaker · grey = too few clients')}
      <div class="card">
        <div class="card-head"><div><h3>${metric[1]} by format and publisher</h3><div class="hint">Actual ÷ expected at each client × publisher × month rate · shown with ≥ 2 clients and ≥ 10 creatives, so no client can be read off a cell</div></div>
          <div class="end"><div class="seg sm">${[['ctr', 'CTR'], ['vcr', 'VCR'], ['cpm', 'CPM eff.']].map(([k, l]) => `<button data-act="benchMetric" data-v="${k}" class="${st.benchMetric === k ? 'on' : ''}">${l}</button>`).join('')}</div></div></div>
        ${rows.length ? `<div class="tbl-wrap"><table class="heat"><thead><tr><th></th>${pubs.map((p) => `<th><i style="background:${pubColor(p)}"></i>${esc(p)}</th>`).join('')}</tr></thead><tbody>
          ${fmts.map((f) => `<tr><th>${esc(f)}</th>${pubs.map((p) => {
            const c = cellOf(f, p);
            if (!c) return '<td class="none">·</td>';
            const v = c[metric[0]];
            return isNum(v) ? `<td style="${heat(v)}" title="${esc(f)} on ${esc(p)}\n${metric[1]} ${fmtIdx(v)} · ${N(c[fb('clients')])} clients · ${N(c[fb('creatives')])} creatives"><b>${fmtIdx(v)}</b><span>${N(c[fb('clients')])} clients</span></td>`
              : `<td class="hidden" title="Fewer than 2 clients or 10 creatives">n &lt; 2</td>`;
          }).join('')}</tr>`).join('')}</tbody></table></div>` : empty('No benchmarkable formats in this window.')}
      </div>
      ${secHead(2, 'Where to move budget', 'Dot = creative (colour = publisher, size = spend) · x = spend share vs a fair split of its peer group · y = CTR index · click a dot to open it')}
      <div class="row c-wide">
        <div class="card">${pts.length ? quadrant(pts) : empty('No ranked creatives with peers in this window.')}</div>
        <div class="card"><div class="card-head"><div><h3>Budget by quadrant</h3><div class="hint">Ranked creatives with at least one peer</div></div></div>
          ${qsum.map((x) => `<div class="qrow ${x.tone}"><div><b>${x.short}</b><span>→ ${x.action}</span></div><div class="qnum"><b>${fmt(x.spend, 'usdc')}</b><span>${x.n} creatives · ${Math.round((x.spend / qtot) * 100)}%</span></div><span class="qbar"><span style="width:${((x.spend / qtot) * 100).toFixed(1)}%"></span></span></div>`).join('')}
        </div>
      </div>
      ${secHead(3, 'Format league table', 'One row per publisher × format · indices are actual vs expected across clients · hidden under 2 clients or 10 creatives')}
      <div class="card flush">${league.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th>Format</th><th class="n">Clients</th><th class="n">Creatives</th><th class="n">Spend share</th><th class="n">CTR index</th><th class="n">VCR index</th><th class="n">CPM efficiency</th></tr></thead><tbody>
        ${league.sort((a, c) => N(c[fb('total_spend')]) - N(a[fb('total_spend')])).map((r) => `<tr><td><i class="dotc" style="background:${pubColor(r[fb('publisher')])}"></i>${esc(r[fb('publisher')])}</td><td>${esc(r[fb('creative_format')])}</td>
          <td class="n">${fmt(r[fb('clients')], 'int')}</td><td class="n">${fmt(r[fb('creatives')], 'int')}</td><td class="n">${fmt(N(r[fb('total_spend')]) / lt, 'pct1')}</td>
          <td class="n"><span class="idx ${idxTone(r[fb('ctr_index')])}">${fmtIdx(r[fb('ctr_index')])}</span></td><td class="n"><span class="idx ${idxTone(r[fb('vcr_index')])}">${fmtIdx(r[fb('vcr_index')])}</span></td>
          <td class="n"><span class="idx ${idxTone(r[fb('cpm_efficiency')])}">${fmtIdx(r[fb('cpm_efficiency')])}</span></td></tr>`).join('')}</tbody></table></div>` : empty('Nothing passes the privacy threshold in this window.')}</div>`;
  }

  // ------------------------------------------------------------------ action plan (overview)
  // OpenAI-style brief planner: what to scale, what to refresh, and whether the pipeline keeps up.

  async function actionPlan(sc) {
    let refresh = [];
    try {
      refresh = await q('cfi', [c('ad_key'), c('ad_name'), c('publisher'), c('cfi_score'), c('cfi_partial'), c('spend_l7'), c('main_driver'), c('level_rank')],
        { filters: { ...filtersFor('cfi', { date: false }), [c('geo_level')]: 'all', [c('has_score')]: 'Yes' },
          sorts: [`${c('level_rank')} desc`, `${c('cfi_score')} desc`, `${c('spend_l7')} desc`], limit: 3 });
    } catch { refresh = []; }
    const scale = sc.filter((r) => r[s('signal')] === 'Scale').sort((a, x) => N(x[s('ctr_index')]) - N(a[s('ctr_index')])).slice(0, 3);
    const tot = sc.reduce((a, r) => a + N(r[s('spend')]), 0) || 1;
    const buckets = [['0-14 d', 0, 14], ['15-30 d', 15, 30], ['31-60 d', 31, 60], ['61-90 d', 61, 90], ['90+ d', 91, 1e9]].map(([l, lo, hi]) => {
      const sp = sc.filter((r) => N(r[s('days_live')]) >= lo && N(r[s('days_live')]) <= hi).reduce((a, r) => a + N(r[s('spend')]), 0);
      return { l, sp, sh: sp / tot };
    });
    const fresh = sc.filter((r) => r[s('is_new_in_period')] === 'Yes' || r[s('is_new_in_period')] === true);
    const old = buckets[4].sh;
    const item = (r, sub) => `<li><a data-act="open" data-v="${esc(r.key)}">${esc(r.name)}</a><span>${sub}</span></li>`;
    return `${secHead('▸', 'Action plan for this period', 'Scale the winners, refresh what is wearing out, keep new creatives coming · click a creative to open it')}
      <div class="row c3 plan">
        <div class="card plan-col good"><div class="plan-h"><span class="pill good">Scale</span><b>${scale.length ? `${scale.length} under-funded winner${scale.length > 1 ? 's' : ''}` : 'Nothing to scale'}</b></div>
          <ul>${scale.map((r) => item({ key: r[s('ad_key')], name: r[s('ad_name')] || r[s('ad_key')] }, `${esc(r[s('publisher')])} · CTR index ${fmtIdx(r[s('ctr_index')])} · ${fmt(r[s('spend')], 'usdc')}`)).join('') || '<li class="muted">No creative beats its peers on a small budget this period.</li>'}</ul></div>
        <div class="card plan-col bad"><div class="plan-h"><span class="pill bad">Refresh</span><b>${refresh.length ? 'Most fatigued (CFI)' : 'No fatigue scores'}</b></div>
          <ul>${refresh.map((r) => item({ key: r[c('ad_key')], name: r[c('ad_name')] || r[c('ad_key')] }, `${esc(r[c('publisher')])} · CFI ${fmt(r[c('cfi_score')], 'int')}${isYes(r[c('cfi_partial')]) ? '*' : ''} · ${esc(r[c('main_driver')] || '')} · ${fmt(r[c('spend_l7')], 'usdc')} L7D`)).join('') || '<li class="muted">Every creative is below the CFI volume floor or not fatigued.</li>'}</ul>
          <button class="link" data-act="tab" data-v="fatigue">All refresh priorities →</button></div>
        <div class="card plan-col"><div class="plan-h"><span class="pill ${old > 0.5 ? 'warn' : 'flat'}">Pipeline</span><b>${fresh.length} new creative${fresh.length === 1 ? '' : 's'} this period</b></div>
          <div class="age">${buckets.map((x) => `<div class="age-row"><span>${x.l}</span><span class="age-bar"><span style="width:${(x.sh * 100).toFixed(1)}%"></span></span><b>${Math.round(x.sh * 100)}%</b></div>`).join('')}</div>
          <div class="hint">Share of spend by days live. ${old > 0.5 ? `<b>${Math.round(old * 100)}% of spend sits on creatives live 90+ days</b>: brief new ones.` : 'Spend is spread over fresh and proven creatives.'}</div></div>
      </div>`;
  }

  const isYes = (v) => v === true || v === 'Yes' || v === 'yes';

  // ------------------------------------------------------------------ fatigue (CFI)

  async function fatigue() {
    const base = { ...filtersFor('cfi', { date: false }), [c('geo_level')]: st.cfiGeo };
    const C = st.cfi;
    const [kp, mx, rows] = await Promise.all([
      q('cfi', [c('cfi_weighted'), c('any_partial'), c('scored_creatives'), c('high_creatives'), c('medium_creatives'), c('insufficient_creatives'),
        c('spend_l7'), c('spend_l7_high'), c('share_spend_high'), c('share_partial'), c('as_of_date')], { filters: base, limit: 1 }),
      q('cfi', [c('geo_value'), c('publisher'), c('cfi_weighted'), c('any_partial'), c('spend_l7')], { filters: base, sorts: [`${c('spend_l7')} desc`], limit: 3000 }),
      q('cfi', [c('ad_key'), c('ad_name'), c('publisher'), c('geo_value'), c('campaign'), c('fatigue_level'), c('recommended_action'), c('cfi_score'),
        c('cfi_partial'), c('spend_l7_value'), c('main_driver'), c('level_rank'), c('s_freq'), c('s_ctr'), c('s_cpm'), c('s_cpa'), c('freq_source')],
      { filters: { ...base, [c('has_score')]: 'Yes' }, sorts: [`${c('level_rank')} desc`, `${c('cfi_score')} desc`, `${c('spend_l7_value')} desc`], limit: 2000 }),
    ]);
    const K = kp[0] || {};
    if (!N(K[c('scored_creatives')]) && !N(K[c('insufficient_creatives')])) return `<div class="card">${empty('No delivery in the last 35 days for these filters.')}</div>`;
    // matrix: top geos by L7D spend x publishers
    const geoTot = {};
    for (const r of mx) geoTot[r[c('geo_value')]] = (geoTot[r[c('geo_value')]] || 0) + N(r[c('spend_l7')]);
    const geos = Object.keys(geoTot).sort((a, x) => geoTot[x] - geoTot[a]).slice(0, 14);
    const pubTot = {};
    for (const r of mx) pubTot[r[c('publisher')]] = (pubTot[r[c('publisher')]] || 0) + N(r[c('spend_l7')]);
    const pubs = Object.keys(pubTot).sort((a, x) => pubTot[x] - pubTot[a]);
    const cellOf = (gv, p) => mx.find((r) => r[c('geo_value')] === gv && r[c('publisher')] === p);
    const geoCfi = (gv) => {
      const rs = mx.filter((r) => r[c('geo_value')] === gv && isNum(r[c('cfi_weighted')]));
      const w = rs.reduce((a, r) => a + N(r[c('spend_l7')]), 0);
      return w ? { v: rs.reduce((a, r) => a + N(r[c('cfi_weighted')]) * N(r[c('spend_l7')]), 0) / w, p: rs.some((r) => N(r[c('any_partial')]) > 0) } : null;
    };
    const cfiCell = (v, partial, title = '') => (isNum(v)
      ? `<td class="mx-c ${cfiTone(v)}" title="${esc(title)}"><b>${Math.round(Number(v))}${partial ? '*' : ''}</b></td>`
      : `<td class="mx-c none" title="${esc(title)}">—</td>`);
    // top list with local filters
    let list = rows;
    if (C.level !== 'All') list = list.filter((r) => r[c('fatigue_level')] === C.level);
    if (C.geo) list = list.filter((r) => r[c('geo_value')] === C.geo);
    if (C.minSpend) list = list.filter((r) => N(r[c('spend_l7_value')]) >= C.minSpend);
    const top = list.slice(0, 10);
    const high = N(K[c('high_creatives')]), med = N(K[c('medium_creatives')]);
    const lvlCount = (l) => rows.filter((r) => r[c('fatigue_level')] === l).length;
    const tot = N(K[c('spend_l7')]);
    const geoLab = CFI_GEO.find((x) => x.key === st.cfiGeo).label.toLowerCase();
    const contrib = (r) => {
      const parts = CFI_COMPONENTS.map((x) => ({ ...x, v: isNum(r[c(x.k)]) ? Number(r[c(x.k)]) : null }));
      const wsum = parts.reduce((a, x) => a + (x.v == null ? 0 : x.w), 0) || 1;
      return parts.map((x) => ({ ...x, pts: x.v == null ? 0 : (x.w * x.v) / wsum }));
    };
    return `
      <div class="lede-card"><p class="lede">${high ? `<b class="accent">${high} creative${high > 1 ? 's' : ''}</b> need${high > 1 ? '' : 's'} a refresh next sprint` : '<b class="accent">No creative</b> is highly fatigued'}${med ? `, and ${med} should go into the next creative brief` : ''}.
        High-fatigue creatives carry <b>${fmt(K[c('share_spend_high')], 'pct1')}</b> of scored spend in the last 7 days (${fmt(K[c('spend_l7_high')], 'usdc')}).
        Scores as of <b>${longDate(K[c('as_of_date')])}</b>, by ${geoLab}.</p></div>
      <div class="row c4">
        ${miniKpi('CFI (spend-weighted)', isNum(K[c('cfi_weighted')]) ? `${Math.round(Number(K[c('cfi_weighted')]))}${N(K[c('any_partial')]) > 0 ? '*' : ''}` : '—', 'Average CFI weighted by L7D spend', cfiTone(K[c('cfi_weighted')]))}
        ${miniKpi('High fatigue', fmt(high, 'int'), `${fmt(K[c('spend_l7_high')], 'usdc')} L7D spend`, high ? 'bad' : 'good')}
        ${miniKpi('Creatives scored', fmt(K[c('scored_creatives')], 'int'), `${fmt(K[c('share_partial')], 'pct1')} partial (*)`, 'flat')}
        ${miniKpi('Insufficient data', fmt(K[c('insufficient_creatives')], 'int'), 'Below the volume floor: not scored, never 0', 'mute')}
      </div>
      ${secHead(1, `${CFI_GEO.find((x) => x.key === st.cfiGeo).label} × platform fatigue matrix`, 'Spend-weighted CFI · red ≥ 70 · amber 40-70 · green < 40 · * partial · — no scored creative · click a geo to filter the list below')}
      <div class="card flush"><div class="tbl-wrap"><table class="tbl mx"><thead><tr><th>Geo</th>${pubs.map((p) => `<th class="n"><i class="dotc" style="background:${pubColor(p)}"></i>${esc(p)}</th>`).join('')}<th class="n">All platforms</th><th class="n">Spend L7D</th></tr></thead><tbody>
        ${geos.map((gv) => { const gc = geoCfi(gv); return `<tr class="${C.geo === gv ? 'sel' : ''}" data-act="cfiPickGeo" data-v="${esc(gv)}"><td><b>${esc(gv)}</b></td>
          ${pubs.map((p) => { const x = cellOf(gv, p); return x ? cfiCell(x[c('cfi_weighted')], N(x[c('any_partial')]) > 0, `${gv} · ${p}: ${fmt(x[c('spend_l7')], 'usdc')} L7D`) : '<td class="mx-c none">—</td>'; }).join('')}
          ${gc ? cfiCell(gc.v, gc.p) : '<td class="mx-c none">—</td>'}<td class="n">${fmt(geoTot[gv], 'usdc')}</td></tr>`; }).join('')}</tbody></table></div>
        ${Object.keys(geoTot).length > geos.length ? `<div class="card-foot muted">Top ${geos.length} of ${Object.keys(geoTot).length} geos by L7D spend · ${fmt(tot, 'usdc')} L7D in total</div>` : ''}</div>
      ${secHead(2, 'Top 10 refresh priorities', 'Sorted by fatigue level, then CFI, then L7D spend · bar = points each component adds · click a row for the creative')}
      <div class="card flush">
        <div class="toolbar">
          <div class="seg sm">${['All', 'High', 'Medium', 'Low'].map((l) => `<button data-act="cfiLevel" data-v="${l}" class="${C.level === l ? 'on' : ''}">${l}${l === 'All' ? '' : ` <span class="cnt">${lvlCount(l)}</span>`}</button>`).join('')}</div>
          <div class="seg sm">${[[0, 'Any spend'], [500, '$500+'], [2000, '$2K+'], [10000, '$10K+']].map(([v, l]) => `<button data-act="cfiMin" data-v="${v}" class="${C.minSpend === v ? 'on' : ''}">${l}</button>`).join('')}</div>
          ${C.geo ? `<button class="chip-x" data-act="cfiPickGeo" data-v="${esc(C.geo)}">Geo: ${esc(C.geo)} ✕</button>` : ''}
          <span class="muted">${list.length.toLocaleString('en-US')} scored creatives match</span>
        </div>
        ${top.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Creative / Ad</th><th>Geo</th><th>Fatigue level</th><th>Recommended action</th><th class="n">CFI</th><th>Why</th><th class="n">Spend L7D</th></tr></thead><tbody>
          ${top.map((r, i) => { const lv = r[c('fatigue_level')]; const parts = contrib(r); return `<tr data-act="open" data-v="${esc(r[c('ad_key')])}">
            <td class="muted">${i + 1}</td>
            <td class="cr"><b>${esc(r[c('ad_name')] || r[c('ad_key')])}</b><span><i style="background:${pubColor(r[c('publisher')])}"></i>${esc(r[c('publisher')])} · ${esc(r[c('campaign')] || '—')}</span></td>
            <td>${esc(r[c('geo_value')])}</td>
            <td><span class="pill ${CFI_LEVELS[lv]?.tone || 'mute'}">${esc(lv)}</span></td>
            <td>${esc(r[c('recommended_action')])}</td>
            <td class="n"><b class="cfi ${cfiTone(r[c('cfi_score')])}">${fmt(r[c('cfi_score')], 'int')}${isYes(r[c('cfi_partial')]) ? '*' : ''}</b></td>
            <td><span class="drv" title="${parts.map((x) => `${x.label}: ${x.v == null ? 'missing' : Math.round(x.v)}`).join(' · ')}">${parts.map((x) => `<span style="width:${x.pts.toFixed(1)}%;background:${x.color}"></span>`).join('')}</span><span class="drv-l">${esc(r[c('main_driver')] || '')}</span></td>
            <td class="n">${fmt(r[c('spend_l7_value')], 'usdc')}</td></tr>`; }).join('')}</tbody></table></div>` : empty('No scored creative matches these filters.')}
        <div class="card-foot"><span class="legend">${CFI_COMPONENTS.map((x) => `<span><i style="background:${x.color}"></i>${x.label} (${Math.round(x.w * 100)}%)</span>`).join('')}</span></div>
      </div>
      <div class="row c2">
        <div class="card"><div class="card-head"><div><h3>Where the L7D spend sits</h3><div class="hint">Scored creatives by fatigue level</div></div></div>
          ${['High', 'Medium', 'Low'].map((l) => { const rs = rows.filter((r) => r[c('fatigue_level')] === l); const sp = rs.reduce((a, r) => a + N(r[c('spend_l7_value')]), 0); const all = rows.reduce((a, r) => a + N(r[c('spend_l7_value')]), 0) || 1;
            return `<div class="qrow ${CFI_LEVELS[l].tone}"><div><b>${l}</b><span>→ ${CFI_LEVELS[l].action.toLowerCase()}</span></div><div class="qnum"><b>${fmt(sp, 'usdc')}</b><span>${rs.length} creatives · ${Math.round((sp / all) * 100)}%</span></div><span class="qbar"><span style="width:${((sp / all) * 100).toFixed(1)}%"></span></span></div>`; }).join('')}</div>
        <div class="card"><div class="card-head"><div><h3>How the CFI is built</h3></div></div>
          <div class="method">
            <p>Each creative × platform × geo is compared with <b>itself</b>: last 7 days vs days 8-35. Only the worse direction counts; a 50% worse frequency, CTR or CPM (100% for CPA) scores 100.</p>
            <p><b>Frequency</b> is a proxy until reach lands: growth in the creative's daily impressions while its campaign's delivery is flat (full weight) or growing (half). Search has no frequency component.</p>
            <p>Missing component → weight spread over the others, score marked <b>*</b>. Below the volume floor → <b>Insufficient data</b>, never 0.</p>
            <p>${Object.entries(CFI_LEVELS).slice(0, 3).map(([l, x]) => `<span class="pill ${x.tone}">${l}</span> ${x.action}`).join(' · ')}</p>
          </div></div>
      </div>`;
  }

  function miniKpi(label, val, sub, tn) {
    return `<div class="card kpi dq ${tn}"><div class="kpi-label">${label}</div><div class="kpi-val">${val}</div><div class="hint">${sub}</div></div>`;
  }

  // ------------------------------------------------------------------ geo

  async function geo() {
    const extra = st.geoLoc === 'presence' ? { [g('location_type')]: 'LOCATION_OF_PRESENCE,NULL' } : {};
    const base = filtersFor('geo', { extra });
    const [kp, byGeo, byPub, cr] = await Promise.all([
      q('geo', [g('total_spend'), g('countries'), g('us_states'), g('share_spend_unknown_country'), g('ctr'), g('cpa'), g('conversions')], { filters: base, limit: 1 }),
      q('geo', [g('geo'), g('total_spend'), g('total_impressions'), g('ctr'), g('cpm'), g('conversions'), g('cpa'), g('active_creatives')],
        { filters: base, sorts: [`${g('total_spend')} desc`], limit: 60 }),
      q('geo', [g('country'), g('publisher'), g('total_spend')], { filters: { ...base, [g('country')]: '-Unknown' }, sorts: [`${g('total_spend')} desc`], limit: 800 }),
      q('geo', [g('geo'), g('ad_key'), ca('ad_name'), g('publisher'), ca('creative_format'), g('total_spend'), g('total_impressions'), g('ctr'), g('cpa')],
        { filters: { ...base, [g('total_impressions')]: '>=5000' }, sorts: [`${g('total_spend')} desc`], limit: 1500 }),
    ]);
    const K = kp[0] || {};
    if (!N(K[g('total_spend')])) return `<div class="card">${empty('No geo delivery for these filters (LinkedIn and Reddit have no geo data).')}</div>`;
    const tot = N(K[g('total_spend')]);
    const top = byGeo.slice(0, 15);
    const maxSp = Math.max(1, ...top.map((r) => N(r[g('total_spend')])));
    const avgCtr = N(K[g('ctr')]);
    const lead = top[0];
    const top3 = top.slice(0, 3).reduce((a, r) => a + N(r[g('total_spend')]), 0) / tot;
    // country x publisher mix (top 10 countries)
    const cTot = {};
    for (const r of byPub) cTot[r[g('country')]] = (cTot[r[g('country')]] || 0) + N(r[g('total_spend')]);
    const countries = Object.keys(cTot).sort((a, x) => cTot[x] - cTot[a]).slice(0, 10);
    const pubs = [...new Set(byPub.map((r) => r[g('publisher')]))];
    const mix = countries.map((cn) => ({ label: cn, parts: pubs.map((p) => ({ key: p, color: pubColor(p), value: N(byPub.find((r) => r[g('country')] === cn && r[g('publisher')] === p)?.[g('total_spend')]) })) }));
    // best creative per top geo: highest CTR among creatives with >= 5% of that geo's spend
    const best = top.slice(0, 8).map((gr) => {
      const gv = gr[g('geo')], gs = N(gr[g('total_spend')]);
      const rs = cr.filter((r) => r[g('geo')] === gv && N(r[g('total_spend')]) >= 0.05 * gs);
      const b1 = rs.sort((a, x) => N(x[g('ctr')]) - N(a[g('ctr')]))[0];
      return b1 ? { gv, gctr: N(gr[g('ctr')]), r: b1 } : null;
    }).filter(Boolean);
    return `
      <div class="lede-card"><p class="lede"><b class="accent">${esc(lead[g('geo')])}</b> takes ${fmt(N(lead[g('total_spend')]) / tot, 'pct1')} of geo-tracked spend; the top 3 geos take ${fmt(top3, 'pct1')}.
        Spend reaches <b>${fmt(K[g('countries')], 'int')} countries</b>${N(K[g('us_states')]) ? ` and <b>${fmt(K[g('us_states')], 'int')} US states</b>` : ''} at an average CTR of ${fmt(avgCtr, 'pct2')}.</p>
        <div class="seg sm"><button data-act="geoLoc" data-v="both" class="${st.geoLoc === 'both' ? 'on' : ''}">All Google location types</button><button data-act="geoLoc" data-v="presence" class="${st.geoLoc === 'presence' ? 'on' : ''}">Where people were (Google presence)</button></div></div>
      <div class="row c4">
        ${miniKpi('Spend with geo', fmt(tot, 'usdc'), 'A little below the other tabs: no LinkedIn, Reddit, Microsoft PMax', 'flat')}
        ${miniKpi('Countries with spend', fmt(K[g('countries')], 'int'), `${fmt(K[g('share_spend_unknown_country')], 'pct1')} of spend in an unknown country`, 'flat')}
        ${miniKpi('US states with spend', fmt(K[g('us_states')], 'int'), 'Publishers that report states', 'flat')}
        ${miniKpi('CPA', fmt(K[g('cpa')], 'usd2'), `${fmt(K[g('conversions')], 'int')} conversions (selected type)`, 'flat')}
      </div>
      ${secHead(1, 'Where the spend goes', 'Top 15 geos (US split by state where reported) · CTR and CPA coloured against the overall average')}
      <div class="card flush"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Geo</th><th class="n">Spend</th><th class="n">Share</th><th class="n">Impr.</th><th class="n">CTR</th><th class="n">CPM</th><th class="n">Conv.</th><th class="n">CPA</th><th class="n">Creatives</th></tr></thead><tbody>
        ${top.map((r) => { const ctr = N(r[g('ctr')]); const cpa = r[g('cpa')]; const kcpa = N(K[g('cpa')]);
          return `<tr><td><b>${esc(r[g('geo')])}</b></td><td class="n"><span class="cellbar"><span style="width:${((N(r[g('total_spend')]) / maxSp) * 100).toFixed(1)}%"></span></span>${fmt(r[g('total_spend')], 'usdc')}</td>
          <td class="n">${fmt(N(r[g('total_spend')]) / tot, 'pct1')}</td><td class="n">${fmt(r[g('total_impressions')], 'compact')}</td>
          <td class="n"><span class="idx ${avgCtr ? (ctr >= avgCtr * 1.1 ? 'good' : ctr <= avgCtr * 0.9 ? 'bad' : 'flat') : 'flat'}">${fmt(ctr, 'pct2')}</span></td>
          <td class="n">${fmt(r[g('cpm')], 'usd2')}</td><td class="n">${fmt(r[g('conversions')], 'int')}</td>
          <td class="n"><span class="idx ${isNum(cpa) && kcpa ? (Number(cpa) <= kcpa * 0.9 ? 'good' : Number(cpa) >= kcpa * 1.1 ? 'bad' : 'flat') : 'flat'}">${fmt(cpa, 'usd2')}</span></td>
          <td class="n">${fmt(r[g('active_creatives')], 'int')}</td></tr>`; }).join('')}</tbody></table></div></div>
      <div class="row c-wide">
        <div class="card"><div class="card-head"><div><h3>Publisher mix by country</h3><div class="hint">100% of each country's spend · top 10 countries</div></div></div>
          ${mix.length ? stack100(mix) : empty('No country data.')}
          <div class="legend">${pubs.map((p) => `<span><i style="background:${pubColor(p)}"></i>${esc(p)}</span>`).join('')}</div></div>
        <div class="card"><div class="card-head"><div><h3>Best creative per geo</h3><div class="hint">Highest CTR among creatives with ≥ 5% of the geo's spend and ≥ 5,000 impressions · localise briefs from these</div></div></div>
          <ul class="best">${best.map((x) => `<li><span class="best-g">${esc(x.gv)}</span><a data-act="open" data-v="${esc(x.r[g('ad_key')])}">${esc(x.r[ca('ad_name')] || x.r[g('ad_key')])}</a>
            <span class="muted">${esc(x.r[g('publisher')])} · ${esc(x.r[ca('creative_format')] || '—')} · CTR <b>${fmt(x.r[g('ctr')], 'pct2')}</b> vs ${fmt(x.gctr, 'pct2')} geo avg</span></li>`).join('') || '<li class="muted">Not enough delivery per geo yet.</li>'}</ul></div>
      </div>
      <div class="note">Geo coverage: Google Ads ~99% of spend, Meta and DV360 100%, Microsoft Ads ~86% (no PMax geo), The Trade Desk indicative; LinkedIn and Reddit report no geo.</div>`;
  }

  // ------------------------------------------------------------------ data health

  async function health() {
    const cur = { [b('period')]: 'Current' };
    const [tot, byPub, fresh] = await Promise.all([
      q('perf', [b('share_spend_usd_flagged'), b('share_spend_non_usd'), b('share_spend_unknown_format'), b('share_spend_off_roster'), b('total_spend'), b('spend_all_currencies')],
        { filters: filtersFor('perf', { extra: cur }), limit: 1 }),
      q('perf', [b('publisher'), b('total_spend'), b('share_spend_usd_flagged'), b('share_spend_unknown_format'), b('share_spend_off_roster')],
        { filters: filtersFor('perf', { extra: cur }), sorts: [`${b('total_spend')} desc`], limit: 50 }),
      q('fresh', [fr('publisher'), fr('feed_type'), fr('source'), fr('first_date'), fr('max_date'), fr('days_behind'), fr('rows')], { sorts: [`${fr('days_behind')} desc`], limit: 100 }),
    ]);
    const t = tot[0] || {};
    const tiles = [
      ['Spend flagged USD', t[b('share_spend_usd_flagged')], 'Currency_Status = USD. The rest is NOT DESCRIBED (Meta, Reddit), counted as USD.', 'flat'],
      ['Spend in other currencies', t[b('share_spend_non_usd')], 'Left out of every spend number.', N(t[b('share_spend_non_usd')]) > 0.01 ? 'bad' : 'good'],
      ['Spend with unknown format', t[b('share_spend_unknown_format')], 'Creative_Format Unknown / Other: cannot be benchmarked by format.', N(t[b('share_spend_unknown_format')]) > 0.1 ? 'warn' : 'good'],
      ['Spend not on client roster', t[b('share_spend_off_roster')], 'In_Client_Roster = false.', N(t[b('share_spend_off_roster')]) > 0.05 ? 'warn' : 'good'],
    ];
    return `${secHead(1, 'What is in, and left out of, the numbers', 'Current period · same filters as the other tabs')}
      <div class="row c4">${tiles.map(([l, v, d, tn]) => `<div class="card kpi dq ${tn}"><div class="kpi-label">${l}</div><div class="kpi-val">${fmt(v, 'pct1')}</div><div class="hint">${d}</div></div>`).join('')}</div>
      <div class="card flush"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th class="n">Spend</th><th class="n">Flagged USD</th><th class="n">Unknown format</th><th class="n">Not on roster</th></tr></thead><tbody>
        ${byPub.map((r) => `<tr><td><i class="dotc" style="background:${pubColor(r[b('publisher')])}"></i>${esc(r[b('publisher')])}</td><td class="n">${fmt(r[b('total_spend')], 'usdc')}</td>
          <td class="n">${fmt(r[b('share_spend_usd_flagged')], 'pct1')}</td><td class="n">${fmt(r[b('share_spend_unknown_format')], 'pct1')}</td><td class="n">${fmt(r[b('share_spend_off_roster')], 'pct1')}</td></tr>`).join('')}</tbody></table></div></div>
      ${secHead(2, 'Freshest date per feed', 'MAX(Date) by publisher and source · green ≤ 2 days · amber ≤ 7 · red = broken feed')}
      <div class="card flush"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th>Feed</th><th>Source</th><th>First date</th><th>Freshest date</th><th class="n">Days behind</th><th class="n">Rows</th></tr></thead><tbody>
        ${fresh.map((r) => { const d = N(r[fr('days_behind')]); return `<tr><td><i class="dotc" style="background:${pubColor(r[fr('publisher')])}"></i>${esc(r[fr('publisher')])}</td><td>${esc(r[fr('feed_type')])}</td><td class="muted">${esc(r[fr('source')])}</td>
          <td>${longDate(r[fr('first_date')])}</td><td>${longDate(r[fr('max_date')])}</td><td class="n"><span class="pill ${d <= 2 ? 'good' : d <= 7 ? 'warn' : 'bad'}">${d}d</span></td><td class="n">${fmt(r[fr('rows')], 'int')}</td></tr>`; }).join('')}</tbody></table></div></div>`;
  }

  const empty = (t) => `<div class="empty">${esc(t)}</div>`;

  // ------------------------------------------------------------------ options

  async function loadOptions() {
    try {
      const rows = await q('perf', [b('client'), b('publisher'), b('media_channel'), b('creative_format'), b('total_spend')],
        { filters: { [b('date_filter')]: '12 months' }, limit: 5000 });
      const uniq = (f) => [...new Set(rows.map((r) => r[f]).filter(Boolean))].sort();
      opts.clients = uniq(b('client')); opts.publishers = uniq(b('publisher'));
      opts.channels = uniq(b('media_channel')); opts.formats = uniq(b('creative_format'));
    } catch { /* bar still works with free text */ }
    await loadConvs();
  }

  async function loadConvs() {
    try {
      const f = filtersFor('perf', { extra: { [b('conversion_type_clean')]: '-NULL' } });
      delete f[b('conversion_type_select')];
      const rows = await q('perf', [b('conversion_type_clean'), b('total_all_conversions_cur')], { filters: f, sorts: [`${b('total_all_conversions_cur')} desc`], limit: 300 });
      opts.convs = rows.filter((r) => N(r[b('total_all_conversions_cur')]) > 0).map((r) => r[b('conversion_type_clean')]);
    } catch { opts.convs = []; }
  }

  // ------------------------------------------------------------------ events

  el.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
    const v = t.dataset.v;
    switch (t.dataset.act) {
      case 'tab': st.tab = v; return render();
      case 'period': st.period = v; loadConvs().then(render); return;
      case 'benchPeriod': st.benchPeriod = v; return render();
      case 'cfiGeo': st.cfiGeo = v; st.cfi.geo = ''; return render();
      case 'cfiLevel': st.cfi.level = v; return render();
      case 'cfiMin': st.cfi.minSpend = Number(v); return render();
      case 'cfiPickGeo': st.cfi.geo = st.cfi.geo === v ? '' : v; return render();
      case 'geoLoc': st.geoLoc = v; return render();
      case 'trend': st.trend = v; return render();
      case 'benchMetric': st.benchMetric = v; return render();
      case 'sig': st.board.signal = v; return render();
      case 'sigjump': st.board.signal = v; st.board.ranked = v !== 'Learning'; st.tab = 'board'; return render();
      case 'sort': st.board.dir = st.board.sort === v ? -st.board.dir : -1; st.board.sort = v; return render();
      case 'open': st.creative = v; st.tab = 'creative'; el.scrollIntoView?.({ block: 'start' }); return render();
      case 'theme': st.dark = !st.dark; return render();
      case 'glossary': st.glossary = !st.glossary; return render();
      case 'apply':
        if ('cfiGeo' in pend && pend.cfiGeo !== st.cfiGeo) st.cfi.geo = '';
        Object.assign(st, pend); for (const k of Object.keys(pend)) delete pend[k];
        // the conversion list follows the chosen client: drop a type the new selection does not report
        loadConvs().then(() => { if (st.conv && !opts.convs.includes(st.conv)) st.conv = ''; render(); }); return;
      case 'reset':
        for (const k of Object.keys(pend)) delete pend[k];
        Object.assign(st, DEFAULTS);
        loadConvs().then(render); return;
      case 'lookml': return host.openDashboard?.(st.tab === 'creative' && st.creative ? `${DASH}?Creative=${encodeURIComponent(st.creative)}` : DASH);
      default:
    }
  });
  el.addEventListener('click', (e) => {
    const dot = e.target.closest('circle.dot');
    if (dot) { st.creative = dot.dataset.key; st.tab = 'creative'; render(); }
  });
  el.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.act === 'sel' && suite) { pend[t.dataset.k] = t.value; syncDirty(); return; }
    if (t.dataset.act === 'sel') {
      st[t.dataset.k] = t.value;
      if (t.dataset.k !== 'conv') loadConvs().then(render); else render();
    }
    if (t.dataset.act === 'ranked') { st.board.ranked = t.checked; render(); }
  });
  if (suite) {
    el.addEventListener('mouseover', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    el.addEventListener('mouseout', (e) => { if (e.target.closest('[data-tip]')) hideTip(); });
    el.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t) showTip(t); });
    el.addEventListener('focusout', hideTip);
    addEventListener('scroll', hideTip, true);
  }
  let typing;
  el.addEventListener('input', (e) => {
    if (e.target.dataset.act !== 'search') return;
    clearTimeout(typing);
    const val = e.target.value;
    typing = setTimeout(async () => {
      st.board.q = val;
      const page = el.querySelector('#page');
      page.innerHTML = await board();
      const box = page.querySelector('.search');
      if (box) { box.focus(); box.setSelectionRange(val.length, val.length); }
    }, 220);
  });

  render();
  loadOptions().then(() => render());
}
