// Hand-drawn SVG charts: no chart library, so the bundle stays small and on-brand (DEPT Pulse look).
import { esc, fmt, isNum } from './format.js';

const num = (v) => (isNum(v) ? Number(v) : null);

function smooth(points) {
  const p = points.filter((d) => d[1] != null);
  if (p.length < 2) return '';
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) {
    const [x0, y0] = p[i - 1], [x1, y1] = p[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  return d;
}

function niceMax(v) {
  if (!(v > 0)) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

// Sparkline: current period (orange, filled) over previous period (grey dashed), aligned by day of period.
export function sparkline(cur, prev, { w = 220, h = 44, id = 's' } = {}) {
  const a = cur.map(num), b = (prev || []).map(num);
  const len = Math.max(a.length, b.length, 2);
  const xs = [...a, ...b].filter((v) => v != null);
  if (xs.length < 2) return '<div class="spark-empty">no trend yet</div>';
  let lo = Math.min(...xs), hi = Math.max(...xs);
  if (lo === hi) { lo -= 1; hi += 1; }
  const y = (v) => 4 + (h - 8) * (1 - (v - lo) / (hi - lo));
  const x = (i) => (i * w) / (len - 1);
  const pa = a.map((v, i) => [x(i), v == null ? null : y(v)]);
  const pb = b.map((v, i) => [x(i), v == null ? null : y(v)]);
  const line = smooth(pa);
  if (!line) return '<div class="spark-empty">no trend yet</div>';
  const last = [...pa].reverse().find((d) => d[1] != null);
  const first = pa.find((d) => d[1] != null);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--orange)" stop-opacity=".22"/><stop offset="1" stop-color="var(--orange)" stop-opacity="0"/></linearGradient></defs>
    <path d="${smooth(pb)}" fill="none" stroke="var(--grey)" stroke-width="1.5" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>
    <path d="${line} L${last[0].toFixed(1)},${h} L${first[0].toFixed(1)},${h} Z" fill="url(#g${id})"/>
    <path d="${line}" fill="none" stroke="var(--orange)" stroke-width="2" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

// Stacked spend columns per publisher, with one metric line on a second axis, and launch markers.
// weeks: [{ label, stacks: [{ key, value, color }], line: number|null, launches: n }]
export function stackedWithLine(weeks, { lineLabel, lineFmt, w = 760, h = 270 }) {
  const L = 58, R = 58, T = 18, Bm = 30;
  const iw = w - L - R, ih = h - T - Bm;
  const totals = weeks.map((wk) => wk.stacks.reduce((s, p) => s + (p.value || 0), 0));
  const hi = niceMax(Math.max(1, ...totals));
  const lines = weeks.map((wk) => num(wk.line)).filter((v) => v != null);
  const lhi = niceMax(lines.length ? Math.max(...lines) * 1.15 : 1);
  const slot = iw / Math.max(1, weeks.length);
  const bw = Math.min(46, slot * 0.62);
  const cx = (i) => L + slot * (i + 0.5);
  const y = (v) => T + ih * (1 - v / hi);
  const ly = (v) => T + ih * (1 - v / lhi);
  const every = Math.max(1, Math.ceil(weeks.length / 9));
  const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => `
    <line x1="${L}" x2="${w - R}" y1="${y(hi * t)}" y2="${y(hi * t)}" class="grid"/>
    <text x="${L - 8}" y="${y(hi * t) + 4}" class="axis" text-anchor="end">${fmt(hi * t, 'usdc')}</text>
    <text x="${w - R + 8}" y="${ly(lhi * t) + 4}" class="axis axis-line">${fmt(lhi * t, lineFmt)}</text>`).join('');
  const bars = weeks.map((wk, i) => {
    let acc = 0;
    const segs = wk.stacks.filter((p) => p.value > 0).map((p) => {
      const y0 = y(acc), y1 = y(acc + p.value);
      acc += p.value;
      return `<rect x="${cx(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" fill="${p.color}"><title>${esc(wk.label)} · ${esc(p.key)}: ${fmt(p.value, 'usdc')}</title></rect>`;
    }).join('');
    const launch = wk.launches > 0
      ? `<g class="launch"><circle cx="${cx(i)}" cy="${T - 6}" r="7"/><text x="${cx(i)}" y="${T - 2.5}" text-anchor="middle">${wk.launches}</text><title>${wk.launches} new creative${wk.launches > 1 ? 's' : ''} launched this week</title></g>`
      : '';
    return `<g class="hov">${segs}${launch}<rect x="${cx(i) - slot / 2}" y="${T}" width="${slot}" height="${ih}" fill="transparent"><title>${esc(wk.label)}\nSpend: ${fmt(totals[i], 'usdc')}\n${esc(lineLabel)}: ${fmt(wk.line, lineFmt)}</title></rect>
      ${i % every === 0 ? `<text x="${cx(i)}" y="${h - 9}" class="axis" text-anchor="middle">${esc(wk.label)}</text>` : ''}</g>`;
  }).join('');
  const lp = weeks.map((wk, i) => [cx(i), num(wk.line) == null ? null : ly(num(wk.line))]);
  const dots = lp.filter((p) => p[1] != null).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--card)" stroke="var(--orange)" stroke-width="2"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Spend by week with ${esc(lineLabel)}">
    ${grid}${bars}
    <path d="${smooth(lp)}" fill="none" stroke="var(--orange)" stroke-width="2.5"/>${dots}
  </svg>`;
}

// 100% stacked horizontal bars: rows [{ label, parts: [{ key, value, color }] }]
export function stack100(rows) {
  return `<div class="s100">${rows.map((r) => {
    const tot = r.parts.reduce((s, p) => s + (p.value || 0), 0) || 1;
    return `<div class="s100-row"><div class="s100-lab">${esc(r.label)}</div><div class="s100-bar">${r.parts.filter((p) => p.value > 0).map((p) => {
      const sh = p.value / tot;
      return `<span style="width:${(sh * 100).toFixed(2)}%;background:${p.color}" title="${esc(r.label)} · ${esc(p.key)}: ${(sh * 100).toFixed(1)}% (${fmt(p.value, 'usdc')})">${sh >= 0.12 ? `${Math.round(sh * 100)}%` : ''}</span>`;
    }).join('')}</div><div class="s100-tot">${fmt(tot, 'usdc')}</div></div>`;
  }).join('')}</div>`;
}

// Quadrant scatter. points: [{ x: spend share index, y: ctr index, r: spend, label, color, key }]
export function quadrant(points, { w = 760, h = 420 } = {}) {
  const L = 52, R = 16, T = 16, Bm = 40;
  const iw = w - L - R, ih = h - T - Bm;
  const lg = (v) => Math.log10(Math.max(v, 1));
  const xs = points.map((p) => p.x).filter((v) => v > 0), ys = points.map((p) => p.y).filter((v) => v > 0);
  const xlo = Math.min(lg(20), ...xs.map(lg)), xhi = Math.max(lg(500), ...xs.map(lg));
  const ylo = Math.min(lg(40), ...ys.map(lg)), yhi = Math.max(lg(250), ...ys.map(lg));
  const X = (v) => L + iw * ((lg(v) - xlo) / (xhi - xlo));
  const Y = (v) => T + ih * (1 - (lg(v) - ylo) / (yhi - ylo));
  const rmax = Math.max(1, ...points.map((p) => p.r || 0));
  const rad = (v) => 3 + 13 * Math.sqrt((v || 0) / rmax);
  const ticks = [25, 50, 100, 200, 400].filter((t) => lg(t) >= xlo && lg(t) <= xhi);
  const yt = [50, 80, 100, 120, 200].filter((t) => lg(t) >= ylo && lg(t) <= yhi);
  const qx = X(100), qy = Y(100);
  const lab = (x, y, t, a, cls) => `<text x="${x}" y="${y}" class="qlab ${cls}" text-anchor="${a}">${t}</text>`;
  return `<svg class="chart quad" viewBox="0 0 ${w} ${h}" role="img" aria-label="Budget quadrants">
    <rect x="${L}" y="${T}" width="${qx - L}" height="${qy - T}" class="q q-good"/>
    <rect x="${qx}" y="${qy}" width="${L + iw - qx}" height="${T + ih - qy}" class="q q-bad"/>
    ${ticks.map((t) => `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${T + ih}" class="grid"/><text x="${X(t)}" y="${h - 20}" class="axis" text-anchor="middle">${t}</text>`).join('')}
    ${yt.map((t) => `<line x1="${L}" x2="${L + iw}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${L - 8}" y="${Y(t) + 4}" class="axis" text-anchor="end">${t}</text>`).join('')}
    <line x1="${qx}" x2="${qx}" y1="${T}" y2="${T + ih}" class="qline"/><line x1="${L}" x2="${L + iw}" y1="${qy}" y2="${qy}" class="qline"/>
    ${lab(L + 10, T + 18, 'Under-funded winners → scale', 'start', 'good')}
    ${lab(L + iw - 10, T + 18, 'Workhorses → protect', 'end', '')}
    ${lab(L + 10, T + ih - 10, 'Low-cost tests → let finish', 'start', 'mute')}
    ${lab(L + iw - 10, T + ih - 10, 'Budget leaks → refresh or cut', 'end', 'bad')}
    <text x="${L + iw / 2}" y="${h - 3}" class="axis-title" text-anchor="middle">Spend share index · 100 = fair share of its peer group (log)</text>
    <text x="14" y="${T + ih / 2}" class="axis-title" text-anchor="middle" transform="rotate(-90 14 ${T + ih / 2})">CTR index (log)</text>
    ${points.filter((p) => p.x > 0 && p.y > 0).sort((a, b) => (b.r || 0) - (a.r || 0)).map((p) => `<circle class="dot" data-key="${esc(p.key)}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${rad(p.r).toFixed(1)}" fill="${p.color}"><title>${esc(p.label)}\nCTR index ${Math.round(p.y)} · spend share index ${Math.round(p.x)}\nSpend ${fmt(p.r, 'usdc')}</title></circle>`).join('')}
  </svg>`;
}

// Fatigue curve: daily CTR (grey dots), 7-day rolling CTR (orange), fatigue line, peer CTR (dashed), daily spend (columns).
export function fatigueCurve(days, { peer, launch, w = 760, h = 280 }) {
  const L = 54, R = 54, T = 14, Bm = 30;
  const iw = w - L - R, ih = h - T - Bm;
  const n = days.length;
  const ctrs = days.map((d) => d.ctr).filter((v) => v != null);
  const hi = niceMax(Math.max(...ctrs, peer || 0, launch || 0, 0.0001) * 1.1);
  const shi = niceMax(Math.max(1, ...days.map((d) => d.spend || 0)));
  const x = (i) => L + (n <= 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v) => T + ih * (1 - v / hi);
  const sy = (v) => T + ih * (1 - v / shi);
  const bw = Math.max(1, (iw / Math.max(1, n)) * 0.7);
  const every = Math.max(1, Math.ceil(n / 10));
  const roll = days.map((d) => d.roll);
  const fl = launch != null ? launch * 0.7 : null;
  const fatigueAt = fl != null ? days.findIndex((d, i) => i >= 7 && d.roll != null && d.roll < fl) : -1;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Fatigue curve">
    ${[0, 0.5, 1].map((t) => `<line x1="${L}" x2="${w - R}" y1="${y(hi * t)}" y2="${y(hi * t)}" class="grid"/><text x="${L - 8}" y="${y(hi * t) + 4}" class="axis" text-anchor="end">${fmt(hi * t, 'pct2')}</text><text x="${w - R + 8}" y="${sy(shi * t) + 4}" class="axis">${fmt(shi * t, 'usdc')}</text>`).join('')}
    ${days.map((d, i) => `<rect x="${x(i) - bw / 2}" y="${sy(d.spend || 0)}" width="${bw}" height="${Math.max(0, T + ih - sy(d.spend || 0))}" class="spendcol"/>`).join('')}
    ${days.map((d, i) => (i % every === 0 ? `<text x="${x(i)}" y="${h - 10}" class="axis" text-anchor="middle">d${d.day}</text>` : '')).join('')}
    ${peer != null ? `<line x1="${L}" x2="${w - R}" y1="${y(peer)}" y2="${y(peer)}" class="peerline"/><text x="${w - R - 4}" y="${y(peer) - 5}" class="axis" text-anchor="end">peer avg ${fmt(peer, 'pct2')}</text>` : ''}
    ${fl != null ? `<line x1="${L}" x2="${w - R}" y1="${y(fl)}" y2="${y(fl)}" class="fatline"/><text x="${L + 6}" y="${y(fl) - 5}" class="axis bad">fatigue line · 70% of first-7-day CTR</text>` : ''}
    ${days.map((d, i) => (d.ctr == null ? '' : `<circle cx="${x(i)}" cy="${y(d.ctr)}" r="2" class="daydot"><title>Day ${d.day} · ${esc(d.date)}\nCTR ${fmt(d.ctr, 'pct2')} · spend ${fmt(d.spend, 'usdc')}</title></circle>`)).join('')}
    <path d="${smooth(roll.map((v, i) => [x(i), v == null ? null : y(v)]))}" fill="none" stroke="var(--orange)" stroke-width="2.6"/>
    ${fatigueAt >= 0 ? `<g><line x1="${x(fatigueAt)}" x2="${x(fatigueAt)}" y1="${T}" y2="${T + ih}" class="fatmark"/><circle cx="${x(fatigueAt)}" cy="${y(roll[fatigueAt])}" r="5" fill="var(--bad)"/><text x="${x(fatigueAt) + 6}" y="${T + 12}" class="axis bad">fell below on day ${days[fatigueAt].day}</text></g>` : ''}
  </svg>`;
}

// Peer index gauge: horizontal track 50..150 with marker at value.
export function indexGauge(v) {
  if (!isNum(v)) return '<div class="gauge na"><span class="gtrack"></span></div>';
  const x = Math.max(0, Math.min(1, (Number(v) - 40) / 120));
  return `<div class="gauge"><span class="gtrack"></span><span class="gmid"></span><span class="gdot" style="left:${(x * 100).toFixed(1)}%"></span></div>`;
}
