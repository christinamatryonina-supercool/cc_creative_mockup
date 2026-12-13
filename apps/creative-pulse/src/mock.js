// Mock data for the local previews (Creative Pulse and Reporting Suite Creative).
// Shapes match the real explores; numbers are fake.

let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const short = (f) => f.split('.').pop();

const CLIENTS = ['Checkr', 'Procore', 'Sekisui House'];
const PUBS = ['Google Ads', 'LinkedIn', 'Meta', 'Microsoft Ads', 'DV360', 'The Trade Desk', 'Reddit'];
const FORMATS = ['Text / Search', 'Video', 'Image / Static', 'Carousel / Collection', 'HTML5 / Rich media', 'Unknown'];
const SIGS = ['Scale', 'Hold', 'Hold', 'Hold', 'Watch', 'Fatigue', 'Learning'];
const QUADS = ['Under-funded winner', 'Workhorse', 'Low-cost test', 'Budget leak'];
const CONVS = ['Demo Request', 'All Lead', 'High Converting Action (GA4)', 'SQL', 'Lead', 'Pricing Conversion'];

const creatives = Array.from({ length: 160 }, (_, i) => {
  const pub = pick(PUBS);
  const fmt = pub === 'Google Ads' || pub === 'Microsoft Ads' ? 'Text / Search' : pick(FORMATS.slice(1));
  const spend = Math.round(2e5 * rnd() ** 3 + 300);
  const impr = Math.round(spend * (60 + 400 * rnd()));
  const ctrI = 40 + rnd() * 140;
  return {
    ad_key: `ak_${1000 + i}`, ad_name: `${pick(['Spring', 'Brand', 'Always-on', 'Q4', 'Launch', 'Retarget'])} · ${pick(['Hero', 'Testimonial', 'Product demo', 'Offer', 'How it works'])} ${i}`,
    client: pick(CLIENTS), publisher: pub, campaign: `${pick(['NB', 'BR', 'PROS', 'RT'])}_${pick(['US', 'EMEA', 'ALL'])}_${2026}`,
    creative_format: fmt, media_channel: pub === 'Google Ads' || pub === 'Microsoft Ads' ? 'Paid Search' : pub === 'DV360' || pub === 'The Trade Desk' ? 'Programmatic' : 'Paid Social',
    days_live: Math.round(5 + rnd() * 200), first_active: `2026-${String(1 + Math.floor(rnd() * 11)).padStart(2, '0')}-${String(1 + Math.floor(rnd() * 27)).padStart(2, '0')}`,
    is_new_in_period: rnd() < 0.15 ? 'Yes' : 'No', spend, impressions: impr, clicks: Math.round(impr * 0.01 * ctrI / 100),
    conversions: Math.round(spend / (40 + rnd() * 300)), ctr: 0.01 * ctrI / 100, vcr: fmt === 'Video' ? 0.2 + rnd() * 0.5 : null,
    cpa: 40 + rnd() * 300, ctr_index: impr > 1000 ? ctrI : null, vcr_index: fmt === 'Video' ? 60 + rnd() * 90 : null,
    cpm_index: 60 + rnd() * 90, cpa_index: 50 + rnd() * 110, spend_share_index: 15 + rnd() * 400, peer_creatives: 2 + Math.floor(rnd() * 20),
    signal: impr < 1000 ? 'Learning' : pick(SIGS), budget_quadrant: pick(QUADS), ctr_vs_launch: -0.5 + rnd() * 0.7,
    headline: 'Background checks in minutes, not days', body_text: 'Fast, compliant screening trusted by 100,000+ customers. Start free today.',
    landing_url: 'https://example.com/lp/background-checks', call_to_action: 'Get started', creative_type_raw: fmt === 'Video' ? 'VIDEO_AD' : 'RESPONSIVE_SEARCH_AD',
    account: 'Main account', ad_group: 'Core', channel: pub, last_active: '2026-12-06', cpm: 8 + rnd() * 30, peer_ctr: 0.012, peer_cpm: 18, peer_vcr: 0.34,
    peer_cpa: 160, peer_group: '', launch_ctr: 0.016, recent_ctr: 0.011, spend_share_of_peers: rnd() * 0.4, fair_share: 0.1, currency_code: 'USD',
  };
}).sort((a, c) => c.spend - a.spend);
creatives.forEach((c) => { c.peer_group = `${c.client} · ${c.publisher} · ${c.creative_format}`; });

function rowsFor({ explore, fields, filters }) {
  const F = fields.map(short);
  const has = (n) => F.includes(n);
  if (explore === 'creative_scorecard') {
    const key = Object.entries(filters).find(([k]) => k.endsWith('.ad_key'));
    const list = key ? creatives.filter((c) => c.ad_key === key[1]) : creatives;
    return list.map((c) => Object.fromEntries(fields.map((f) => [f, c[short(f)] ?? null])));
  }
  if (explore === 'creative_fatigue') return cfiRows(fields, filters);
  if (explore === 'creative_geo') return geoRows(fields, filters);
  if (explore === 'data_freshness') {
    return PUBS.flatMap((p, i) => ['Delivery', 'Conversions'].map((t) => ({
      'data_freshness.publisher': p, 'data_freshness.feed_type': t, 'data_freshness.source': `${p} ${t === 'Delivery' ? 'Static Metrics' : 'Conversion'}`,
      'data_freshness.first_date': '2025-01-01', 'data_freshness.max_date': i === 6 && t === 'Conversions' ? '2026-11-24' : '2026-12-07',
      'data_freshness.days_behind': i === 6 && t === 'Conversions' ? 14 : 1, 'data_freshness.rows': Math.round(1e4 + rnd() * 1e6),
    })));
  }
  if (explore === 'format_benchmarks') {
    const out = [];
    for (const f of FORMATS.slice(0, 5)) for (const p of PUBS) {
      if (rnd() < 0.25) continue;
      const ok = rnd() > 0.3;
      out.push({ 'format_benchmarks.creative_format': f, 'format_benchmarks.publisher': p,
        'format_benchmarks.ctr_index': ok ? 60 + rnd() * 90 : null, 'format_benchmarks.vcr_index': ok && f === 'Video' ? 70 + rnd() * 70 : null,
        'format_benchmarks.cpm_efficiency': ok ? 60 + rnd() * 80 : null, 'format_benchmarks.clients': ok ? 2 + Math.floor(rnd() * 2) : 1,
        'format_benchmarks.creatives': Math.round(5 + rnd() * 120), 'format_benchmarks.total_spend': Math.round(rnd() * 3e6) });
    }
    return out;
  }
  // creative_performance / creative_history
  const B = 'cross_client_creative_mockup_looker_dtable.';
  const base = { total_spend: 4.1e6, total_impressions: 3.1e8, total_clicks: 2.9e6, total_video_completions: 1.2e7, total_video_base: 3.4e7,
    selected_conversions: 21400, active_creatives: 4210, total_all_conversions: 61000, total_click_through_conversions: 40000,
    total_view_through_conversions: 21000, total_all_conversion_value: 2.4e6, spend_all_currencies: 4.1e6 };
  const ratio = { ctr: 0.0094, cpm: 13.2, vcr: 0.35, cpa: 191, share_spend_usd_flagged: 0.83, share_spend_non_usd: 0, share_spend_unknown_format: 0.21, share_spend_off_roster: 0.44 };
  if (has('days_into_period')) {
    const out = [];
    for (const per of ['Current', 'Previous']) for (let d = 1; d <= 30; d++) {
      const w = (per === 'Current' ? 1.06 : 1) * (1 + 0.15 * Math.sin(d / 3)) / 30;
      out.push(Object.fromEntries(fields.map((f) => { const n = short(f); return [f, n === 'days_into_period' ? d : n === 'period' ? per : (base[n] ?? 100) * w * (0.9 + rnd() * 0.2)]; })));
    }
    return out;
  }
  if (has('date_week')) {
    const out = [];
    for (let i = 0; i < 6; i++) for (const p of PUBS) {
      const d = new Date(Date.UTC(2026, 10, 2 + i * 7)).toISOString().slice(0, 10);
      const sh = { 'Google Ads': 0.5, LinkedIn: 0.17, 'Microsoft Ads': 0.1, DV360: 0.1, Meta: 0.08, 'The Trade Desk': 0.03, Reddit: 0.02 }[p];
      out.push(Object.fromEntries(fields.map((f) => { const n = short(f); return [f, n === 'date_week' ? d : n === 'publisher' ? p : (base[n] ?? 0) * sh / 6 * (0.8 + rnd() * 0.4)]; })));
    }
    return out;
  }
  if (has('date_date')) {
    const out = [];
    for (let i = 0; i < 90; i++) {
      const d = new Date(Date.UTC(2026, 8, 1 + i)).toISOString().slice(0, 10);
      const impr = 20000 + rnd() * 8000;
      out.push({ [`${B}date_date`]: d, [`${B}total_impressions`]: impr, [`${B}total_clicks`]: impr * (0.018 - i * 0.00011) * (0.85 + rnd() * 0.3), [`${B}total_spend`]: 200 + rnd() * 120 });
    }
    return out;
  }
  if (has('conversion_type_clean')) {
    return CONVS.map((c, i) => Object.fromEntries(fields.map((f) => { const n = short(f); return [f, n === 'conversion_type_clean' ? c : n === 'is_primary_conversion' ? (i === 0 ? 'Yes' : 'No') : Math.round((base[n] ?? 100) / (5 + i * 8))]; })));
  }
  if (has('creative_format_group')) {
    const out = [];
    for (const p of PUBS) for (const f of ['Text / Search', 'Video', 'Image / Static', 'Carousel / Collection', 'Other / Unknown']) {
      if ((p === 'Google Ads' || p === 'Microsoft Ads') && f !== 'Text / Search' && rnd() < 0.8) continue;
      out.push({ [`${B}publisher`]: p, [`${B}creative_format_group`]: f, [`${B}total_spend`]: rnd() * 4e5 });
    }
    return out;
  }
  if (has('client') && has('media_channel')) {
    return CLIENTS.flatMap((c) => PUBS.map((p) => ({ [`${B}client`]: c, [`${B}publisher`]: p, [`${B}media_channel`]: pick(['Paid Search', 'Paid Social', 'Programmatic']), [`${B}creative_format`]: pick(FORMATS), [`${B}total_spend`]: 1 })));
  }
  if (has('publisher')) {
    return PUBS.map((p) => Object.fromEntries(fields.map((f) => { const n = short(f); return [f, n === 'publisher' ? p : base[n] != null ? base[n] * rnd() : ratio[n] != null ? ratio[n] * (0.5 + rnd()) : 0]; })));
  }
  // one-row KPI / data-quality queries
  return [Object.fromEntries(fields.map((f) => {
    const n = short(f);
    const m = n.replace(/_(cur|prev|chg)$/, '');
    const v = base[m] ?? ratio[m] ?? 1;
    if (n.endsWith('_chg')) return [f, rnd() * 0.36 - 0.12];
    if (n.endsWith('_prev')) return [f, v * (0.85 + rnd() * 0.25)];
    return [f, v];
  }))];
}

// ---- Creative Fatigue (cfi) and Geo mocks
const GEOS = ['United States', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'Japan', 'France', 'India', 'Brazil', 'Netherlands'];
const STATES = ['California, US', 'Texas, US', 'New York, US', 'Florida, US', 'Illinois, US', 'Washington, US', 'Georgia, US', 'Ohio, US'];
const geoPubs = PUBS.filter((p) => p !== 'LinkedIn' && p !== 'Reddit');
const cfiBase = creatives.slice(0, 90).flatMap((cr, i) => {
  const geos = cr.publisher === 'LinkedIn' || cr.publisher === 'Reddit' ? [] : GEOS.slice(0, 1 + (i % 4));
  return geos.map((gv, j) => {
    const sp = Math.round(cr.spend / 30 * (j === 0 ? 0.7 : 0.1) * (0.6 + rnd()));
    const enough = sp > 120 && rnd() > 0.12;
    const comp = { s_freq: ['Google Ads', 'Microsoft Ads'].includes(cr.publisher) ? null : Math.round(rnd() ** 1.6 * 100),
      s_ctr: rnd() < 0.15 ? null : Math.round(rnd() ** 1.4 * 100), s_cpm: Math.round(rnd() ** 2 * 100), s_cpa: rnd() < 0.35 ? null : Math.round(rnd() ** 2 * 100) };
    const W = { s_freq: 0.35, s_ctr: 0.3, s_cpm: 0.2, s_cpa: 0.15 };
    let num = 0, den = 0;
    for (const [k, w] of Object.entries(W)) if (comp[k] != null) { num += w * comp[k]; den += w; }
    const score = enough && den ? num / den : null;
    const partial = enough && (comp.s_ctr == null || comp.s_cpa == null || comp.s_cpm == null || (comp.s_freq == null && !['Google Ads', 'Microsoft Ads'].includes(cr.publisher)));
    const lvl = score == null ? 'Insufficient data' : score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low';
    const drv = score == null ? null : ['Frequency (proxy)', 'CTR decline', 'CPM increase', 'CPA increase'][Object.keys(W).reduce((bi, k, ki, arr) => ((W[k] * (comp[k] || 0)) > (W[arr[bi]] * (comp[arr[bi]] || 0)) ? ki : bi), 0)];
    return { ad_key: cr.ad_key, ad_name: cr.ad_name, publisher: cr.publisher, client: cr.client, campaign: cr.campaign, geo_value: gv,
      cfi_score: score, cfi_partial: partial ? 'Yes' : 'No', has_score: score == null ? 'No' : 'Yes', fatigue_level: lvl,
      recommended_action: { High: 'Refresh required next sprint', Medium: 'Add to next creative brief', Low: 'No refresh needed' }[lvl] || 'Insufficient data',
      level_rank: { High: 3, Medium: 2, Low: 1 }[lvl] || 0, spend_l7_value: sp, spend_l7: sp, main_driver: drv, freq_source: comp.s_freq == null ? 'not applicable' : 'proxy', ...comp };
  });
});

function cfiRows(fields, filters) {
  const F = fields.map(short);
  const want = (k) => fields.find((f) => short(f) === k);
  let rows = cfiBase;
  const fv = (k) => Object.entries(filters).find(([f]) => short(f) === k)?.[1];
  if (fv('client')) rows = rows.filter((r) => r.client === fv('client'));
  if (fv('publisher')) rows = rows.filter((r) => r.publisher === fv('publisher'));
  if (fv('has_score') === 'Yes') rows = rows.filter((r) => r.cfi_score != null);
  const agg = (rs) => {
    const sc = rs.filter((r) => r.cfi_score != null);
    const w = sc.reduce((a, r) => a + r.spend_l7_value, 0);
    const hi = sc.filter((r) => r.cfi_score >= 70);
    const spAll = rs.reduce((a, r) => a + r.spend_l7_value, 0);
    return { cfi_weighted: w ? sc.reduce((a, r) => a + r.cfi_score * r.spend_l7_value, 0) / w : null, any_partial: rs.some((r) => r.cfi_partial === 'Yes') ? 1 : 0,
      scored_creatives: sc.length, high_creatives: hi.length, medium_creatives: sc.filter((r) => r.cfi_score >= 40 && r.cfi_score < 70).length,
      insufficient_creatives: rs.length - sc.length, spend_l7: spAll, spend_l7_high: hi.reduce((a, r) => a + r.spend_l7_value, 0),
      share_spend_high: w ? hi.reduce((a, r) => a + r.spend_l7_value, 0) / w : null, share_partial: sc.length ? sc.filter((r) => r.cfi_partial === 'Yes').length / sc.length : null,
      as_of_date: '2026-12-12' };
  };
  const measures = ['cfi_weighted', 'any_partial', 'scored_creatives', 'high_creatives', 'medium_creatives', 'insufficient_creatives', 'spend_l7', 'spend_l7_high', 'share_spend_high', 'share_partial', 'as_of_date'];
  const dims = F.filter((k) => !measures.includes(k));
  if (!dims.length) { const a = agg(rows); return [Object.fromEntries(fields.map((f) => [f, a[short(f)] ?? null]))]; }
  if (dims.includes('ad_key')) {
    const sorted = [...rows].sort((a, x) => (x.level_rank - a.level_rank) || ((x.cfi_score ?? -1) - (a.cfi_score ?? -1)) || (x.spend_l7_value - a.spend_l7_value));
    return sorted.map((r) => Object.fromEntries(fields.map((f) => [f, r[short(f)] ?? null])));
  }
  const groups = new Map();
  for (const r of rows) { const k = dims.map((d) => r[d]).join('|'); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
  return [...groups.values()].map((rs) => { const a = agg(rs); return Object.fromEntries(fields.map((f) => { const k = short(f); return [f, dims.includes(k) ? rs[0][k] : a[k] ?? null]; })); })
    .sort((a, x) => (x[want('spend_l7')] || 0) - (a[want('spend_l7')] || 0));
}

function geoRows(fields, filters) {
  const F = fields.map(short);
  const has = (n) => F.includes(n);
  const gl = [...STATES, ...GEOS.slice(1)];
  const sp = (i) => 9e5 / (1 + i * 0.7);
  if (has('ad_key')) {
    return gl.flatMap((gv, i) => creatives.slice(0, 25).filter(() => rnd() < 0.4).map((cr) => ({ 'geo.geo': gv, 'geo.ad_key': cr.ad_key, 'creative_attributes.ad_name': cr.ad_name,
      'geo.publisher': cr.publisher, 'creative_attributes.creative_format': cr.creative_format, 'geo.total_spend': sp(i) * (0.05 + rnd() * 0.3),
      'geo.total_impressions': 1e5 * rnd() + 5000, 'geo.ctr': 0.004 + rnd() * 0.02, 'geo.cpa': 60 + rnd() * 300 })));
  }
  if (has('country') && has('publisher')) {
    return GEOS.flatMap((cn, i) => geoPubs.map((p) => ({ 'geo.country': cn, 'geo.publisher': p, 'geo.total_spend': (i === 0 ? 3e6 : sp(i)) * rnd() })));
  }
  if (has('geo')) {
    return gl.map((gv, i) => ({ 'geo.geo': gv, 'geo.total_spend': sp(i), 'geo.total_impressions': sp(i) * 80, 'geo.ctr': 0.006 + rnd() * 0.012, 'geo.cpm': 8 + rnd() * 20,
      'geo.conversions': Math.round(sp(i) / (80 + rnd() * 200)), 'geo.cpa': 80 + rnd() * 200, 'geo.active_creatives': Math.round(20 + rnd() * 300) }));
  }
  return [{ 'geo.total_spend': 3.7e6, 'geo.countries': 41, 'geo.us_states': 51, 'geo.share_spend_unknown_country': 0.012, 'geo.ctr': 0.0102, 'geo.cpa': 176, 'geo.conversions': 19800 }];
}

export const mockApi = {
  async run(q) {
    await new Promise((r) => setTimeout(r, 120 + rnd() * 250));
    return rowsFor(q);
  },
};
