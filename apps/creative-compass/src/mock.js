// Mock data for the local preview of DEPT Creative Compass.
// Reuses the Creative Pulse mock for creative_scorecard / format_benchmarks / data_freshness and the
// one-row KPI queries, and adds creative_geo, creative_fatigue and the per-creative / per-format
// creative_performance queries this app runs. Shapes match the real explores; numbers are fake.
import { mockApi as pulseMock } from '../../creative-pulse/src/mock.js';

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const short = (f) => f.split('.').pop();
const B = 'cross_client_creative_mockup_looker_dtable.';
const CLIENTS = ['Checkr', 'Procore', 'Sekisui House'];
const PUBS = ['Google Ads', 'LinkedIn', 'Meta', 'Microsoft Ads', 'DV360', 'The Trade Desk', 'Reddit'];
const GEO_PUBS = ['Google Ads', 'Meta', 'Microsoft Ads', 'DV360', 'The Trade Desk'];
const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'France', 'Japan', 'Netherlands', 'India', 'Brazil', 'Mexico', 'Spain'];
const STATES = ['California, US', 'Texas, US', 'New York, US', 'Florida, US', 'Illinois, US', 'Washington, US', 'Georgia, US', 'Massachusetts, US', 'Colorado, US', 'Arizona, US'];
const NAMES = Array.from({ length: 80 }, (_, i) => `${pick(['Spring', 'Brand', 'Always-on', 'Q4', 'Launch', 'Retarget'])} · ${pick(['Hero', 'Testimonial', 'Product demo', 'Offer', 'How it works'])} ${i}`);
const DRIVERS = ['CTR decline', 'Frequency (proxy)', 'CPM increase', 'CPA increase'];
const TODAY = Date.UTC(2026, 11, 7);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

function perf(fields, filters) {
  const F = fields.map(short);
  const has = (n) => F.includes(n);
  if (has('ad_key') && has('ctr_prev')) {
    return NAMES.slice(0, 60).map((n, i) => {
      const ctrP = 0.004 + rnd() * 0.02;
      const cpaP = 60 + rnd() * 300;
      return { [`${B}ad_key`]: `ak_${i}`, [`${B}ad_name`]: n, [`${B}publisher`]: pick(PUBS), [`${B}client`]: pick(CLIENTS),
        [`${B}total_spend_cur`]: Math.round(2e5 * (1 - i / 60) ** 2 + 2000), [`${B}ctr_cur`]: ctrP * (0.6 + rnd() * 0.8), [`${B}ctr_prev`]: i % 9 === 0 ? null : ctrP,
        [`${B}cpa_cur`]: cpaP * (0.7 + rnd() * 0.6), [`${B}cpa_prev`]: cpaP };
    });
  }
  if (has('date_week')) {
    return Array.from({ length: 12 }, (_, i) => {
      const spend = 2.6e5 * (0.85 + 0.03 * i + rnd() * 0.12);
      return { [`${B}date_week`]: iso(TODAY - (11 - i) * 7 * 864e5 - 6 * 864e5), [`${B}total_spend`]: spend,
        [`${B}ctr`]: 0.0105 - 0.00028 * i + rnd() * 0.0008, [`${B}cpa`]: 150 + 4 * i + rnd() * 18, [`${B}cpm`]: 18 + 0.5 * i + rnd() * 2 };
    });
  }
  if (has('date_date') && has('ad_key')) {
    const keys = String(filters[`${B}ad_key`] || '').split(/(?<!\^),/).map((k) => k.replace(/\^(.)/g, '$1')).filter(Boolean);
    const out = [];
    keys.forEach((k, j) => {
      const base = 0.008 + rnd() * 0.012;
      for (let d = 34; d >= 0; d--) {
        const decay = d < 7 ? 1 - (7 - d) * (0.05 + 0.02 * j) : 1;
        out.push({ [`${B}ad_key`]: k, [`${B}date_date`]: iso(TODAY - d * 864e5), [`${B}total_impressions`]: 20000 + rnd() * 5000, [`${B}ctr`]: base * decay * (0.9 + rnd() * 0.2) });
      }
    });
    return out;
  }
  if (has('creative_format_group') && has('total_spend_cur')) {
    return [['Text / Search', 1.9e6], ['Video', 7.2e5], ['Image / Static', 6.1e5], ['Carousel / Collection', 2.4e5], ['HTML5 / Rich media', 1.1e5], ['Other / Unknown', 5.2e5]]
      .map(([k, v]) => ({ [`${B}creative_format_group`]: k, [`${B}total_spend_cur`]: v, [`${B}ctr_cur`]: 0.004 + rnd() * 0.02, [`${B}cpa_cur`]: 80 + rnd() * 250 }));
  }
  if (has('conversion_type_clean')) {
    return ['Demo Request', 'Lead', 'Micro SMB Activation', 'Sign Up', 'Schedule Consultation Form Submission', 'All Lead']
      .map((cv, i) => ({ [`${B}conversion_type_clean`]: cv, [`${B}total_all_conversions_cur`]: 20000 / (i + 1) }));
  }
  if (F.length === 2 && has('client')) return CLIENTS.map((x, i) => ({ [`${B}client`]: x, [`${B}total_spend_cur`]: 3e6 / (i + 1) }));
  if (F.length === 2 && has('publisher')) return PUBS.map((x, i) => ({ [`${B}publisher`]: x, [`${B}total_spend_cur`]: 2e6 / (i + 1) }));
  return null;
}

function geo(fields, filters) {
  const F = fields.map(short);
  const has = (n) => F.includes(n);
  const G = 'geo.';
  const geos = [...STATES.slice(0, 6), ...COUNTRIES.slice(1)];
  if (has('countries')) {
    return [{ [`${G}total_spend`]: 3.6e6, [`${G}countries`]: 41, [`${G}us_states`]: 51, [`${G}share_spend_unknown_country`]: 0.012, [`${G}ctr`]: 0.0091, [`${G}cpa`]: 188 }];
  }
  if (has('country') || has('state')) {
    const ALLST = ['California', 'Texas', 'New York', 'Florida', 'Illinois', 'Washington', 'Georgia', 'Massachusetts', 'Colorado', 'Arizona', 'Pennsylvania', 'Ohio',
      'North Carolina', 'New Jersey', 'Virginia', 'Michigan', 'Minnesota', 'Oregon', 'Utah', 'Tennessee', 'Missouri', 'Indiana', 'Maryland', 'Wisconsin', 'Nevada', 'Louisiana', 'Kentucky', 'Alabama', 'Oklahoma', 'Iowa', 'Kansas', 'Connecticut', 'South Carolina', 'Idaho', 'Nebraska', 'New Mexico', 'Hawaii', 'Alaska', 'District of Columbia'];
    const keys = has('state') ? ALLST : ['United States', 'Canada', 'United Kingdom', 'Germany', 'Australia', 'France', 'Japan', 'Netherlands', 'India', 'Brazil', 'Mexico', 'Spain', 'New Zealand', 'Singapore', 'Ireland', 'Sweden', 'Unknown'];
    return keys.map((k, i) => {
      const spend = Math.round((has('state') ? 4e5 : 2.4e6) / (i + 1) ** 1.05 * (0.8 + rnd() * 0.4));
      const conv = Math.round(spend / (90 + rnd() * 260));
      return { [`${G}${has('state') ? 'state' : 'country'}`]: k, [`${G}total_spend`]: spend, [`${G}total_impressions`]: spend * 70, [`${G}ctr`]: 0.004 + rnd() * 0.018, [`${G}conversions`]: conv, [`${G}cpa`]: spend / Math.max(conv, 1) };
    });
  }
  if (has('ad_name')) {
    const out = [];
    geos.forEach((gv, gi) => {
      for (let j = 0; j < 4; j++) {
        out.push({ [`${G}geo`]: gv, 'creative_attributes.ad_name': pick(NAMES), [`${G}publisher`]: pick(GEO_PUBS),
          [`${G}total_spend`]: Math.round((9e5 / (gi + 1)) * (j === 0 ? 0.55 : 0.15) * (0.8 + rnd() * 0.4)), [`${G}ctr`]: 0.004 + rnd() * 0.02, [`${G}cpa`]: 80 + rnd() * 300 });
      }
    });
    return out.sort((a, b) => b[`${G}total_spend`] - a[`${G}total_spend`]);
  }
  return geos.map((gv, i) => {
    const spend = Math.round(1.1e6 / (i + 1) ** 0.9);
    const conv = Math.round(spend / (90 + rnd() * 260));
    return { [`${G}geo`]: gv, [`${G}total_spend`]: spend, [`${G}total_impressions`]: spend * 70, [`${G}ctr`]: 0.004 + rnd() * 0.018, [`${G}conversions`]: conv, [`${G}cpa`]: spend / Math.max(conv, 1) };
  });
}

function cfi(fields, filters) {
  const F = fields.map(short);
  const has = (n) => F.includes(n);
  const C = 'cfi.';
  const lvl = filters[`${C}geo_level`] || 'country';
  const geos = lvl === 'all' ? ['All geos'] : lvl === 'state' ? [...STATES, ...COUNTRIES.slice(1, 6)] : COUNTRIES;
  const pubs = lvl === 'all' ? PUBS : GEO_PUBS;
  if (has('high_creatives')) {
    return [{ [`${C}cfi_weighted`]: 46.3, [`${C}any_partial`]: 1, [`${C}high_creatives`]: 23, [`${C}medium_creatives`]: 61, [`${C}scored_creatives`]: 318,
      [`${C}insufficient_creatives`]: 204, [`${C}share_spend_high`]: 0.14, [`${C}spend_l7_high`]: 61200, [`${C}spend_l7`]: 437000 }];
  }
  if (has('main_driver') && !has('ad_name')) {
    return DRIVERS.map((d, i) => ({ [`${C}main_driver`]: d, [`${C}scored_creatives`]: 120 / (i + 1), [`${C}spend_l7`]: 180000 / (i + 1) }));
  }
  if (has('ad_name')) {
    const n = has('fatigue_level') && !has('campaign') ? 160 : 10;
    return Array.from({ length: n }, (_, i) => {
      const score = n === 10 ? 92 - i * 4 - rnd() * 3 : Math.max(2, Math.min(98, 100 * rnd() ** 1.6));
      return { [`${C}publisher`]: pick(pubs), [`${C}geo_value`]: pick(geos), [`${C}campaign`]: `${pick(['NB', 'BR', 'PROS', 'RT'])}_${pick(['US', 'EMEA', 'ALL'])}_2026`,
        [`${C}ad_name`]: pick(NAMES), [`${C}ad_key`]: `Meta|act_1|${1000 + i}`, [`${C}fatigue_level`]: score >= 70 ? 'High' : score >= 40 ? 'Medium' : 'Low', [`${C}recommended_action`]: score >= 70 ? 'Refresh required next sprint' : 'Add to next creative brief',
        [`${C}cfi_score`]: score, [`${C}cfi_partial`]: rnd() < 0.3 ? 'Yes' : 'No', [`${C}spend_l7`]: Math.round(n === 10 ? 1000 + rnd() * 15000 : 60 + 30000 * rnd() ** 3), [`${C}main_driver`]: pick(DRIVERS),
        [`${C}level_rank`]: score >= 70 ? 3 : 2, [`${C}as_of_date`]: '2026-12-06' };
    });
  }
  // matrix
  const out = [];
  geos.forEach((gv, gi) => pubs.forEach((p) => {
    if (rnd() < 0.18) return;
    out.push({ [`${C}geo_value`]: gv, [`${C}publisher`]: p, [`${C}cfi_weighted`]: rnd() < 0.08 ? null : 10 + rnd() * 80,
      [`${C}any_partial`]: rnd() < 0.25 ? 1 : 0, [`${C}spend_l7`]: Math.round((60000 / (gi + 1)) * rnd() + 50) });
  }));
  return out;
}

function score(rows) {
  // spread first_active over the last ~4 months so the launch chart has a shape
  return rows.map((r) => {
    const back = Math.floor(rnd() ** 1.4 * 130);
    const first = TODAY - back * 864e5;
    const out = { ...r };
    if ('creative_scorecard.first_active' in out) out['creative_scorecard.first_active'] = iso(first);
    if ('creative_scorecard.days_live' in out) out['creative_scorecard.days_live'] = Math.max(1, back - Math.floor(rnd() * 3));
    if ('creative_scorecard.is_new_in_period' in out) out['creative_scorecard.is_new_in_period'] = back <= 30 ? 'Yes' : 'No';
    return out;
  });
}

export const mockApi = {
  async run(q) {
    await new Promise((r) => setTimeout(r, 200 + rnd() * 400));
    const { explore, fields, filters = {} } = q;
    if (explore === 'creative_geo') return geo(fields, filters);
    if (explore === 'creative_fatigue') return cfi(fields, filters);
    if (explore === 'creative_performance') {
      const r = perf(fields, filters);
      if (r) return r;
      const one = await pulseMock.run(q);
      return one.map((x) => (`${B}data_through` in x ? { ...x, [`${B}data_through`]: '2026-12-06' } : x));
    }
    const rows = await pulseMock.run(q);
    return explore === 'creative_scorecard' ? score(rows) : rows;
  },
};
