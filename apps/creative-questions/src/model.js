// Everything the app knows about the LookML: explores, field names, filters.
// Field names match views/creative_metrics.view.lkml, creative_scorecard, format_benchmarks,
// data_freshness, geo_metrics (+ creative_attributes) and cfi.

export const MODEL = 'cc_creative_mockup';
export const DASH = 'cc_creative_mockup::creative_dashboard';
export const EX = {
  perf: 'creative_performance', score: 'creative_scorecard', bench: 'format_benchmarks',
  fresh: 'data_freshness', geo: 'creative_geo', cfi: 'creative_fatigue',
};
const B = 'cross_client_creative_mockup_looker_dtable';
export const b = (n) => `${B}.${n}`;
export const s = (n) => `creative_scorecard.${n}`;
export const fb = (n) => `format_benchmarks.${n}`;
export const fr = (n) => `data_freshness.${n}`;
export const g = (n) => `geo.${n}`;
export const c = (n) => `cfi.${n}`;
export const ca = (n) => `creative_attributes.${n}`;

export const PERIODS = [
  { key: 'd7', label: '7D', expr: '7 days', days: 7 },
  { key: 'd30', label: '30D', expr: '30 days', days: 30 },
  { key: 'd90', label: '90D', expr: '90 days', days: 90 },
];

// Control -> field per explore (null = the explore cannot take it).
export const FILTERS = {
  date: { perf: b('date_filter'), score: s('date_filter'), bench: fb('date_filter'), geo: g('date_date'), cfi: null },
  client: { perf: b('client'), score: s('client_filter'), bench: fb('client_filter'), geo: g('client'), cfi: c('client') },
  publisher: { perf: b('publisher'), score: s('publisher_filter'), bench: null, geo: g('publisher'), cfi: c('publisher') },
  conv: { perf: b('conversion_type_select'), score: s('conversion_type_select'), bench: null, geo: g('conversion_type_select'), cfi: null },
};

export const PUBLISHER_COLORS = {
  'Google Ads': '#1E1E1E', Meta: '#7B5BE3', LinkedIn: '#3D7BD9', 'Microsoft Ads': '#2FB5BA',
  DV360: '#B5C665', 'The Trade Desk': '#56BBE5', Reddit: '#E7A33E',
};
export const pubColor = (p) => PUBLISHER_COLORS[p] || '#B9B0A9';
export const FORMAT_COLORS = {
  'Text / Search': '#1E1E1E', Video: '#FF5A1F', 'Image / Static': '#3D7BD9', 'Carousel / Collection': '#7B5BE3',
  'HTML5 / Rich media': '#2FB5BA', Audio: '#B5C665', 'Performance Max (mixed)': '#8C8681', 'Other / Unknown': '#D7D2CE',
};
export const fmtColor = (f) => FORMAT_COLORS[f] || '#C9C3BC';

// CFI thresholds (manifest constants cfi_medium / cfi_high).
export const CFI_MEDIUM = 40;
export const CFI_HIGH = 70;
