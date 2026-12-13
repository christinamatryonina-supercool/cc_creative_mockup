// Everything the app knows about the LookML: explores, field names, filters, KPI definitions.
// Field names match views/creative_metrics.view.lkml (scripts/gen_metrics.py),
// views/creative_scorecard.view.lkml, views/format_benchmarks.view.lkml and views/data_freshness.view.lkml.

export const MODEL = 'cc_creative_mockup';
export const EX = {
  perf: 'creative_performance',
  history: 'creative_history',
  score: 'creative_scorecard',
  bench: 'format_benchmarks',
  fresh: 'data_freshness',
  geo: 'creative_geo',
  cfi: 'creative_fatigue',
};
// The one LookML dashboard (tabs Overview · Creative detail · Benchmarks).
export const DASH = 'cc_creative_mockup::creative_dashboard';

const B = 'cross_client_creative_mockup_looker_dtable';
export const b = (n) => `${B}.${n}`;
export const s = (n) => `creative_scorecard.${n}`;
export const fb = (n) => `format_benchmarks.${n}`;
export const fr = (n) => `data_freshness.${n}`;
export const g = (n) => `geo.${n}`;
export const c = (n) => `cfi.${n}`;
export const ca = (n) => `creative_attributes.${n}`;

export const PERIODS = [
  { key: 'd7', label: '7D', expr: '7 days' },
  { key: 'd30', label: '30D', expr: '30 days' },
  { key: 'd90', label: '90D', expr: '90 days' },
  { key: 'mtd', label: 'MTD', expr: 'this month' },
  { key: 'qtd', label: 'QTD', expr: 'this quarter' },
  { key: 'ytd', label: 'YTD', expr: 'this year' },
  { key: 'lm', label: 'Last month', expr: 'last month' },
];

export const BENCH_PERIODS = [
  { key: 'd90', label: '90D', expr: '90 days' },
  { key: 'm6', label: '6M', expr: '6 months' },
  { key: 'm12', label: '12M', expr: '12 months' },
];

// Filters in the control bar -> field per explore. null = the explore cannot take it.
export const FILTER_FIELDS = {
  client: { perf: b('client'), history: null, score: s('client_filter'), bench: fb('client_filter'), geo: g('client'), cfi: c('client') },
  publisher: { perf: b('publisher'), history: null, score: s('publisher_filter'), bench: null, geo: g('publisher'), cfi: c('publisher') },
  channel: { perf: b('media_channel'), history: null, score: s('channel_filter'), bench: fb('channel_filter'), geo: ca('media_channel'), cfi: ca('media_channel') },
  format: { perf: b('creative_format'), history: null, score: s('format_filter'), bench: null, geo: null, cfi: null },
  conv: { perf: b('conversion_type_select'), history: b('conversion_type_select'), score: s('conversion_type_select'), bench: null, geo: g('conversion_type_select'), cfi: null },
};
export const DATE_FIELD = { perf: b('date_filter'), history: b('date_filter'), score: s('date_filter'), bench: fb('date_filter'), geo: g('date_date') };

// Creative Fatigue Index (views/cfi.view.lkml, thresholds in manifest.lkml).
export const CFI_GEO = [
  { key: 'country', label: 'Country' },
  { key: 'state', label: 'US state' },
  { key: 'all', label: 'All geos' },
];
export const CFI_LEVELS = {
  High: { tone: 'bad', action: 'Refresh required next sprint' },
  Medium: { tone: 'warn', action: 'Add to next creative brief' },
  Low: { tone: 'good', action: 'No refresh needed' },
  'Insufficient data': { tone: 'mute', action: 'Insufficient data' },
};
export const CFI_COMPONENTS = [
  { k: 's_freq', label: 'Frequency', w: 0.35, color: '#7B5BE3' },
  { k: 's_ctr', label: 'CTR decline', w: 0.30, color: '#FF5A1F' },
  { k: 's_cpm', label: 'CPM increase', w: 0.20, color: '#3D7BD9' },
  { k: 's_cpa', label: 'CPA increase', w: 0.15, color: '#1E1E1E' },
];
export const cfiTone = (v) => (v == null || v === '' ? 'mute' : Number(v) >= 70 ? 'bad' : Number(v) >= 40 ? 'warn' : 'good');

// good: up | down | none. fmt: see format.js.
export const KPIS = [
  { key: 'spend', label: 'Spend', sub: 'USD accounts', m: 'total_spend', fmt: 'usdc', good: 'none', hero: true,
    desc: 'SUM(Cost) of USD accounts. Meta and Reddit arrive as NOT DESCRIBED and are counted as USD.' },
  { key: 'impr', label: 'Impressions', m: 'total_impressions', fmt: 'compact', good: 'up', desc: 'SUM(Impressions), delivery rows.' },
  { key: 'ctr', label: 'CTR', m: 'ctr', fmt: 'pct2', good: 'up', desc: 'SUM(Clicks) / SUM(Impressions).' },
  { key: 'cpm', label: 'CPM', m: 'cpm', fmt: 'usd2', good: 'down', desc: '1,000 × Spend / Impressions. Lower is better.' },
  { key: 'vcr', label: 'Video completion', m: 'vcr', fmt: 'pct1', good: 'up', desc: 'Completions / video starts (impressions where starts are not reported). Video rows only.' },
  { key: 'conv', label: 'Conversions', m: 'selected_conversions', fmt: 'compact', good: 'up', desc: 'Selected conversion type, or each client × publisher\'s primary conversion. Types are never added up.' },
  { key: 'cpa', label: 'CPA', m: 'cpa', fmt: 'usd2', good: 'down', desc: 'Spend / Conversions of the same type. Lower is better.' },
  { key: 'active', label: 'Active creatives', m: 'active_creatives', fmt: 'int', good: 'none', desc: 'Distinct Ad Keys with impressions > 0.' },
];

export const TREND_METRICS = [
  { key: 'ctr', label: 'CTR', fmt: 'pct2', calc: (r) => ratio(r.clicks, r.impr) },
  { key: 'cpm', label: 'CPM', fmt: 'usd2', calc: (r) => ratio(r.spend * 1000, r.impr) },
  { key: 'vcr', label: 'VCR', fmt: 'pct1', calc: (r) => ratio(r.vc, r.vden) },
  { key: 'cpa', label: 'CPA', fmt: 'usd2', calc: (r) => ratio(r.spend, r.conv) },
];
function ratio(a, b) { return b > 0 ? a / b : null; }

// Calm platform tones (DEPT Pulse); orange is reserved for emphasis.
export const PUBLISHER_COLORS = {
  'Google Ads': '#1E1E1E', Meta: '#7B5BE3', LinkedIn: '#3D7BD9', 'Microsoft Ads': '#2FB5BA',
  DV360: '#B5C665', 'The Trade Desk': '#56BBE5', Reddit: '#E7A33E', TikTok: '#C95773', Snapchat: '#E8D33A',
};
export const pubColor = (p) => PUBLISHER_COLORS[p] || '#B9B0A9';

export const FORMAT_COLORS = {
  'Text / Search': '#1E1E1E', Video: '#FF5A1F', 'Image / Static': '#3D7BD9', 'Carousel / Collection': '#7B5BE3',
  'HTML5 / Rich media': '#2FB5BA', Audio: '#B5C665', 'Performance Max (mixed)': '#8C8681', 'Other / Unknown': '#D7D2CE',
};
export const fmtColor = (f) => FORMAT_COLORS[f] || '#C9C3BC';

// Swap the series colours (the Reporting Suite uses the Checkr chart palette).
export function applyPalette({ publishers = {}, formats = {} } = {}) {
  Object.assign(PUBLISHER_COLORS, publishers);
  Object.assign(FORMAT_COLORS, formats);
}

export const SIGNALS = {
  Scale: { tone: 'good', hint: 'CTR index ≥ 120 and spend share below its fair share of peers: give it more budget.' },
  Fatigue: { tone: 'bad', hint: 'CTR in the last 7 days is 30%+ below its first 7 days live: refresh it.' },
  Watch: { tone: 'warn', hint: 'CTR index below 80 against its peers.' },
  Hold: { tone: 'flat', hint: 'Within the normal range of its peers.' },
  Learning: { tone: 'mute', hint: 'Fewer than 1,000 impressions: not ranked yet.' },
};

export const QUADRANTS = [
  { key: 'Under-funded winner', short: 'Under-funded winners', action: 'scale', tone: 'good', pos: 'tl' },
  { key: 'Workhorse', short: 'Workhorses', action: 'protect, watch fatigue', tone: 'ink', pos: 'tr' },
  { key: 'Low-cost test', short: 'Low-cost tests', action: 'let tests finish', tone: 'mute', pos: 'bl' },
  { key: 'Budget leak', short: 'Budget leaks', action: 'refresh or cut', tone: 'bad', pos: 'br' },
];

export const GLOSSARY = [
  ['Peer group', 'Same client × publisher × creative format, same period. Index 100 = the peer group average.'],
  ['CTR / VCR index', 'Creative rate ÷ peer rate × 100. Shown only with ≥ 1,000 impressions.'],
  ['CPM / CPA efficiency', 'Peer cost ÷ creative cost × 100, so above 100 is always better.'],
  ['Signal', 'Scale (index ≥ 120, under-funded) · Fatigue (CTR −30% vs first 7 days) · Watch (index < 80) · Hold · Learning (< 1,000 impressions).'],
  ['Format benchmark', 'Each creative-month against its client × publisher × month baseline: actual ÷ expected × 100. Hidden under 2 clients or 10 creatives.'],
  ['Spend', 'USD accounts only. Meta and Reddit (Currency Status NOT DESCRIBED) bill in USD and count.'],
  ['Creative Fatigue Index (CFI)', '0-100 per creative × platform × geo: 35% frequency (a proxy until reach lands) + 30% CTR decline + 20% CPM increase + 15% CPA increase, last 7 days vs days 8-35. Only the worse direction counts. Low < 40 · Medium 40-70 · High ≥ 70. * = partial (a component missing, its weight spread over the others). Below the volume floor: Insufficient data.'],
  ['Geo', 'Country and US state from the geo table. Not included: LinkedIn and Reddit (no geo reporting), Microsoft PMax and ~1% of Google spend; The Trade Desk is indicative. Totals are a little below the other tabs.'],
  ['Conversions', 'One type at a time: the picked type, or each client × publisher\'s primary conversion (manifest.lkml).'],
];
