// geomap.js — dependency-free geo visuals that return SVG/HTML strings.
// Bundled into Looker extensions by esbuild: no network, no external images or fonts.
//
// Exports:
//   usTileMap(items, opts)       US state tile-grid cartogram (50 states + DC)
//   worldBubbleMap(items, opts)  equirectangular world map with proportional bubbles
//   countryName(key)             'CA' -> 'Canada', 'XX' -> 'Unknown'
//   stateCode(key)               'California, US' -> 'CA', unknown -> null

const INK = '#111111';
const MUTED = '#77726C';
const LINES = '#DEDBD6';
const ORANGE = '#FF5A1F';
const LAND = '#E7E4DF';
const MISSING = '#EEECE8';
const NEUTRAL = '#F3F1EE';
const DEFAULT_COLORS = ['#F3F1EE', '#FFD3C2', '#FF8F66', '#FF5A1F', '#B8360A'];

let uid = 0;

// ---------------------------------------------------------------- helpers

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

const norm = (s) =>
  String(s == null ? '' : s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[.'’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const num = (v) => {
  if (v == null || v === '') return null;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

const r1 = (n) => Math.round(n * 10) / 10;

function defaultFmt(v) {
  const a = Math.abs(v);
  const trim = (x) => x.toFixed(1).replace(/\.0$/, '');
  if (a >= 1e9) return trim(v / 1e9) + 'B';
  if (a >= 1e6) return trim(v / 1e6) + 'M';
  if (a >= 1e3) return trim(v / 1e3) + 'K';
  if (a >= 100) return String(Math.round(v));
  return String(Math.round(v * 100) / 100);
}

function safeFmt(fmt) {
  const f = typeof fmt === 'function' ? fmt : defaultFmt;
  return (v) => {
    if (v == null || !Number.isFinite(v)) return '–';
    try {
      const s = f(v);
      return s == null ? '' : String(s);
    } catch (e) {
      return defaultFmt(v);
    }
  };
}

function hexToRgb(hex) {
  let h = String(hex).replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  if (!Number.isFinite(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbToHex = (rgb) =>
  '#' + rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lerpColor = (a, b, t) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const k = Math.max(0, Math.min(1, t));
  return rgbToHex(A.map((c, i) => c + (B[i] - c) * k));
};
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// White text on dark fills (incl. DEPT orange), ink otherwise.
const textOn = (fill) => (luminance(fill) < 0.32 ? '#FFFFFF' : INK);

function quantile(sorted, p) {
  if (!sorted.length) return 0;
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

// Builds a colour scale. Sequential = quantile bins (robust to skewed media data);
// diverging = linear around `mid`, symmetric by the largest deviation.
function makeScale(values, opts) {
  const sorted = values.slice().sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const div = opts.diverging;
  if (div && typeof div === 'object') {
    const mid = num(div.mid) == null ? 0 : num(div.mid);
    const low = div.low || '#1C8C5E';
    const high = div.high || '#D2452A';
    let dev = 0;
    for (const v of sorted) dev = Math.max(dev, Math.abs(v - mid));
    if (!dev) dev = 1;
    return {
      kind: 'diverging', min, max, mid, dev, low, high,
      color: (v) => {
        const t = (v - mid) / dev;
        return t < 0 ? lerpColor(NEUTRAL, low, -t) : lerpColor(NEUTRAL, high, t);
      },
    };
  }
  const colors = Array.isArray(opts.colors) && opts.colors.length ? opts.colors : DEFAULT_COLORS;
  const n = colors.length;
  const thresholds = [];
  for (let k = 1; k < n; k++) thresholds.push(quantile(sorted, k / n));
  return {
    kind: 'quantile', min, max, colors, thresholds,
    color: (v) => {
      if (n === 1) return colors[0];
      if (min === max) return colors[Math.floor(n / 2)];
      let i = 0;
      while (i < thresholds.length && v > thresholds[i]) i++;
      return colors[i];
    },
  };
}

function titleHtml(title) {
  return title
    ? `<div class="geo-title" style="font-size:13px;font-weight:600;color:${INK};margin:0 0 6px">${esc(title)}</div>`
    : '';
}

function noteHtml(text) {
  return `<div class="geo-note" style="font-size:11px;color:${MUTED};margin-top:4px">${esc(text)}</div>`;
}

// ---------------------------------------------------------------- US states

// [code, name, row, col] — standard tile-grid layout (12 cols x 8 rows).
const STATES = [
  ['AK', 'Alaska', 0, 0], ['ME', 'Maine', 0, 11],
  ['WI', 'Wisconsin', 1, 6], ['VT', 'Vermont', 1, 10], ['NH', 'New Hampshire', 1, 11],
  ['WA', 'Washington', 2, 1], ['ID', 'Idaho', 2, 2], ['MT', 'Montana', 2, 3], ['ND', 'North Dakota', 2, 4],
  ['MN', 'Minnesota', 2, 5], ['IL', 'Illinois', 2, 6], ['MI', 'Michigan', 2, 7], ['NY', 'New York', 2, 9],
  ['MA', 'Massachusetts', 2, 10],
  ['OR', 'Oregon', 3, 1], ['NV', 'Nevada', 3, 2], ['WY', 'Wyoming', 3, 3], ['SD', 'South Dakota', 3, 4],
  ['IA', 'Iowa', 3, 5], ['IN', 'Indiana', 3, 6], ['OH', 'Ohio', 3, 7], ['PA', 'Pennsylvania', 3, 8],
  ['NJ', 'New Jersey', 3, 9], ['CT', 'Connecticut', 3, 10], ['RI', 'Rhode Island', 3, 11],
  ['CA', 'California', 4, 1], ['UT', 'Utah', 4, 2], ['CO', 'Colorado', 4, 3], ['NE', 'Nebraska', 4, 4],
  ['MO', 'Missouri', 4, 5], ['KY', 'Kentucky', 4, 6], ['WV', 'West Virginia', 4, 7], ['VA', 'Virginia', 4, 8],
  ['MD', 'Maryland', 4, 9], ['DE', 'Delaware', 4, 10],
  ['AZ', 'Arizona', 5, 2], ['NM', 'New Mexico', 5, 3], ['KS', 'Kansas', 5, 4], ['AR', 'Arkansas', 5, 5],
  ['TN', 'Tennessee', 5, 6], ['NC', 'North Carolina', 5, 7], ['SC', 'South Carolina', 5, 8],
  ['DC', 'District of Columbia', 5, 9],
  ['OK', 'Oklahoma', 6, 4], ['LA', 'Louisiana', 6, 5], ['MS', 'Mississippi', 6, 6], ['AL', 'Alabama', 6, 7],
  ['GA', 'Georgia', 6, 8],
  ['HI', 'Hawaii', 7, 0], ['TX', 'Texas', 7, 4], ['FL', 'Florida', 7, 9],
];
const STATE_BY_CODE = new Map(STATES.map((s) => [s[0], s]));
const STATE_LOOKUP = new Map();
for (const [code, name] of STATES) {
  STATE_LOOKUP.set(code.toLowerCase(), code);
  STATE_LOOKUP.set(norm(name), code);
}
for (const a of ['washington dc', 'washington d c', 'dc', 'district of columbia', 'd c']) STATE_LOOKUP.set(a, 'DC');

/** 'California' | 'CA' | 'California, US' | 'ca, us' -> 'CA'; unknown -> null */
export function stateCode(key) {
  if (key == null) return null;
  const s = String(key).trim().replace(/\s*,\s*(us|usa|u\.s\.?(a\.?)?|united states( of america)?)\s*$/i, '');
  return STATE_LOOKUP.get(norm(s)) || null;
}

/**
 * US tile-grid cartogram.
 * @param {Array<{key:string, value:number|null, label?:string, tip?:string}>} items
 * @param {{fmt?:(v:number)=>string, colors?:string[], title?:string,
 *          diverging?:{mid:number, low?:string, high?:string},
 *          dataAttr?:string|boolean, selected?:string}} [opts]
 * @returns {string} HTML string (div > optional title + responsive SVG with legend)
 */
export function usTileMap(items, opts = {}) {
  const fmt = safeFmt(opts.fmt);
  const byCode = new Map();
  let unmatched = 0;
  for (const it of Array.isArray(items) ? items : []) {
    if (!it) continue;
    const code = stateCode(it.key);
    if (!code) { unmatched++; continue; }
    if (byCode.has(code)) continue; // first occurrence wins
    byCode.set(code, { item: it, value: num(it.value) });
  }
  const values = [...byCode.values()].map((d) => d.value).filter((v) => v != null);
  const scale = values.length ? makeScale(values, opts) : null;
  const selCode = opts.selected != null ? stateCode(opts.selected) : null;
  const attr = opts.dataAttr ? 'data-geo' : null;

  const S = 48; const STEP = 52; const PAD = 2;
  const W = 12 * STEP - (STEP - S) + PAD * 2;
  const mapH = 8 * STEP - (STEP - S) + PAD * 2;
  const tiles = [];
  for (const [code, name, row, col] of STATES) {
    const d = byCode.get(code);
    const v = d ? d.value : null;
    const fill = v != null && scale ? scale.color(v) : MISSING;
    const txt = v != null ? textOn(fill) : MUTED;
    const label = d && d.item.label ? d.item.label : name;
    const tip = d && d.item.tip ? d.item.tip : `${label}: ${v != null ? fmt(v) : 'no data'}`;
    const valStr = v != null ? fmt(v) : '–';
    const vfs = valStr.length > 7 ? 8.5 : 10;
    const sel = selCode === code;
    const x = PAD + col * STEP;
    const y = PAD + row * STEP;
    const dataAttr = attr && d ? ` ${attr}="${esc(d.item.key)}"` : '';
    tiles.push(
      `<g class="geo-tile${sel ? ' is-selected' : ''}" transform="translate(${x},${y})"${dataAttr}${dataAttr ? ' style="cursor:pointer"' : ''}>` +
        `<title>${esc(tip)}</title>` +
        `<rect width="${S}" height="${S}" rx="6" fill="${fill}"${sel ? ` stroke="${INK}" stroke-width="2.5"` : ''}/>` +
        `<text x="${S / 2}" y="21" text-anchor="middle" font-size="12" font-weight="600" fill="${txt}">${code}</text>` +
        `<text x="${S / 2}" y="36" text-anchor="middle" font-size="${vfs}" fill="${txt}"${v != null && txt === INK ? ' fill-opacity="0.8"' : ''}>${esc(valStr)}</text>` +
      `</g>`
    );
  }

  // Legend
  const legendY = mapH + 14;
  let legend = '';
  if (scale && scale.kind === 'quantile') {
    const sw = 72; const n = scale.colors.length;
    const lx = PAD;
    legend += scale.colors
      .map((c, i) => `<rect x="${lx + i * sw}" y="${legendY}" width="${sw - 2}" height="10" rx="2" fill="${c}"/>`)
      .join('');
    const ticks = [scale.min, ...scale.thresholds, scale.max];
    legend += ticks
      .map((t, i) => {
        const anchor = i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle';
        const tx = i === ticks.length - 1 ? lx + n * sw - 2 : lx + i * sw - (i ? 1 : 0);
        return `<text x="${tx}" y="${legendY + 24}" text-anchor="${anchor}" font-size="10" fill="${MUTED}">${esc(fmt(t))}</text>`;
      })
      .join('');
  } else if (scale && scale.kind === 'diverging') {
    const id = `geo-div-${++uid}`;
    const gw = 240;
    legend +=
      `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">` +
      `<stop offset="0" stop-color="${scale.low}"/><stop offset="0.5" stop-color="${NEUTRAL}"/><stop offset="1" stop-color="${scale.high}"/>` +
      `</linearGradient></defs>` +
      `<rect x="${PAD}" y="${legendY}" width="${gw}" height="10" rx="2" fill="url(#${id})"/>` +
      `<text x="${PAD}" y="${legendY + 24}" font-size="10" fill="${MUTED}">${esc(fmt(scale.mid - scale.dev))}</text>` +
      `<text x="${PAD + gw / 2}" y="${legendY + 24}" text-anchor="middle" font-size="10" fill="${INK}">${esc(fmt(scale.mid))}</text>` +
      `<text x="${PAD + gw}" y="${legendY + 24}" text-anchor="end" font-size="10" fill="${MUTED}">${esc(fmt(scale.mid + scale.dev))}</text>`;
  }
  legend +=
    `<rect x="${W - PAD - 150}" y="${legendY}" width="10" height="10" rx="2" fill="${MISSING}"/>` +
    `<text x="${W - PAD - 136}" y="${legendY + 9}" font-size="10" fill="${MUTED}">No data</text>`;
  if (unmatched) {
    legend += `<text x="${W - PAD}" y="${legendY + 24}" text-anchor="end" font-size="10" fill="${MUTED}">${unmatched} geo${unmatched === 1 ? '' : 's'} not matched to a state</text>`;
  }
  const H = legendY + 32;

  return (
    `<div class="geo-map geo-us">${titleHtml(opts.title)}` +
    `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" role="img"` +
    ` aria-label="${esc(opts.title || 'US state map')}" style="display:block;font-family:inherit;overflow:visible">` +
    tiles.join('') + legend +
    `</svg></div>`
  );
}

// ---------------------------------------------------------------- countries

// [iso2, iso3, name, lat, lon, ...aliases]
const COUNTRIES = [
  ['US', 'USA', 'United States', 39.8, -98.6, 'United States of America', 'America', 'U.S.', 'U.S.A.'],
  ['CA', 'CAN', 'Canada', 57, -103],
  ['MX', 'MEX', 'Mexico', 23.6, -102.5],
  ['BR', 'BRA', 'Brazil', -10.8, -52.9],
  ['AR', 'ARG', 'Argentina', -35.4, -65.2],
  ['CL', 'CHL', 'Chile', -32, -71],
  ['CO', 'COL', 'Colombia', 4.1, -73.1],
  ['PE', 'PER', 'Peru', -9.2, -75],
  ['GB', 'GBR', 'United Kingdom', 53.5, -2, 'UK', 'U.K.', 'Great Britain', 'Britain', 'England', 'Scotland', 'Wales', 'Northern Ireland'],
  ['IE', 'IRL', 'Ireland', 53.2, -8, 'Republic of Ireland'],
  ['FR', 'FRA', 'France', 46.6, 2.4],
  ['DE', 'DEU', 'Germany', 51.1, 10.4, 'Deutschland'],
  ['ES', 'ESP', 'Spain', 40.2, -3.6],
  ['PT', 'PRT', 'Portugal', 39.6, -8],
  ['IT', 'ITA', 'Italy', 42.8, 12.6],
  ['NL', 'NLD', 'Netherlands', 52.2, 5.5, 'The Netherlands', 'Holland'],
  ['BE', 'BEL', 'Belgium', 50.6, 4.6],
  ['LU', 'LUX', 'Luxembourg', 49.8, 6.1],
  ['CH', 'CHE', 'Switzerland', 46.8, 8.2],
  ['AT', 'AUT', 'Austria', 47.6, 14.1],
  ['DK', 'DNK', 'Denmark', 56, 10],
  ['SE', 'SWE', 'Sweden', 62.8, 16.7],
  ['NO', 'NOR', 'Norway', 61.5, 9.5],
  ['FI', 'FIN', 'Finland', 64.5, 26],
  ['IS', 'ISL', 'Iceland', 64.9, -18.6],
  ['PL', 'POL', 'Poland', 52.1, 19.4],
  ['CZ', 'CZE', 'Czechia', 49.8, 15.5, 'Czech Republic'],
  ['SK', 'SVK', 'Slovakia', 48.7, 19.7, 'Slovak Republic'],
  ['HU', 'HUN', 'Hungary', 47.2, 19.4],
  ['RO', 'ROU', 'Romania', 45.9, 25],
  ['BG', 'BGR', 'Bulgaria', 42.8, 25.2],
  ['GR', 'GRC', 'Greece', 39.1, 22],
  ['TR', 'TUR', 'Turkey', 39, 35.2, 'Turkiye', 'Türkiye'],
  ['UA', 'UKR', 'Ukraine', 49, 31.4],
  ['RU', 'RUS', 'Russia', 60, 90, 'Russian Federation'],
  ['IL', 'ISR', 'Israel', 31.4, 35],
  ['AE', 'ARE', 'UAE', 23.9, 54.3, 'United Arab Emirates', 'U.A.E.'],
  ['SA', 'SAU', 'Saudi Arabia', 24, 45, 'KSA'],
  ['QA', 'QAT', 'Qatar', 25.3, 51.2],
  ['KW', 'KWT', 'Kuwait', 29.3, 47.6],
  ['EG', 'EGY', 'Egypt', 26.6, 30],
  ['MA', 'MAR', 'Morocco', 31.9, -6.9],
  ['NG', 'NGA', 'Nigeria', 9.6, 8.1],
  ['KE', 'KEN', 'Kenya', 0.5, 37.9],
  ['ZA', 'ZAF', 'South Africa', -29, 25.1],
  ['GH', 'GHA', 'Ghana', 7.9, -1.2],
  ['IN', 'IND', 'India', 22.9, 79.6],
  ['PK', 'PAK', 'Pakistan', 29.9, 69.4],
  ['BD', 'BGD', 'Bangladesh', 23.8, 90.3],
  ['LK', 'LKA', 'Sri Lanka', 7.6, 80.7],
  ['CN', 'CHN', 'China', 35.9, 104.2, "People's Republic of China", 'PRC', 'Mainland China'],
  ['HK', 'HKG', 'Hong Kong', 22.3, 114.2, 'Hong Kong SAR', 'Hong Kong SAR China'],
  ['TW', 'TWN', 'Taiwan', 23.7, 121, 'Taiwan, Province of China'],
  ['JP', 'JPN', 'Japan', 36.2, 138.3],
  ['KR', 'KOR', 'South Korea', 36.4, 127.8, 'Korea', 'Republic of Korea', 'Korea, Republic of', 'Korea (South)'],
  ['SG', 'SGP', 'Singapore', 1.35, 103.8],
  ['MY', 'MYS', 'Malaysia', 4.2, 102],
  ['TH', 'THA', 'Thailand', 15.1, 101],
  ['VN', 'VNM', 'Vietnam', 16, 106.3, 'Viet Nam'],
  ['PH', 'PHL', 'Philippines', 12.9, 122],
  ['ID', 'IDN', 'Indonesia', -2.5, 117],
  ['AU', 'AUS', 'Australia', -25.7, 134.5],
  ['NZ', 'NZL', 'New Zealand', -41.5, 172.8],
  ['YE', 'YEM', 'Yemen', 15.9, 47.6],
  ['JO', 'JOR', 'Jordan', 31.2, 36.8],
  ['LB', 'LBN', 'Lebanon', 33.9, 35.9],
  ['EE', 'EST', 'Estonia', 58.7, 25.5],
  ['LV', 'LVA', 'Latvia', 56.9, 24.9],
  ['LT', 'LTU', 'Lithuania', 55.3, 23.9],
  ['HR', 'HRV', 'Croatia', 45.1, 15.6],
  ['SI', 'SVN', 'Slovenia', 46.1, 14.8],
  ['RS', 'SRB', 'Serbia', 44.2, 20.8],
  ['CY', 'CYP', 'Cyprus', 35, 33.2],
  ['MT', 'MLT', 'Malta', 35.9, 14.4],
  ['KZ', 'KAZ', 'Kazakhstan', 48, 67],
  ['UY', 'URY', 'Uruguay', -32.8, -56],
  ['CR', 'CRI', 'Costa Rica', 9.9, -84.2],
  ['PA', 'PAN', 'Panama', 8.5, -80.1],
  ['DO', 'DOM', 'Dominican Republic', 18.9, -70.5],
  ['PR', 'PRI', 'Puerto Rico', 18.2, -66.5],
  ['GT', 'GTM', 'Guatemala', 15.7, -90.3],
  ['EC', 'ECU', 'Ecuador', -1.5, -78.4],
  ['VE', 'VEN', 'Venezuela', 7.1, -66.2],
  ['NP', 'NPL', 'Nepal', 28.4, 84.1],
  // extras
  ['AL', 'ALB', 'Albania', 41.1, 20.2],
  ['BA', 'BIH', 'Bosnia and Herzegovina', 44.2, 17.8, 'Bosnia'],
  ['MK', 'MKD', 'North Macedonia', 41.6, 21.7, 'Macedonia'],
  ['ME', 'MNE', 'Montenegro', 42.7, 19.4],
  ['BY', 'BLR', 'Belarus', 53.7, 28],
  ['MD', 'MDA', 'Moldova', 47.2, 28.5],
  ['GE', 'GEO', 'Georgia', 42.3, 43.4],
  ['AM', 'ARM', 'Armenia', 40.1, 45],
  ['AZ', 'AZE', 'Azerbaijan', 40.3, 47.6],
  ['IQ', 'IRQ', 'Iraq', 33.2, 43.7],
  ['IR', 'IRN', 'Iran', 32.4, 53.7, 'Iran, Islamic Republic of'],
  ['AF', 'AFG', 'Afghanistan', 33.9, 67.7],
  ['OM', 'OMN', 'Oman', 21.5, 55.9],
  ['BH', 'BHR', 'Bahrain', 26, 50.5],
  ['DZ', 'DZA', 'Algeria', 28, 1.7],
  ['TN', 'TUN', 'Tunisia', 34, 9.5],
  ['ET', 'ETH', 'Ethiopia', 9.1, 40.5],
  ['TZ', 'TZA', 'Tanzania', -6.4, 34.9],
  ['UG', 'UGA', 'Uganda', 1.4, 32.3],
  ['CI', 'CIV', "Cote d'Ivoire", 7.5, -5.5, 'Ivory Coast'],
  ['SN', 'SEN', 'Senegal', 14.5, -14.5],
  ['CM', 'CMR', 'Cameroon', 7.4, 12.4],
  ['BO', 'BOL', 'Bolivia', -16.3, -63.6],
  ['PY', 'PRY', 'Paraguay', -23.4, -58.4],
  ['HN', 'HND', 'Honduras', 15.2, -86.2],
  ['SV', 'SLV', 'El Salvador', 13.8, -88.9],
  ['NI', 'NIC', 'Nicaragua', 12.9, -85.2],
  ['JM', 'JAM', 'Jamaica', 18.1, -77.3],
  ['TT', 'TTO', 'Trinidad and Tobago', 10.7, -61.2],
  ['MM', 'MMR', 'Myanmar', 21.9, 95.9, 'Burma'],
  ['KH', 'KHM', 'Cambodia', 12.6, 104.9],
  ['LA', 'LAO', 'Laos', 19.9, 102.5],
  ['MN', 'MNG', 'Mongolia', 46.9, 103.8],
  ['MO', 'MAC', 'Macao', 22.2, 113.5, 'Macau'],
  ['UZ', 'UZB', 'Uzbekistan', 41.4, 64.6],
];
const COUNTRY_BY_CODE = new Map();
const COUNTRY_LOOKUP = new Map();
for (const row of COUNTRIES) {
  const [iso2, iso3, name, lat, lon, ...aliases] = row;
  const rec = { iso2, iso3, name, lat, lon };
  COUNTRY_BY_CODE.set(iso2, rec);
  COUNTRY_LOOKUP.set(iso2.toLowerCase(), rec);
  COUNTRY_LOOKUP.set(iso3.toLowerCase(), rec);
  COUNTRY_LOOKUP.set(norm(name), rec);
  for (const a of aliases) COUNTRY_LOOKUP.set(norm(a), rec);
}

function findCountry(key) {
  if (key == null) return null;
  const k = norm(key);
  if (!k) return null;
  return COUNTRY_LOOKUP.get(k) || COUNTRY_LOOKUP.get(k.replace(/^the /, '')) || null;
}

/** 'CA' -> 'Canada', 'United States of America' -> 'United States', 'XX' -> 'Unknown'.
 *  Unmatched longer names are returned as given (trimmed). */
export function countryName(key) {
  const c = findCountry(key);
  if (c) return c.name;
  const s = key == null ? '' : String(key).trim();
  if (!s || s.length <= 3 || /^(unknown|n\/?a|none|null|other|\(not set\)|zz)$/i.test(s)) return 'Unknown';
  return s;
}

// ---------------------------------------------------------------- world land

const MAP_W = 960;
const MAP_H = 480;
const px = (lon) => ((lon + 180) / 360) * MAP_W;
const py = (lat) => ((90 - lat) / 180) * MAP_H;

// Very simplified hand-drawn land outlines, [lon, lat].
const LAND_POLYS = [
  // North America
  [[-168,66],[-162,70],[-156,71.5],[-141,70],[-128,70],[-115,68.5],[-100,68],[-95,72],[-82,69],[-80,63],[-94,59],[-92,57],[-82,55],[-79,52],[-78,58],[-77,62],[-70,61],[-65,60],[-60,56],[-56,52],[-59,48],[-65,48],[-61,45.5],[-67,44.5],[-70,42],[-74,40.5],[-76,37],[-75.5,35],[-81,31.5],[-80,27],[-80.5,25.2],[-82.5,27.5],[-84,30],[-89,30.2],[-94,29.5],[-97.5,27],[-97.5,22],[-95,18.5],[-91,19],[-90.5,21],[-87,21.5],[-88,16],[-84,15.5],[-83.5,11],[-81.5,9],[-79.5,9.5],[-77.5,8],[-80,7.5],[-83,8.5],[-86,11],[-88,13.3],[-92,14.5],[-96,15.7],[-101,17.5],[-105.5,20],[-105.5,23],[-109.5,26.5],[-112.5,29.5],[-114.7,31.5],[-112.5,27],[-110,23],[-112,24.5],[-115,28],[-117,32.5],[-120.5,34.5],[-124,40],[-124.5,43],[-124,46.5],[-123,49],[-127.5,51],[-131,54.5],[-135,57.5],[-140,59.8],[-146,60.5],[-152,59],[-158,57],[-162,55.5],[-158,58.5],[-162,59],[-165,62.5],[-166,64.5]],
  // Arctic islands (Baffin / Ellesmere, rough)
  [[-80,73.5],[-68,70],[-62,66.5],[-66,62.5],[-74,64],[-78,66],[-90,70],[-90,74],[-80,76],[-75,79],[-62,82.5],[-80,83],[-95,80],[-90,76]],
  // Greenland
  [[-73,78.2],[-66,80.5],[-60,82],[-45,82.8],[-30,83.5],[-20,82],[-18,80],[-19,77],[-18.5,74.5],[-22,72.5],[-22,70.5],[-25,69.3],[-32,68],[-35.5,66],[-40,65],[-43,60],[-46,60.8],[-49,62.5],[-51,64.3],[-53.5,66.5],[-53,68.5],[-55,70.8],[-54.5,72],[-57,74.5],[-61,76],[-68,76.5]],
  // Cuba, Hispaniola
  [[-85,21.9],[-80,23.2],[-74.2,20.2],[-77.7,19.9]],
  [[-74.4,18.4],[-68.4,18.6],[-69.8,19.9],[-73,19.8]],
  // South America
  [[-77.5,8],[-75,11],[-71.5,12.4],[-68,10.6],[-62,10.7],[-60,8.5],[-57,6],[-52,5],[-50,1.5],[-48.5,-1],[-44,-2.5],[-39,-3.5],[-35,-5.5],[-35,-9],[-37.5,-12.5],[-39,-17.5],[-40.5,-22],[-44,-23],[-48.5,-26],[-48.7,-28.5],[-52,-32],[-54,-34.8],[-57.5,-35],[-57,-38],[-62,-39],[-65,-41],[-64,-43],[-67.5,-46],[-66,-48],[-69,-51],[-68.5,-53],[-67,-55],[-72,-54],[-75,-50],[-74,-44],[-73.5,-39],[-71.5,-32],[-71,-25],[-70,-18.5],[-75,-15],[-77,-12],[-79.5,-7],[-81,-5],[-80,-2],[-80,1],[-78.5,2.5],[-77.5,4],[-77.4,7]],
  // Europe (incl. Scandinavia)
  [[60,68],[50,68],[44,66.5],[40,67],[33,69.4],[28,71],[20,70],[15,68.5],[12.5,66],[10.5,64],[5.3,62],[5,59],[6,58],[7.5,58],[10.5,59.3],[11.3,58.5],[12.8,56],[14.3,55.4],[16,56.2],[16.5,57.5],[18.5,59.5],[17.3,61],[17.5,62.5],[21.5,65.5],[25,65.5],[25.5,64.5],[21.5,63],[21.3,61],[22.8,60],[26,60.5],[30,60],[28,59.5],[23.5,59.2],[24,58.3],[21.5,57.5],[21,56],[21,55],[19.5,54.4],[14.5,54],[11,54],[10.8,54.5],[10,57.5],[8.5,57],[8.2,55.5],[8.8,54],[7,53.5],[5,53],[4,51.5],[1.6,51],[-1.5,49.7],[-4.7,48.4],[-2.3,47],[-1.2,46],[-1.8,43.4],[-9,43.2],[-9.5,39],[-9,37],[-6,36.2],[-2,36.8],[0,38.8],[0.5,40.5],[3.2,42],[3,43.3],[6,43.1],[8.5,44.3],[10.5,43],[12.5,41.5],[15.6,40],[16,38],[17,39],[18.5,40.2],[16,41.5],[13.5,43.6],[12.3,45.4],[13.7,45.6],[15.5,43.5],[19.5,41.8],[19.5,40],[21,38],[23,36.5],[24,38],[22.8,40.5],[26,40.8],[29,41.2],[28,43.5],[29.7,45.2],[31,46.6],[33.5,44.5],[36.5,45.3],[38,47],[40,47],[48,47],[60,52]],
  // Great Britain, Ireland, Iceland
  [[-5.5,50],[1.5,51.2],[1.7,52.7],[0,53.5],[-1.6,55.6],[-2,57],[-1.8,57.6],[-4,58.6],[-5,58.6],[-6.2,56.5],[-5,55],[-3,54.4],[-3.2,53.4],[-4.6,52.8],[-5.2,51.7],[-3.2,51.4]],
  [[-6,52],[-6,54],[-7.5,55.3],[-8.5,54.4],[-10,53.5],[-10.3,51.8],[-8,51.6]],
  [[-22.5,64],[-24,65.5],[-22,66.4],[-16,66.5],[-13.6,65],[-15,64.3],[-18.7,63.4]],
  // Africa
  [[-17,21],[-16,24],[-13,27.7],[-10,29.5],[-9.5,32],[-6.5,34],[-5.9,35.8],[-2,35.1],[3,36.8],[10,37.3],[11,35.5],[10,34],[11.5,33],[15,32.4],[19,30.3],[20,32],[24,32],[29,30.9],[32.3,31.3],[34.2,31.3],[32.6,29.8],[34,27],[35.5,24],[37.3,19],[38.5,18],[39.7,15.3],[43.3,12.5],[44,10.5],[51,11.8],[51,10.5],[49,6.5],[46,2],[41.5,-1.5],[39.5,-4.5],[39.2,-8],[40.5,-10.5],[40.5,-15],[37,-18],[35.3,-22],[35.5,-24],[32.8,-26],[32.5,-28.5],[30,-31.5],[27,-33.7],[22,-34.2],[18.5,-34.2],[18,-32],[15,-26.5],[14.5,-22.5],[11.8,-17.5],[13.5,-12],[13,-9],[12,-5],[9,-1],[9.5,3.5],[8.5,4.5],[6,4.3],[4,6.4],[1,6],[-2,4.8],[-7.5,4.4],[-11.5,6.8],[-13.3,9],[-15,11],[-16.8,13.2],[-17.5,14.7],[-16,18],[-16.2,20]],
  // Madagascar
  [[44,-25],[47,-25],[49.5,-17],[50.4,-15.5],[49.5,-12],[48,-13.5],[44.3,-16.3],[43.4,-21.5]],
  // Asia
  [[26,40.3],[27,37],[30,36.3],[36,36.5],[35,33],[34.5,31.5],[34.5,29.5],[35,28],[37,25.5],[39,21.5],[42.5,15],[43.5,12.7],[45,13],[48.5,14],[52,15.6],[55,17.5],[57.5,19],[59.8,22.5],[57,24],[56.3,26.2],[54,24.2],[51.5,24.6],[51.5,26],[50,26.5],[48.5,29.5],[50.5,30],[54,26.8],[57,25.8],[61.5,25.2],[66.5,25.4],[68,23.5],[70,21],[72.8,19],[74,15],[76.5,8.5],[78,8.2],[79.8,10.3],[80.3,13.5],[80,15.8],[83,17.5],[86.5,20],[88,21.8],[90,22],[91.8,22.4],[94,18.5],[94.5,16],[97.5,16.5],[98.5,13],[98.5,9],[100.3,6.2],[101,3],[103.5,1.3],[104,2],[103.5,4.5],[102,6.2],[100.5,8.5],[99.2,10.5],[100.5,13.4],[102.5,12],[105,8.6],[106.7,10.4],[109.3,12],[109,15],[107,17],[106,19],[108,21.5],[110.5,20.4],[112,21.7],[116,22.8],[119.5,25.5],[121.5,28.5],[121.8,31],[120.5,33],[119,35],[122.5,37],[118,38],[118,39.2],[121.5,40.8],[124,39.8],[125.3,37.5],[126.5,34.5],[129.3,35.2],[129.5,37],[128.5,38.6],[130,42.5],[135,43.5],[138,46.5],[140.3,48.5],[141,52],[137,54],[135.5,54.8],[140.5,57.8],[148,59.3],[155,59.2],[156.5,57.5],[156,51],[160,53],[163,56],[162,58],[164,60],[170,60],[177,62.5],[180,65],[180,69],[170,70],[160,69.6],[150,71],[140,72.5],[130,71],[128,73],[113,73.5],[110,76.5],[104,77.7],[98,76],[88,75.5],[80,73.5],[72.5,72.8],[68.5,72],[66,69],[60,68.5],[60,52],[48,47],[47,43],[41.5,41.5],[36,41.7],[31,41.1]],
  // Sri Lanka, Taiwan, Japan (Honshu-Kyushu, Hokkaido)
  [[79.8,6.2],[79.9,9.8],[81.9,7.4],[81.6,6.1]],
  [[120.1,23],[121,25.2],[122,25],[120.8,22]],
  [[130,31.2],[131.5,31.5],[132,33.8],[135,33.5],[137,34.5],[139.8,35],[140.8,36],[141,38.5],[142,39.6],[141.5,41.4],[140,40.5],[139.8,38.5],[137,37],[135.5,35.6],[132.5,35.4],[130.8,34]],
  [[140,41.5],[141.5,42.5],[143.3,42],[145.5,43.3],[142,45.5],[141.5,43.5]],
  // Philippines (Luzon, Mindanao)
  [[120,18.5],[122.3,18.5],[122,14],[124,13],[121,13.8],[120.5,15]],
  [[122,7],[126.5,7],[125.5,9.5],[123.8,8.5]],
  // Indonesia (Sumatra, Java, Borneo, Sulawesi), New Guinea
  [[95.3,5.6],[98.3,4],[103.5,-1],[106,-3],[105.8,-5.9],[104.5,-5.6],[101,-2.5],[98.5,1],[95.5,4]],
  [[105.2,-6.8],[106,-6],[110,-6.9],[114.5,-7.7],[114.4,-8.7],[110,-8.2],[106,-7.5]],
  [[109,1.5],[109.7,-1],[111,-3],[114.5,-3.8],[116.5,-2],[118,1],[117.8,4],[119,5.3],[117,7],[115.5,5],[113,3.2],[111,1.6]],
  [[119.5,-5.5],[120.5,-1],[123,1],[125,1.5],[121,0.3],[123,-1],[121.5,-1.8],[122.5,-4.8],[121,-3.5]],
  [[131,-1.3],[134,-0.8],[138,-1.6],[141,-2.6],[145.5,-4.5],[147.5,-6],[150,-10.5],[147,-10.1],[144,-7.8],[141,-9.1],[138,-8.3],[137.8,-5],[134.5,-4]],
  // Australia
  [[113.5,-22],[114,-26.5],[115,-30],[115,-34.2],[118,-35],[123.5,-33.9],[126,-32.3],[131,-31.5],[134,-32.5],[136,-35],[138,-34.8],[138.5,-35.6],[140,-38],[144,-38.5],[146.5,-39],[150,-37.5],[150.8,-34.5],[153,-31],[153.5,-28],[153,-25],[150.8,-22.5],[149,-20.5],[146,-18.5],[145.4,-15],[143.5,-14],[142.5,-10.7],[141.5,-13],[141.5,-17],[139.5,-17.5],[136,-15.5],[136.8,-12.2],[132.5,-11.5],[130,-12.8],[129.5,-15],[126.5,-14],[124,-16.3],[122.2,-18],[119,-20],[116.5,-20.7]],
  [[145,-40.8],[148.3,-40.9],[148,-43.2],[146,-43.6]], // Tasmania
  // New Zealand
  [[172.7,-34.5],[174.5,-36.5],[175.9,-37.5],[178.5,-37.7],[177,-39.3],[175,-41.5],[174.6,-39.8],[173.8,-39.2],[174.5,-37]],
  [[172.7,-40.5],[174.3,-41.4],[173,-43.5],[171,-45],[169,-46.6],[166.5,-46],[168,-44],[171.4,-42]],
  // Antarctica (band)
  [[-180,-90],[-180,-78],[-150,-76],[-120,-73.5],[-90,-72],[-65,-64],[-58,-63.5],[-60,-70],[-40,-78],[-20,-73],[0,-70],[30,-69.5],[60,-67],[90,-66.5],[120,-66.5],[150,-68.5],[165,-71],[170,-77],[180,-78],[180,-90]],
];
const LAND_PATH = LAND_POLYS.map(
  (poly) => 'M' + poly.map(([lon, lat]) => `${r1(px(lon))},${r1(py(lat))}`).join('L') + 'Z'
).join('');

function graticule() {
  const parts = [];
  for (let lon = -150; lon <= 150; lon += 30) parts.push(`M${r1(px(lon))},0V${MAP_H}`);
  for (let lat = -60; lat <= 60; lat += 30) parts.push(`M0,${r1(py(lat))}H${MAP_W}`);
  return `<path d="${parts.join('')}" fill="none" stroke="${LINES}" stroke-width="0.6"/>` +
    `<path d="M0,${r1(py(0))}H${MAP_W}" fill="none" stroke="${LINES}" stroke-width="1"/>` +
    `<rect x="0.5" y="0.5" width="${MAP_W - 1}" height="${MAP_H - 1}" fill="none" stroke="${LINES}" stroke-width="1" rx="4"/>`;
}

/**
 * World bubble map.
 * @param {Array<{key:string, value:number, label?:string, tip?:string, color?:string}>} items
 * @param {{fmt?:(v:number)=>string, colorBy?:(item)=>string, title?:string,
 *          dataAttr?:string|boolean, selected?:string, maxRadius?:number, labelTop?:number}} [opts]
 * @returns {string} HTML string (div > optional title + responsive SVG + optional note line)
 */
export function worldBubbleMap(items, opts = {}) {
  const fmt = safeFmt(opts.fmt);
  const maxR = num(opts.maxRadius) || 28;
  const topN = num(opts.labelTop) == null ? 8 : num(opts.labelTop);
  const attr = opts.dataAttr ? 'data-geo' : null;
  const sel = opts.selected != null ? findCountry(opts.selected) : null;

  const pts = [];
  const seen = new Set();
  let missing = 0;
  for (const it of Array.isArray(items) ? items : []) {
    if (!it) continue;
    const c = findCountry(it.key);
    if (!c) { missing++; continue; }
    const v = num(it.value);
    if (v == null || v <= 0) continue;
    if (seen.has(c.iso2)) continue; // first occurrence wins
    seen.add(c.iso2);
    pts.push({ it, c, v });
  }
  pts.sort((a, b) => b.v - a.v);
  const maxV = pts.length ? pts[0].v : 1;

  const circles = [];
  const labels = [];
  pts.forEach((p, i) => {
    const r = Math.max(2, maxR * Math.sqrt(p.v / maxV));
    const cx = r1(px(p.c.lon));
    const cy = r1(py(p.c.lat));
    let fill = p.it.color;
    if (!fill && typeof opts.colorBy === 'function') {
      try { fill = opts.colorBy(p.it); } catch (e) { fill = null; }
    }
    fill = fill || ORANGE;
    const name = p.it.label || p.c.name;
    const tip = p.it.tip || `${name}: ${fmt(p.v)}`;
    const isSel = sel && sel.iso2 === p.c.iso2;
    const dataAttr = attr ? ` ${attr}="${esc(p.it.key)}" style="cursor:pointer"` : '';
    circles.push(
      `<circle class="geo-bubble${isSel ? ' is-selected' : ''}" cx="${cx}" cy="${cy}" r="${r1(r)}" fill="${esc(fill)}" fill-opacity="0.8"` +
      ` stroke="${isSel ? INK : '#FFFFFF'}" stroke-width="${isSel ? 2 : 1}"${dataAttr}><title>${esc(tip)}</title></circle>`
    );
    if (i < topN) {
      const ly = Math.max(12, cy - r - 4);
      labels.push(
        `<text x="${cx}" y="${r1(ly)}" text-anchor="middle" font-size="11" font-weight="600" fill="${INK}"` +
        ` stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round" paint-order="stroke" pointer-events="none">${esc(name)}</text>`
      );
    }
  });

  const svg =
    `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" width="100%" preserveAspectRatio="xMidYMid meet" role="img"` +
    ` aria-label="${esc(opts.title || 'World map')}" style="display:block;font-family:inherit">` +
    graticule() +
    `<path d="${LAND_PATH}" fill="${LAND}" stroke="none"/>` +
    `<g class="geo-bubbles">${circles.join('')}</g>` +
    `<g class="geo-labels">${labels.join('')}</g>` +
    `</svg>`;
  const note = missing > 0 ? noteHtml(`${missing} geo${missing === 1 ? '' : 's'} without coordinates not shown`) : '';
  return `<div class="geo-map geo-world">${titleHtml(opts.title)}${svg}${note}</div>`;
}
