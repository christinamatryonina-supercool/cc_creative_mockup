// Hand-made SVG charts for Creative Compass (no chart library: the bundle runs inside a Looker tile).
import { esc, isNum } from '../../creative-pulse/src/format.js';

const INK = '#111111', MUT = '#8A857F', GRID = '#ECEAE6', ORANGE = '#FF5A1F';
const nice = (v) => { if (!(v > 0)) return 1; const e = 10 ** Math.floor(Math.log10(v)); const f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };

// Columns (left axis) + line (right axis) over a category axis, with optional reference lines on the line axis.
// points: [{ label, bar, line, tip }]
export function trendCombo(points, { bar = {}, line = {}, refs = [], w = 1180, h = 300, lineMax } = {}) {
  if (!points.length) return '';
  const P = { l: 52, r: 52, t: 16, b: 30 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const bMax = nice(Math.max(...points.map((p) => p.bar || 0)) * 1.1);
  const lVals = points.map((p) => p.line).filter(isNum);
  const lTop = lineMax ?? nice(Math.max(...lVals, ...refs.map((r) => r.v), 0) * 1.15);
  const step = iw / points.length;
  const x = (i) => P.l + step * (i + 0.5);
  const yb = (v) => P.t + ih - (ih * (v || 0)) / bMax;
  const yl = (v) => P.t + ih - (ih * v) / lTop;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const path = points.map((p, i) => (isNum(p.line) ? `${i && isNum(points[i - 1].line) ? 'L' : 'M'}${x(i).toFixed(1)},${yl(p.line).toFixed(1)}` : '')).join('');
  return `<svg class="viz" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" role="img">
    ${ticks.map((t) => `<line x1="${P.l}" x2="${w - P.r}" y1="${P.t + ih * (1 - t)}" y2="${P.t + ih * (1 - t)}" stroke="${GRID}"/>
      <text x="${P.l - 8}" y="${P.t + ih * (1 - t) + 4}" text-anchor="end" class="ax">${esc((bar.fmt || String)(bMax * t))}</text>
      <text x="${w - P.r + 8}" y="${P.t + ih * (1 - t) + 4}" class="ax">${esc((line.fmt || String)(lTop * t))}</text>`).join('')}
    ${refs.map((r) => `<line x1="${P.l}" x2="${w - P.r}" y1="${yl(r.v)}" y2="${yl(r.v)}" stroke="${r.color}" stroke-dasharray="4 4" stroke-width="1.2"/>
      <text x="${w - P.r - 4}" y="${yl(r.v) - 5}" text-anchor="end" class="ax" fill="${r.color}" style="fill:${r.color}">${esc(r.label)}</text>`).join('')}
    ${points.map((p, i) => `<g><title>${esc(p.tip || '')}</title><rect x="${(x(i) - step * 0.32).toFixed(1)}" y="${yb(p.bar).toFixed(1)}" width="${(step * 0.64).toFixed(1)}" height="${(P.t + ih - yb(p.bar)).toFixed(1)}" rx="3" fill="${bar.color || '#DAD6D0'}"/>
      <text x="${x(i)}" y="${h - 10}" text-anchor="middle" class="ax">${esc(p.label)}</text></g>`).join('')}
    <path d="${path}" fill="none" stroke="${line.color || ORANGE}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${points.map((p, i) => (isNum(p.line) ? `<g><title>${esc(p.tip || '')}</title><circle cx="${x(i)}" cy="${yl(p.line)}" r="${i === points.length - 1 ? 6 : 4}" fill="${i === points.length - 1 ? (line.color || ORANGE) : '#fff'}" stroke="${line.color || ORANGE}" stroke-width="2"/></g>
      ${i === points.length - 1 ? `<text x="${x(i)}" y="${yl(p.line) - 12}" text-anchor="middle" class="lbl" fill="${line.color || ORANGE}" style="fill:${line.color || ORANGE}">${esc((line.fmt || String)(p.line))}</text>` : ''}` : '')).join('')}
  </svg>
  <div class="vlegend"><span><i style="background:${bar.color || '#DAD6D0'}"></i>${esc(bar.label || '')}</span><span><i class="ln" style="background:${line.color || ORANGE}"></i>${esc(line.label || '')}</span></div>`;
}

// Priority map: x = spend (log), y = CFI, threshold bands at 40 / 70. pts: [{ x, y, label, color, key, partial }]
export function priorityMap(pts, { w = 1180, h = 420, xFmt = String, medium = 40, high = 70, labelTop = 5 } = {}) {
  const P = { l: 46, r: 18, t: 14, b: 38 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const xs = pts.map((p) => Math.max(1, p.x));
  const xMax = Math.max(...xs, 1);
  const lo = Math.log10(Math.max(1, Math.min(...xs, 100)) * 0.8), hi = Math.log10(Math.max(...xs, 1000) * 1.25);
  const X = (v) => P.l + (iw * (Math.log10(Math.max(1, v)) - lo)) / (hi - lo || 1);
  const Y = (v) => P.t + ih - (ih * v) / 100;
  const decades = [];
  for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) decades.push(10 ** e);
  const ranked = [...pts].sort((a, c) => (c.y * Math.sqrt(c.x)) - (a.y * Math.sqrt(a.x)));
  const labelled = new Set(ranked.slice(0, labelTop).map((p) => p.key));
  return `<svg class="viz" viewBox="0 0 ${w} ${h}" role="img">
    <rect x="${P.l}" y="${Y(100)}" width="${iw}" height="${Y(high) - Y(100)}" fill="#FBE6E1" opacity=".55"/>
    <rect x="${P.l}" y="${Y(high)}" width="${iw}" height="${Y(medium) - Y(high)}" fill="#FCF0D9" opacity=".55"/>
    <rect x="${P.l}" y="${Y(medium)}" width="${iw}" height="${Y(0) - Y(medium)}" fill="#E3F3EB" opacity=".45"/>
    <text x="${P.l + 8}" y="${Y(100) + 15}" class="band" style="fill:#B23A22">HIGH · refresh next sprint</text>
    <text x="${P.l + 8}" y="${Y(high) + 15}" class="band" style="fill:#9A6400">MEDIUM · next brief</text>
    <text x="${P.l + 8}" y="${Y(medium) + 15}" class="band" style="fill:#1C6E4A">LOW · fine</text>
    ${[0, 20, 40, 60, 80, 100].map((t) => `<text x="${P.l - 8}" y="${Y(t) + 4}" text-anchor="end" class="ax">${t}</text>`).join('')}
    ${decades.map((d) => `<line x1="${X(d)}" x2="${X(d)}" y1="${P.t}" y2="${P.t + ih}" stroke="${GRID}"/><text x="${X(d)}" y="${h - 20}" text-anchor="middle" class="ax">${esc(xFmt(d))}</text>`).join('')}
    <text x="${P.l + iw / 2}" y="${h - 4}" text-anchor="middle" class="ax">Spend, last 7 days (log scale) →</text>
    <text x="12" y="${P.t + ih / 2}" text-anchor="middle" class="ax" transform="rotate(-90 12 ${P.t + ih / 2})">CFI →</text>
    ${[...pts].sort((a, c) => c.x - a.x).map((p) => `<g class="pt" data-key="${esc(p.key || '')}"><title>${esc(p.label)} · CFI ${Math.round(p.y)}${p.partial ? '*' : ''} · ${esc(xFmt(p.x))}</title>
      <circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${(3.5 + 9 * Math.sqrt(p.x / xMax)).toFixed(1)}" fill="${p.color}" fill-opacity=".75" stroke="#fff" stroke-width="1.2"/></g>`).join('')}
    ${ranked.filter((p) => labelled.has(p.key)).map((p, i) => `<line x1="${X(p.x).toFixed(1)}" y1="${Y(p.y).toFixed(1)}" x2="${(X(p.x) - 14).toFixed(1)}" y2="${(Y(p.y) + 14 + i * 13).toFixed(1)}" stroke="#111" stroke-width=".8"/><text x="${(X(p.x) - 18).toFixed(1)}" y="${(Y(p.y) + 18 + i * 13).toFixed(1)}" text-anchor="end" class="lbl halo">${esc(String(p.label).slice(0, 28))}${String(p.label).length > 28 ? '…' : ''}</text>`).join('')}
  </svg>`;
}

// Wear-out curve for one creative: daily CTR over the 35-day window, baseline average dashed,
// the last 7 days shaded. days: [{ d: 'YYYY-MM-DD', ctr }] sorted; l7From = first date of the L7D window.
export function wearCurve(days, { l7From, w = 340, h = 120 } = {}) {
  const pts = days.filter((x) => isNum(x.ctr));
  if (pts.length < 5) return '<div class="empty small">Not enough daily data.</div>';
  const P = { l: 6, r: 6, t: 10, b: 16 };
  const iw = w - P.l - P.r, ih = h - P.t - P.b;
  const max = Math.max(...pts.map((x) => x.ctr)) * 1.15 || 1;
  const X = (i) => P.l + (iw * i) / (days.length - 1 || 1);
  const Y = (v) => P.t + ih - (ih * v) / max;
  const idx = (d) => days.findIndex((x) => x.d >= d);
  const i7 = l7From ? idx(l7From) : days.length - 7;
  const base = days.slice(0, Math.max(1, i7)).filter((x) => isNum(x.ctr));
  const recent = days.slice(i7).filter((x) => isNum(x.ctr));
  const avg = (a) => a.reduce((t, x) => t + x.ctr, 0) / (a.length || 1);
  const bAvg = avg(base), rAvg = avg(recent);
  const path = days.map((x, i) => (isNum(x.ctr) ? `${i && isNum(days[i - 1].ctr) ? 'L' : 'M'}${X(i).toFixed(1)},${Y(x.ctr).toFixed(1)}` : '')).join('');
  return `<svg class="viz wear" viewBox="0 0 ${w} ${h}" role="img">
    ${i7 >= 0 ? `<rect x="${X(i7)}" y="${P.t}" width="${X(days.length - 1) - X(i7)}" height="${ih}" fill="#FFE3D8" opacity=".7"/><text x="${X(i7) + 4}" y="${P.t + 10}" class="ax">last 7 days</text>` : ''}
    <line x1="${P.l}" x2="${X(Math.max(0, i7))}" y1="${Y(bAvg)}" y2="${Y(bAvg)}" stroke="${INK}" stroke-dasharray="4 3" stroke-width="1.2"/>
    ${recent.length ? `<line x1="${X(i7)}" x2="${X(days.length - 1)}" y1="${Y(rAvg)}" y2="${Y(rAvg)}" stroke="${ORANGE}" stroke-dasharray="4 3" stroke-width="1.4"/>` : ''}
    <path d="${path}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
    <text x="${P.l}" y="${h - 3}" class="ax">${esc(days[0].d.slice(5))}</text><text x="${w - P.r}" y="${h - 3}" text-anchor="end" class="ax">${esc(days[days.length - 1].d.slice(5))}</text>
  </svg>`;
}

// 100% stacked bar with labels. parts: [{ k, v, color }]
export function stackBar(parts, { fmtV = String } = {}) {
  const tot = parts.reduce((t, p) => t + (p.v || 0), 0) || 1;
  return `<div class="sbar">${parts.filter((p) => p.v > 0).map((p) => `<span style="flex:${p.v};background:${p.color}" title="${esc(p.k)}: ${esc(fmtV(p.v))} (${Math.round((100 * p.v) / tot)}%)">${(100 * p.v) / tot >= 9 ? `${Math.round((100 * p.v) / tot)}%` : ''}</span>`).join('')}</div>
    <div class="vlegend">${parts.filter((p) => p.v > 0).map((p) => `<span><i style="background:${p.color}"></i>${esc(p.k)} · ${esc(fmtV(p.v))}</span>`).join('')}</div>`;
}
