/* Reporting Suite · Creative: Looker Data App. Built by apps/reporting-suite-creative/build.mjs; do not edit. */

// src/data-app.js
import { DataApp, html } from "https://www.gstatic.com/looker-data-apps/versions/1.2.0/data-app.js";

// ../creative-pulse/src/styles.css
var styles_default = `/* DEPT Creative Pulse \u2014 DEPT Pulse family: black hero band, warm-grey canvas, one orange accent.
   Orange = this period / emphasis. Platform colours are calm so orange always reads first. */
.cp {
  --orange: #FF5A1F; --orange-ink: #D9440F; --orange-wash: #FFE9DF;
  --ink: #111; --ink2: #3A3836; --mut: #77726C; --line: #DEDBD6; --line2: #CFCAC4;
  --bg: #ECEBE8; --card: #FBFBFA; --hero: #111; --hero2: #1B1A19; --grey: #B9B4AE;
  --good: #1C8C5E; --good-wash: #DDF2E7; --bad: #D2452A; --bad-wash: #FBE3DC; --warn: #A86B12; --warn-wash: #FCEFD9;
  --shadow: 0 1px 2px rgba(17, 17, 17, .05), 0 10px 26px -16px rgba(17, 17, 17, .22);
  --radius: 14px;
  --font: 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  overflow-x: hidden; font-family: var(--font); color: var(--ink); background: var(--bg); min-height: 100vh;
  font-size: 14px; -webkit-font-smoothing: antialiased; position: relative;
}
.cp.dark {
  --ink: #F2F0ED; --ink2: #CFCAC4; --mut: #9A948D; --line: #2C2A28; --line2: #3A3734;
  --bg: #0E0D0C; --card: #171615; --hero: #000; --hero2: #121110; --grey: #5E5A56;
  --orange-wash: rgba(255, 90, 31, .16); --good: #3DBB7E; --good-wash: rgba(61, 187, 126, .14);
  --bad: #FF6B4D; --bad-wash: rgba(255, 107, 77, .14); --warn: #E7A33E; --warn-wash: rgba(231, 163, 62, .14);
  --shadow: 0 1px 2px rgba(0, 0, 0, .5), 0 12px 30px -16px rgba(0, 0, 0, .8);
}
.cp * { box-sizing: border-box; }
.cp button { font: inherit; color: inherit; cursor: pointer; }
.cp h1, .cp h2, .cp h3 { margin: 0; letter-spacing: -.02em; }
.cp a { color: var(--orange-ink); cursor: pointer; text-decoration: none; border-bottom: 1px solid currentColor; }
.muted { color: var(--mut); } .small { font-size: 12px; margin-top: 10px; }

/* ---------- hero */
.hero { background: radial-gradient(900px 260px at 88% -60%, rgba(255, 90, 31, .42), transparent 62%), linear-gradient(180deg, var(--hero), var(--hero2)); color: #fff; padding: 18px 28px 0; position: relative; overflow: hidden; }
.brand { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
.mark { width: 40px; height: 40px; color: var(--orange); flex: none; display: grid; place-items: center; filter: drop-shadow(0 4px 14px rgba(255, 90, 31, .5)); }
.mark svg { width: 40px; height: 40px; }
.brand h1 { font-size: 22px; font-weight: 800; }
.brand .sub { color: #BDB8B2; font-size: 12.5px; margin-top: 2px; }
.hero-right { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.fresh { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; color: #DAD6D1; background: rgba(255, 255, 255, .08); border: 1px solid rgba(255, 255, 255, .14); padding: 6px 12px; border-radius: 999px; }
.fresh i { width: 8px; height: 8px; border-radius: 50%; background: #3DBB7E; box-shadow: 0 0 0 4px rgba(61, 187, 126, .2); }
.fresh.stale i { background: var(--orange); box-shadow: 0 0 0 4px rgba(255, 90, 31, .25); }
.fresh b { color: #fff; }
.icon-btn { background: rgba(255, 255, 255, .08); border: 1px solid rgba(255, 255, 255, .14); color: #fff !important; border-radius: 10px; height: 32px; min-width: 32px; padding: 0 10px; font-size: 12px; }
.icon-btn:hover { background: rgba(255, 255, 255, .16); }
.tabs { display: flex; gap: 2px; margin-top: 16px; position: relative; z-index: 1; overflow-x: auto; }
.tab { background: none; border: 0; color: #BDB8B2 !important; padding: 10px 16px 12px; font-weight: 600; font-size: 13.5px; border-radius: 10px 10px 0 0; position: relative; white-space: nowrap; }
.tab:hover { color: #fff !important; background: rgba(255, 255, 255, .05); }
.tab.on { color: var(--ink) !important; background: var(--bg); }
.tab.on::before { content: ''; position: absolute; left: 14px; right: 14px; top: 0; height: 3px; border-radius: 0 0 3px 3px; background: var(--orange); }

/* ---------- control bar */
.bar { position: sticky; top: 0; z-index: 20; background: color-mix(in srgb, var(--bg) 90%, transparent); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); padding: 10px 28px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; }
.grp { display: flex; align-items: center; gap: 8px; }
.grp > label { font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--mut); font-weight: 700; }
.seg { display: inline-flex; background: var(--card); border: 1px solid var(--line); border-radius: 999px; padding: 3px; box-shadow: var(--shadow); flex-wrap: wrap; }
.seg button { border: 0; background: none; border-radius: 999px; padding: 5px 12px; font-size: 12.5px; font-weight: 600; color: var(--ink2); white-space: nowrap; }
.seg button:hover { color: var(--ink); }
.seg button.on { background: var(--ink); color: var(--card); }
.seg.sm button { padding: 4px 10px; font-size: 12px; }
.seg .cnt { opacity: .6; font-weight: 500; margin-left: 2px; }
.select { appearance: none; max-width: 210px; border: 1px solid var(--line); background: var(--card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2377726C' fill='none' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 12px center; border-radius: 999px; padding: 7px 30px 7px 14px; font: inherit; font-size: 12.5px; font-weight: 600; color: var(--ink); box-shadow: var(--shadow); text-overflow: ellipsis; }
.compare { font-size: 12px; color: var(--mut); margin-left: auto; }
.compare b { color: var(--ink); }

/* ---------- layout */
.page { padding: 20px 28px 56px; max-width: 1600px; margin: 0 auto; }
.row { display: grid; gap: 16px; margin-bottom: 16px; }
.c2 { grid-template-columns: 1fr 1fr; } .c4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .c6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.c-wide { grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); }
.c-detail { grid-template-columns: minmax(0, .9fr) minmax(0, 1.4fr); }
@media (max-width: 1200px) { .c4 { grid-template-columns: repeat(2, 1fr); } .c6 { grid-template-columns: repeat(3, 1fr); } .c-wide, .c-detail { grid-template-columns: 1fr; } }
@media (max-width: 720px) { .c4, .c2, .c6 { grid-template-columns: 1fr; } .page, .bar, .hero { padding-left: 14px; padding-right: 14px; } .compare { margin-left: 0; } }

.card { background: var(--card); border: 1px solid var(--line); border-radius: var(--radius); box-shadow: var(--shadow); padding: 16px 18px; position: relative; min-width: 0; }
.card.flush { padding: 0; overflow: hidden; }
.card h3 { font-size: 15px; font-weight: 700; }
.hint { font-size: 12px; color: var(--mut); margin-top: 2px; }
.card-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; flex-wrap: wrap; }
.card-head .end { margin-left: auto; display: flex; gap: 8px; align-items: center; }
.card-foot { border-top: 1px solid var(--line); padding: 10px 16px; text-align: right; }
.card.err pre { white-space: pre-wrap; color: var(--bad); font-size: 12px; }
.card.sk { height: 132px; background: linear-gradient(90deg, var(--card), var(--bg), var(--card)); background-size: 200% 100%; animation: sk 1.2s infinite linear; }
.card.sk.tall { height: 300px; }
@keyframes sk { to { background-position: -200% 0; } }
.empty { padding: 34px 16px; text-align: center; color: var(--mut); font-size: 13px; }
.link { background: none; border: 0; color: var(--orange-ink) !important; font-weight: 700; padding: 0; }

.sec { display: flex; align-items: baseline; gap: 12px; margin: 26px 0 12px; flex-wrap: wrap; }
.sec:first-child { margin-top: 4px; }
.sec .num { width: 26px; height: 26px; border-radius: 7px; background: var(--orange); color: #fff; font-weight: 800; display: inline-grid; place-items: center; font-size: 12.5px; align-self: center; }
.sec h2 { font-size: 19px; font-weight: 800; }
.sec .sub { color: var(--mut); font-size: 12.5px; }

/* ---------- KPI cards */
.kpi { padding: 14px 16px 10px; overflow: hidden; }
.kpi-top { display: flex; align-items: baseline; gap: 8px; }
.kpi-label { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--mut); font-weight: 700; }
.kpi-sub { font-size: 11px; color: var(--mut); }
.kpi-val { font-size: 28px; font-weight: 800; letter-spacing: -.03em; margin: 4px 0 6px; font-variant-numeric: tabular-nums; }
.hero-kpi { border-top: 3px solid var(--orange); }
.hero-kpi .kpi-val { color: var(--orange-ink); }
.kpi-cmp { display: flex; align-items: center; gap: 8px; font-size: 12px; flex-wrap: wrap; }
.was { color: var(--mut); }
.chip { font-weight: 700; border-radius: 999px; padding: 2px 8px; font-size: 11.5px; background: var(--bg); color: var(--ink2); }
.chip.good { background: var(--good-wash); color: var(--good); } .chip.bad { background: var(--bad-wash); color: var(--bad); }
.spark { width: 100%; height: 44px; display: block; margin-top: 8px; }
.spark-empty { height: 44px; margin-top: 8px; font-size: 11px; color: var(--mut); display: grid; place-items: center; }
.kpi.mini .kpi-val { font-size: 22px; }
.kpi.dq { border-left: 4px solid var(--line2); }
.kpi.dq.good { border-left-color: var(--good); } .kpi.dq.warn { border-left-color: var(--warn); } .kpi.dq.bad { border-left-color: var(--bad); }

/* ---------- charts */
.chart { width: 100%; height: auto; display: block; overflow: visible; }
.chart .grid { stroke: var(--line); stroke-width: 1; }
.chart .axis { fill: var(--mut); font-size: 11px; font-family: var(--font); }
.chart .axis.bad { fill: var(--bad); font-weight: 600; }
.chart .axis-line { fill: var(--orange-ink); }
.chart .axis-title { fill: var(--mut); font-size: 11.5px; font-weight: 600; }
.chart .hov:hover rect[fill] { filter: brightness(1.08); }
.chart .launch circle { fill: var(--orange); }
.chart .launch text { fill: #fff; font-size: 9.5px; font-weight: 800; font-family: var(--font); }
.chart .spendcol { fill: var(--line); }
.chart .daydot { fill: var(--grey); }
.chart .peerline { stroke: var(--ink2); stroke-dasharray: 6 5; stroke-width: 1.5; }
.chart .fatline { stroke: var(--bad); stroke-dasharray: 3 4; stroke-width: 1.5; }
.chart .fatmark { stroke: var(--bad); stroke-width: 1; opacity: .5; }
.quad .q-good { fill: var(--good-wash); opacity: .55; } .quad .q-bad { fill: var(--bad-wash); opacity: .55; }
.quad .qline { stroke: var(--ink); stroke-width: 1.2; stroke-dasharray: 4 4; opacity: .55; }
.quad .qlab { font-size: 11.5px; font-weight: 700; fill: var(--ink2); font-family: var(--font); }
.quad .qlab.good { fill: var(--good); } .quad .qlab.bad { fill: var(--bad); } .quad .qlab.mute { fill: var(--mut); }
.quad .dot { opacity: .72; stroke: var(--card); stroke-width: 1; cursor: pointer; }
.quad .dot:hover { opacity: 1; stroke: var(--orange); stroke-width: 2.5; }
.legend { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 10px; font-size: 12px; color: var(--ink2); }
.legend span { display: inline-flex; align-items: center; gap: 6px; }
.legend i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
.legend i.ln { height: 3px; width: 16px; background: var(--orange); border-radius: 2px; }
.legend i.lc { width: 10px; height: 10px; border-radius: 50%; background: var(--orange); }

.s100 { display: grid; gap: 8px; }
.s100-row { display: grid; grid-template-columns: 130px minmax(0, 1fr) 70px; gap: 12px; align-items: center; }
.s100-lab { font-weight: 600; font-size: 13px; }
.s100-tot { text-align: right; color: var(--mut); font-size: 12px; font-variant-numeric: tabular-nums; }
.s100-bar { display: flex; height: 26px; border-radius: 7px; overflow: hidden; background: var(--bg); }
.s100-bar span { display: grid; place-items: center; color: #fff; font-size: 11px; font-weight: 700; min-width: 2px; text-shadow: 0 1px 2px rgba(0, 0, 0, .25); }

/* ---------- signals */
.sigs { display: grid; gap: 6px; }
.sig { display: grid; grid-template-columns: 92px 52px minmax(0, 1fr) 118px; gap: 10px; align-items: center; background: none; border: 1px solid transparent; border-radius: 10px; padding: 6px 8px; text-align: left; }
.sig:hover { border-color: var(--line); background: var(--bg); }
.sig b { font-size: 17px; font-variant-numeric: tabular-nums; }
.sig-bar { height: 8px; background: var(--bg); border-radius: 99px; overflow: hidden; }
.sig-bar span { display: block; height: 100%; background: var(--ink2); border-radius: 99px; }
.sig.good .sig-bar span { background: var(--good); } .sig.bad .sig-bar span { background: var(--bad); } .sig.warn .sig-bar span { background: var(--warn); } .sig.mute .sig-bar span { background: var(--grey); }
.sig-sp { font-size: 12px; color: var(--mut); text-align: right; font-variant-numeric: tabular-nums; }
.callout { margin-top: 14px; padding: 12px 14px; border-radius: 10px; background: var(--orange-wash); font-size: 13px; line-height: 1.55; }
.pill { display: inline-block; font-weight: 700; border-radius: 999px; padding: 2px 10px; font-size: 11.5px; background: var(--bg); color: var(--ink2); white-space: nowrap; }
.pill.good { background: var(--good-wash); color: var(--good); } .pill.bad { background: var(--bad-wash); color: var(--bad); }
.pill.warn { background: var(--warn-wash); color: var(--warn); } .pill.mute { color: var(--mut); }
.pill.big { font-size: 13px; padding: 4px 14px; }

/* ---------- tables */
.tbl-wrap { overflow-x: auto; }
.tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
.tbl th { text-align: left; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--mut); font-weight: 700; padding: 10px 12px; border-bottom: 1px solid var(--line); background: var(--card); position: sticky; top: 0; white-space: nowrap; }
.tbl th.sortable { cursor: pointer; } .tbl th.sortable:hover, .tbl th.on { color: var(--ink); }
.tbl td { padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: middle; }
.tbl tbody tr[data-act] { cursor: pointer; }
.tbl tbody tr:hover { background: color-mix(in srgb, var(--orange-wash) 55%, transparent); }
.tbl tr.sel td { background: var(--orange-wash); }
.tbl .n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.tbl .cr b { display: block; max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tbl .cr span { font-size: 11.5px; color: var(--mut); display: inline-flex; align-items: center; gap: 5px; max-width: 340px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tbl .cr i, .dotc { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex: none; margin-right: 6px; }
.tbl .cr i { margin-right: 0; }
.idx { font-weight: 700; font-variant-numeric: tabular-nums; }
.idx.good { color: var(--good); } .idx.bad { color: var(--bad); } .idx.na { color: var(--grey); }
.cellbar { display: inline-block; width: 54px; height: 6px; background: var(--bg); border-radius: 99px; margin-right: 8px; vertical-align: middle; overflow: hidden; }
.cellbar span { display: block; height: 100%; background: var(--orange); border-radius: 99px; }
.toolbar { display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--line); }
.search { border: 1px solid var(--line); background: var(--bg); color: var(--ink); border-radius: 999px; padding: 7px 14px; font: inherit; font-size: 12.5px; min-width: 240px; }
.chk { font-size: 12.5px; color: var(--ink2); display: inline-flex; gap: 6px; align-items: center; }

/* ---------- creative detail */
.back { display: flex; gap: 14px; align-items: baseline; margin: 2px 0 14px; font-size: 12.5px; }
.ad-kicker { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--mut); font-weight: 700; display: flex; align-items: center; gap: 6px; }
.ad-kicker i { width: 8px; height: 8px; border-radius: 50%; }
.ad-mock { margin-top: 10px; border: 1px solid var(--line); border-radius: 12px; padding: 16px 18px; background: var(--bg); position: relative; }
.ad-mock.video { padding-top: 120px; background: linear-gradient(160deg, #2A2826, #111) top / 100% 108px no-repeat, var(--bg); }
.ad-mock .play { position: absolute; top: 34px; left: 50%; transform: translateX(-50%); width: 44px; height: 44px; border-radius: 50%; background: var(--orange); color: #fff; display: grid; place-items: center; font-size: 16px; }
.ad-h { font-size: 17px; font-weight: 700; color: #1a0dab; }
.cp.dark .ad-h { color: #8AB4F8; }
.ad-u { font-size: 12px; color: var(--good); margin-top: 3px; word-break: break-all; }
.ad-b { font-size: 13px; color: var(--ink2); margin-top: 6px; line-height: 1.5; }
.ad-cta { display: inline-block; margin-top: 10px; background: var(--ink); color: var(--card); border-radius: 999px; padding: 5px 12px; font-size: 12px; font-weight: 600; }
.attrs { display: grid; grid-template-columns: 110px minmax(0, 1fr); gap: 6px 14px; margin: 6px 0 0; font-size: 13px; }
.attrs dt { color: var(--mut); font-size: 12px; } .attrs dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
.sig-why { margin-top: 12px; font-size: 12.5px; color: var(--ink2); background: var(--bg); padding: 8px 12px; border-radius: 10px; }
.gauge-row { display: grid; grid-template-columns: 120px minmax(0, 1fr) 46px; gap: 12px; align-items: center; padding: 9px 0; border-bottom: 1px solid var(--line); font-size: 13px; }
.gauge-row b { text-align: right; font-size: 16px; }
.gauge { position: relative; height: 10px; }
.gtrack { position: absolute; inset: 3px 0; border-radius: 99px; background: linear-gradient(90deg, var(--bad-wash), var(--bg) 45%, var(--bg) 55%, var(--good-wash)); }
.gmid { position: absolute; left: 50%; top: -2px; bottom: -2px; width: 2px; background: var(--ink2); opacity: .4; }
.gdot { position: absolute; top: 0; width: 10px; height: 10px; margin-left: -5px; border-radius: 50%; background: var(--orange); box-shadow: 0 0 0 3px var(--card); }

/* ---------- benchmarks */
.heat { width: 100%; border-collapse: separate; border-spacing: 4px; font-size: 13px; }
.heat th { font-size: 11.5px; color: var(--mut); font-weight: 700; text-align: center; padding: 6px; white-space: nowrap; }
.heat th i { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; }
.heat tbody th { text-align: left; color: var(--ink); font-size: 12.5px; }
.heat td { text-align: center; border-radius: 8px; padding: 10px 6px; background: var(--bg); min-width: 92px; }
.heat td b { display: block; font-size: 17px; font-variant-numeric: tabular-nums; }
.heat td span { font-size: 10.5px; opacity: .75; }
.heat td.hidden { color: var(--mut); font-size: 11.5px; background: repeating-linear-gradient(45deg, var(--bg), var(--bg) 6px, var(--line) 6px, var(--line) 7px); }
.heat td.none { color: var(--line2); }
.qrow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; padding: 12px 4px; border-bottom: 1px solid var(--line); }
.qrow > div span { display: block; font-size: 12px; color: var(--mut); }
.qnum { text-align: right; } .qnum b { font-size: 16px; }
.qbar { grid-column: 1 / -1; height: 6px; background: var(--bg); border-radius: 99px; overflow: hidden; }
.qbar span { display: block; height: 100%; background: var(--ink2); border-radius: 99px; }
.qrow.good b:first-child, .qrow.good .qbar span { color: var(--good); background: none; } .qrow.good .qbar span { background: var(--good); }
.qrow.bad .qbar span { background: var(--bad); } .qrow.bad > div:first-child b { color: var(--bad); }
.qrow.mute .qbar span { background: var(--grey); }

/* ---------- glossary drawer */
.drawer-bg { position: fixed; inset: 0; background: rgba(0, 0, 0, .35); z-index: 40; }
.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 92vw); background: var(--card); z-index: 41; padding: 20px 22px; overflow-y: auto; box-shadow: -20px 0 40px rgba(0, 0, 0, .2); }
.drawer-head { display: flex; align-items: center; margin-bottom: 10px; } .drawer-head .x { margin-left: auto; border: 0; background: none; font-size: 18px; }
.gl { border-top: 1px solid var(--line); padding: 10px 0; font-size: 13px; } .gl p { margin: 4px 0; color: var(--ink2); line-height: 1.5; }
`;

// ../creative-pulse/src/dept-mark.svg
var dept_mark_default = '<svg viewBox="0 0 709 698" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="currentColor"><path d="M708.104 301.689V396.239H508.632L670.67 514.027L616.154 591.123L453.161 472.558L516.164 666.725L427.173 697.943L375.616 539.088C371.581 526.386 369.624 512.862 369.624 499.113C369.624 440.862 404.936 378.276 468.628 353.948V343.995C404.936 319.666 369.624 257.066 369.624 198.829C369.624 185.081 371.596 171.557 375.616 158.854L427.173 0L516.164 31.218L453.161 225.385L616.154 106.819L670.67 183.915L508.632 301.704H708.104V301.689Z"/><path d="M0.239014 301.689V396.224H199.711L37.674 514.027L92.189 591.123L255.183 472.558L192.179 666.71L281.17 697.943L332.727 539.088C336.762 526.386 338.72 512.862 338.72 499.113C338.72 440.862 303.407 378.276 239.716 353.948V343.995C303.407 319.666 338.72 257.066 338.72 198.829C338.72 185.081 336.747 171.557 332.727 158.854L281.17 0L192.179 31.218L255.183 225.385L92.189 106.819L37.674 183.915L199.711 301.704H0.239014V301.689Z"/></svg>\n';

// ../creative-pulse/src/model.js
var MODEL = "cc_creative_mockup";
var EX = {
  perf: "creative_performance",
  history: "creative_history",
  score: "creative_scorecard",
  bench: "format_benchmarks",
  fresh: "data_freshness"
};
var DASH = "cc_creative_mockup::creative_dashboard";
var B = "cross_client_creative_mockup_looker_dtable";
var b = (n2) => `${B}.${n2}`;
var s = (n2) => `creative_scorecard.${n2}`;
var fb = (n2) => `format_benchmarks.${n2}`;
var fr = (n2) => `data_freshness.${n2}`;
var PERIODS = [
  { key: "d7", label: "7D", expr: "7 days" },
  { key: "d30", label: "30D", expr: "30 days" },
  { key: "d90", label: "90D", expr: "90 days" },
  { key: "mtd", label: "MTD", expr: "this month" },
  { key: "qtd", label: "QTD", expr: "this quarter" },
  { key: "ytd", label: "YTD", expr: "this year" },
  { key: "lm", label: "Last month", expr: "last month" }
];
var BENCH_PERIODS = [
  { key: "d90", label: "90D", expr: "90 days" },
  { key: "m6", label: "6M", expr: "6 months" },
  { key: "m12", label: "12M", expr: "12 months" }
];
var FILTER_FIELDS = {
  client: { perf: b("client"), history: null, score: s("client_filter"), bench: fb("client_filter") },
  publisher: { perf: b("publisher"), history: null, score: s("publisher_filter"), bench: null },
  channel: { perf: b("media_channel"), history: null, score: s("channel_filter"), bench: fb("channel_filter") },
  format: { perf: b("creative_format"), history: null, score: s("format_filter"), bench: null },
  conv: { perf: b("conversion_type_select"), history: b("conversion_type_select"), score: s("conversion_type_select"), bench: null }
};
var DATE_FIELD = { perf: b("date_filter"), history: b("date_filter"), score: s("date_filter"), bench: fb("date_filter") };
var KPIS = [
  {
    key: "spend",
    label: "Spend",
    sub: "USD accounts",
    m: "total_spend",
    fmt: "usdc",
    good: "none",
    hero: true,
    desc: "SUM(Cost) of USD accounts. Meta and Reddit arrive as NOT DESCRIBED and are counted as USD."
  },
  { key: "impr", label: "Impressions", m: "total_impressions", fmt: "compact", good: "up", desc: "SUM(Impressions), delivery rows." },
  { key: "ctr", label: "CTR", m: "ctr", fmt: "pct2", good: "up", desc: "SUM(Clicks) / SUM(Impressions)." },
  { key: "cpm", label: "CPM", m: "cpm", fmt: "usd2", good: "down", desc: "1,000 \xD7 Spend / Impressions. Lower is better." },
  { key: "vcr", label: "Video completion", m: "vcr", fmt: "pct1", good: "up", desc: "Completions / video starts (impressions where starts are not reported). Video rows only." },
  { key: "conv", label: "Conversions", m: "selected_conversions", fmt: "compact", good: "up", desc: "Selected conversion type, or each client \xD7 publisher's primary conversion. Types are never added up." },
  { key: "cpa", label: "CPA", m: "cpa", fmt: "usd2", good: "down", desc: "Spend / Conversions of the same type. Lower is better." },
  { key: "active", label: "Active creatives", m: "active_creatives", fmt: "int", good: "none", desc: "Distinct Ad Keys with impressions > 0." }
];
var TREND_METRICS = [
  { key: "ctr", label: "CTR", fmt: "pct2", calc: (r) => ratio(r.clicks, r.impr) },
  { key: "cpm", label: "CPM", fmt: "usd2", calc: (r) => ratio(r.spend * 1e3, r.impr) },
  { key: "vcr", label: "VCR", fmt: "pct1", calc: (r) => ratio(r.vc, r.vden) },
  { key: "cpa", label: "CPA", fmt: "usd2", calc: (r) => ratio(r.spend, r.conv) }
];
function ratio(a, b2) {
  return b2 > 0 ? a / b2 : null;
}
var PUBLISHER_COLORS = {
  "Google Ads": "#1E1E1E",
  Meta: "#7B5BE3",
  LinkedIn: "#3D7BD9",
  "Microsoft Ads": "#2FB5BA",
  DV360: "#B5C665",
  "The Trade Desk": "#56BBE5",
  Reddit: "#E7A33E",
  TikTok: "#C95773",
  Snapchat: "#E8D33A"
};
var pubColor = (p) => PUBLISHER_COLORS[p] || "#B9B0A9";
var FORMAT_COLORS = {
  "Text / Search": "#1E1E1E",
  Video: "#FF5A1F",
  "Image / Static": "#3D7BD9",
  "Carousel / Collection": "#7B5BE3",
  "HTML5 / Rich media": "#2FB5BA",
  Audio: "#B5C665",
  "Performance Max (mixed)": "#8C8681",
  "Other / Unknown": "#D7D2CE"
};
var fmtColor = (f) => FORMAT_COLORS[f] || "#C9C3BC";
function applyPalette({ publishers = {}, formats = {} } = {}) {
  Object.assign(PUBLISHER_COLORS, publishers);
  Object.assign(FORMAT_COLORS, formats);
}
var SIGNALS = {
  Scale: { tone: "good", hint: "CTR index \u2265 120 and spend share below its fair share of peers: give it more budget." },
  Fatigue: { tone: "bad", hint: "CTR in the last 7 days is 30%+ below its first 7 days live: refresh it." },
  Watch: { tone: "warn", hint: "CTR index below 80 against its peers." },
  Hold: { tone: "flat", hint: "Within the normal range of its peers." },
  Learning: { tone: "mute", hint: "Fewer than 1,000 impressions: not ranked yet." }
};
var QUADRANTS = [
  { key: "Under-funded winner", short: "Under-funded winners", action: "scale", tone: "good", pos: "tl" },
  { key: "Workhorse", short: "Workhorses", action: "protect, watch fatigue", tone: "ink", pos: "tr" },
  { key: "Low-cost test", short: "Low-cost tests", action: "let tests finish", tone: "mute", pos: "bl" },
  { key: "Budget leak", short: "Budget leaks", action: "refresh or cut", tone: "bad", pos: "br" }
];
var GLOSSARY = [
  ["Peer group", "Same client \xD7 publisher \xD7 creative format, same period. Index 100 = the peer group average."],
  ["CTR / VCR index", "Creative rate \xF7 peer rate \xD7 100. Shown only with \u2265 1,000 impressions."],
  ["CPM / CPA efficiency", "Peer cost \xF7 creative cost \xD7 100, so above 100 is always better."],
  ["Signal", "Scale (index \u2265 120, under-funded) \xB7 Fatigue (CTR \u221230% vs first 7 days) \xB7 Watch (index < 80) \xB7 Hold \xB7 Learning (< 1,000 impressions)."],
  ["Format benchmark", "Each creative-month against its client \xD7 publisher \xD7 month baseline: actual \xF7 expected \xD7 100. Hidden under 2 clients or 10 creatives."],
  ["Spend", "USD accounts only. Meta and Reddit (Currency Status NOT DESCRIBED) bill in USD and count."],
  ["Conversions", "One type at a time: the picked type, or each client \xD7 publisher's primary conversion (manifest.lkml)."]
];

// ../creative-pulse/src/format.js
var isNum = (v) => v != null && v !== "" && Number.isFinite(Number(v));
var n = (v) => Number(v);
function fmt(v, kind) {
  if (!isNum(v)) return "\u2014";
  const x = n(v);
  const a = Math.abs(x);
  const s2 = x < 0 ? "\u2212" : "";
  switch (kind) {
    case "compact":
      if (a >= 1e9) return `${s2}${(a / 1e9).toFixed(2)}B`;
      if (a >= 1e6) return `${s2}${(a / 1e6).toFixed(a >= 1e7 ? 1 : 2)}M`;
      if (a >= 1e4) return `${s2}${(a / 1e3).toFixed(0)}K`;
      if (a >= 1e3) return `${s2}${(a / 1e3).toFixed(1)}K`;
      return `${s2}${a.toFixed(0)}`;
    case "usdc":
      if (a >= 1e6) return `${s2}$${(a / 1e6).toFixed(2)}M`;
      if (a >= 1e3) return `${s2}$${(a / 1e3).toFixed(a >= 1e5 ? 0 : 1)}K`;
      return `${s2}$${a.toFixed(0)}`;
    case "int":
      return `${s2}${Math.round(a).toLocaleString("en-US")}`;
    case "usd0":
      return `${s2}$${Math.round(a).toLocaleString("en-US")}`;
    case "usd2":
      return `${s2}$${a.toFixed(2)}`;
    case "pct1":
      return `${s2}${(a * 100).toFixed(1)}%`;
    case "pct2":
      return `${s2}${(a * 100).toFixed(2)}%`;
    case "dec1":
      return `${s2}${a.toFixed(1)}`;
    default:
      return String(v);
  }
}
function tone(v, good, kind) {
  if (!isNum(v)) return "na";
  const x = n(v);
  const eps = kind === "pct" ? 5e-3 : 0.05;
  if (Math.abs(x) < eps || good === "none") return "flat";
  return x > 0 === (good === "up") ? "good" : "bad";
}
var arrow = (v) => !isNum(v) ? "" : n(v) > 0 ? "\u25B2" : n(v) < 0 ? "\u25BC" : "\u25CF";
var esc = (s2) => String(s2 ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function shortDate(iso) {
  if (!iso) return "";
  const d = /* @__PURE__ */ new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
function longDate(iso) {
  if (!iso) return "";
  const d = /* @__PURE__ */ new Date(`${String(iso).slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
function fmtChg(v) {
  if (!isNum(v)) return "n/a";
  const x = Number(v);
  const sign = x > 0 ? "+" : x < 0 ? "\u2212" : "\xB1";
  const a = Math.abs(x);
  return `${sign}${(a * 100).toFixed(a >= 1 ? 0 : 1)}%`;
}
var fmtIdx = (v) => isNum(v) ? String(Math.round(Number(v))) : "\u2014";
function idxTone(v) {
  if (!isNum(v)) return "na";
  const x = Number(v);
  return x >= 120 ? "good" : x < 80 ? "bad" : "flat";
}

// ../creative-pulse/src/charts.js
var num = (v) => isNum(v) ? Number(v) : null;
function smooth(points) {
  const p = points.filter((d2) => d2[1] != null);
  if (p.length < 2) return "";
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
  const n2 = v / p;
  return (n2 <= 1 ? 1 : n2 <= 2 ? 2 : n2 <= 2.5 ? 2.5 : n2 <= 5 ? 5 : 10) * p;
}
function sparkline(cur, prev, { w = 220, h = 44, id = "s" } = {}) {
  const a = cur.map(num), b2 = (prev || []).map(num);
  const len = Math.max(a.length, b2.length, 2);
  const xs = [...a, ...b2].filter((v) => v != null);
  if (xs.length < 2) return '<div class="spark-empty">no trend yet</div>';
  let lo = Math.min(...xs), hi = Math.max(...xs);
  if (lo === hi) {
    lo -= 1;
    hi += 1;
  }
  const y = (v) => 4 + (h - 8) * (1 - (v - lo) / (hi - lo));
  const x = (i) => i * w / (len - 1);
  const pa = a.map((v, i) => [x(i), v == null ? null : y(v)]);
  const pb = b2.map((v, i) => [x(i), v == null ? null : y(v)]);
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
function stackedWithLine(weeks, { lineLabel, lineFmt, w = 760, h = 270 }) {
  const L = 58, R = 58, T = 18, Bm = 30;
  const iw = w - L - R, ih = h - T - Bm;
  const totals = weeks.map((wk) => wk.stacks.reduce((s2, p) => s2 + (p.value || 0), 0));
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
    <text x="${L - 8}" y="${y(hi * t) + 4}" class="axis" text-anchor="end">${fmt(hi * t, "usdc")}</text>
    <text x="${w - R + 8}" y="${ly(lhi * t) + 4}" class="axis axis-line">${fmt(lhi * t, lineFmt)}</text>`).join("");
  const bars = weeks.map((wk, i) => {
    let acc = 0;
    const segs = wk.stacks.filter((p) => p.value > 0).map((p) => {
      const y0 = y(acc), y1 = y(acc + p.value);
      acc += p.value;
      return `<rect x="${cx(i) - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1)}" fill="${p.color}"><title>${esc(wk.label)} \xB7 ${esc(p.key)}: ${fmt(p.value, "usdc")}</title></rect>`;
    }).join("");
    const launch = wk.launches > 0 ? `<g class="launch"><circle cx="${cx(i)}" cy="${T - 6}" r="7"/><text x="${cx(i)}" y="${T - 2.5}" text-anchor="middle">${wk.launches}</text><title>${wk.launches} new creative${wk.launches > 1 ? "s" : ""} launched this week</title></g>` : "";
    return `<g class="hov">${segs}${launch}<rect x="${cx(i) - slot / 2}" y="${T}" width="${slot}" height="${ih}" fill="transparent"><title>${esc(wk.label)}
Spend: ${fmt(totals[i], "usdc")}
${esc(lineLabel)}: ${fmt(wk.line, lineFmt)}</title></rect>
      ${i % every === 0 ? `<text x="${cx(i)}" y="${h - 9}" class="axis" text-anchor="middle">${esc(wk.label)}</text>` : ""}</g>`;
  }).join("");
  const lp = weeks.map((wk, i) => [cx(i), num(wk.line) == null ? null : ly(num(wk.line))]);
  const dots = lp.filter((p) => p[1] != null).map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--card)" stroke="var(--orange)" stroke-width="2"/>`).join("");
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Spend by week with ${esc(lineLabel)}">
    ${grid}${bars}
    <path d="${smooth(lp)}" fill="none" stroke="var(--orange)" stroke-width="2.5"/>${dots}
  </svg>`;
}
function stack100(rows) {
  return `<div class="s100">${rows.map((r) => {
    const tot = r.parts.reduce((s2, p) => s2 + (p.value || 0), 0) || 1;
    return `<div class="s100-row"><div class="s100-lab">${esc(r.label)}</div><div class="s100-bar">${r.parts.filter((p) => p.value > 0).map((p) => {
      const sh = p.value / tot;
      return `<span style="width:${(sh * 100).toFixed(2)}%;background:${p.color}" title="${esc(r.label)} \xB7 ${esc(p.key)}: ${(sh * 100).toFixed(1)}% (${fmt(p.value, "usdc")})">${sh >= 0.12 ? `${Math.round(sh * 100)}%` : ""}</span>`;
    }).join("")}</div><div class="s100-tot">${fmt(tot, "usdc")}</div></div>`;
  }).join("")}</div>`;
}
function quadrant(points, { w = 760, h = 420 } = {}) {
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
    ${ticks.map((t) => `<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${T + ih}" class="grid"/><text x="${X(t)}" y="${h - 20}" class="axis" text-anchor="middle">${t}</text>`).join("")}
    ${yt.map((t) => `<line x1="${L}" x2="${L + iw}" y1="${Y(t)}" y2="${Y(t)}" class="grid"/><text x="${L - 8}" y="${Y(t) + 4}" class="axis" text-anchor="end">${t}</text>`).join("")}
    <line x1="${qx}" x2="${qx}" y1="${T}" y2="${T + ih}" class="qline"/><line x1="${L}" x2="${L + iw}" y1="${qy}" y2="${qy}" class="qline"/>
    ${lab(L + 10, T + 18, "Under-funded winners \u2192 scale", "start", "good")}
    ${lab(L + iw - 10, T + 18, "Workhorses \u2192 protect", "end", "")}
    ${lab(L + 10, T + ih - 10, "Low-cost tests \u2192 let finish", "start", "mute")}
    ${lab(L + iw - 10, T + ih - 10, "Budget leaks \u2192 refresh or cut", "end", "bad")}
    <text x="${L + iw / 2}" y="${h - 3}" class="axis-title" text-anchor="middle">Spend share index \xB7 100 = fair share of its peer group (log)</text>
    <text x="14" y="${T + ih / 2}" class="axis-title" text-anchor="middle" transform="rotate(-90 14 ${T + ih / 2})">CTR index (log)</text>
    ${points.filter((p) => p.x > 0 && p.y > 0).sort((a, b2) => (b2.r || 0) - (a.r || 0)).map((p) => `<circle class="dot" data-key="${esc(p.key)}" cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${rad(p.r).toFixed(1)}" fill="${p.color}"><title>${esc(p.label)}
CTR index ${Math.round(p.y)} \xB7 spend share index ${Math.round(p.x)}
Spend ${fmt(p.r, "usdc")}</title></circle>`).join("")}
  </svg>`;
}
function fatigueCurve(days, { peer, launch, w = 760, h = 280 }) {
  const L = 54, R = 54, T = 14, Bm = 30;
  const iw = w - L - R, ih = h - T - Bm;
  const n2 = days.length;
  const ctrs = days.map((d) => d.ctr).filter((v) => v != null);
  const hi = niceMax(Math.max(...ctrs, peer || 0, launch || 0, 1e-4) * 1.1);
  const shi = niceMax(Math.max(1, ...days.map((d) => d.spend || 0)));
  const x = (i) => L + (n2 <= 1 ? iw / 2 : i * iw / (n2 - 1));
  const y = (v) => T + ih * (1 - v / hi);
  const sy = (v) => T + ih * (1 - v / shi);
  const bw = Math.max(1, iw / Math.max(1, n2) * 0.7);
  const every = Math.max(1, Math.ceil(n2 / 10));
  const roll = days.map((d) => d.roll);
  const fl = launch != null ? launch * 0.7 : null;
  const fatigueAt = fl != null ? days.findIndex((d, i) => i >= 7 && d.roll != null && d.roll < fl) : -1;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Fatigue curve">
    ${[0, 0.5, 1].map((t) => `<line x1="${L}" x2="${w - R}" y1="${y(hi * t)}" y2="${y(hi * t)}" class="grid"/><text x="${L - 8}" y="${y(hi * t) + 4}" class="axis" text-anchor="end">${fmt(hi * t, "pct2")}</text><text x="${w - R + 8}" y="${sy(shi * t) + 4}" class="axis">${fmt(shi * t, "usdc")}</text>`).join("")}
    ${days.map((d, i) => `<rect x="${x(i) - bw / 2}" y="${sy(d.spend || 0)}" width="${bw}" height="${Math.max(0, T + ih - sy(d.spend || 0))}" class="spendcol"/>`).join("")}
    ${days.map((d, i) => i % every === 0 ? `<text x="${x(i)}" y="${h - 10}" class="axis" text-anchor="middle">d${d.day}</text>` : "").join("")}
    ${peer != null ? `<line x1="${L}" x2="${w - R}" y1="${y(peer)}" y2="${y(peer)}" class="peerline"/><text x="${w - R - 4}" y="${y(peer) - 5}" class="axis" text-anchor="end">peer avg ${fmt(peer, "pct2")}</text>` : ""}
    ${fl != null ? `<line x1="${L}" x2="${w - R}" y1="${y(fl)}" y2="${y(fl)}" class="fatline"/><text x="${L + 6}" y="${y(fl) - 5}" class="axis bad">fatigue line \xB7 70% of first-7-day CTR</text>` : ""}
    ${days.map((d, i) => d.ctr == null ? "" : `<circle cx="${x(i)}" cy="${y(d.ctr)}" r="2" class="daydot"><title>Day ${d.day} \xB7 ${esc(d.date)}
CTR ${fmt(d.ctr, "pct2")} \xB7 spend ${fmt(d.spend, "usdc")}</title></circle>`).join("")}
    <path d="${smooth(roll.map((v, i) => [x(i), v == null ? null : y(v)]))}" fill="none" stroke="var(--orange)" stroke-width="2.6"/>
    ${fatigueAt >= 0 ? `<g><line x1="${x(fatigueAt)}" x2="${x(fatigueAt)}" y1="${T}" y2="${T + ih}" class="fatmark"/><circle cx="${x(fatigueAt)}" cy="${y(roll[fatigueAt])}" r="5" fill="var(--bad)"/><text x="${x(fatigueAt) + 6}" y="${T + 12}" class="axis bad">fell below on day ${days[fatigueAt].day}</text></g>` : ""}
  </svg>`;
}
function indexGauge(v) {
  if (!isNum(v)) return '<div class="gauge na"><span class="gtrack"></span></div>';
  const x = Math.max(0, Math.min(1, (Number(v) - 40) / 120));
  return `<div class="gauge"><span class="gtrack"></span><span class="gmid"></span><span class="gdot" style="left:${(x * 100).toFixed(1)}%"></span></div>`;
}

// ../creative-pulse/src/app.js
var TABS = [
  { key: "overview", label: "Overview" },
  { key: "board", label: "Leaderboard" },
  { key: "creative", label: "Creative" },
  { key: "bench", label: "Benchmarks" },
  { key: "health", label: "Data health" }
];
var N = (v) => isNum(v) ? Number(v) : 0;
function createApp(root, api, host = {}, theme = {}) {
  const T = { variant: "pulse", css: styles_default, title: "Creative Pulse", logo: dept_mark_default, ...theme };
  const suite = T.variant === "suite";
  const pend = {};
  const st = {
    tab: "overview",
    period: "d30",
    benchPeriod: "d90",
    trend: "ctr",
    client: "",
    publisher: "",
    channel: "",
    format: "",
    conv: "",
    creative: null,
    board: { signal: "All", q: "", sort: "spend", dir: -1, ranked: true },
    benchMetric: "ctr",
    dark: false,
    glossary: false
  };
  const opts = { clients: [], publishers: [], channels: [], formats: [], convs: [] };
  const cache = /* @__PURE__ */ new Map();
  let ticket = 0;
  function filtersFor(ex, { date = true, extra = {}, dateExpr } = {}) {
    const f = {};
    if (date && DATE_FIELD[ex]) f[DATE_FIELD[ex]] = dateExpr || PERIODS.find((p) => p.key === st.period).expr;
    for (const k of Object.keys(FILTER_FIELDS)) {
      const fld = FILTER_FIELDS[k][ex];
      if (fld && st[k]) f[fld] = k === "conv" ? st[k] : st[k].replace(/,/g, "^,");
    }
    return { ...f, ...extra };
  }
  async function q(ex, fields, { filters = {}, sorts = [], limit = 500 } = {}) {
    const key = JSON.stringify([ex, fields, filters, sorts, limit]);
    if (cache.has(key)) return cache.get(key);
    const p = api.run({ explore: EX[ex], fields, filters, sorts, limit }).catch((e) => {
      cache.delete(key);
      throw e;
    });
    cache.set(key, p);
    return p;
  }
  const scoreFields = [
    s("ad_key"),
    s("ad_name"),
    s("client"),
    s("publisher"),
    s("campaign"),
    s("creative_format"),
    s("media_channel"),
    s("days_live"),
    s("first_active"),
    s("is_new_in_period"),
    s("spend"),
    s("impressions"),
    s("clicks"),
    s("conversions"),
    s("ctr"),
    s("vcr"),
    s("cpa"),
    s("ctr_index"),
    s("vcr_index"),
    s("cpm_index"),
    s("cpa_index"),
    s("spend_share_index"),
    s("peer_creatives"),
    s("signal"),
    s("budget_quadrant"),
    s("ctr_vs_launch")
  ];
  const scorecard = () => q("score", scoreFields, { filters: filtersFor("score"), sorts: [`${s("spend")} desc`], limit: 3e3 });
  root.innerHTML = `<style>${T.css}</style><div class="cp"></div>`;
  const el = root.querySelector(".cp");
  function shell() {
    if (suite) return suiteShell();
    const per = PERIODS.find((p) => p.key === st.period);
    el.className = `cp${st.dark ? " dark" : ""}`;
    el.innerHTML = `
      <header class="hero">
        <div class="brand">
          <span class="mark">${dept_mark_default}</span>
          <div><h1>Creative Pulse</h1>
            <div class="sub">Cross-client creative performance \xB7 which creatives earn their spend, on which publishers, in which formats</div></div>
          <div class="hero-right">
            <span class="fresh" id="fresh"><i></i>loading\u2026</span>
            <button class="icon-btn" data-act="glossary" title="How to read this">? How to read</button>
            <button class="icon-btn" data-act="theme" title="Light / dark">${st.dark ? "\u2600" : "\u263E"}</button>
            ${host.openDashboard ? '<button class="icon-btn" data-act="lookml" title="Open the LookML dashboard">\u2197 Looker</button>' : ""}
          </div>
        </div>
        <nav class="tabs">${TABS.map((t) => `<button class="tab${st.tab === t.key ? " on" : ""}" data-act="tab" data-v="${t.key}">${t.label}${t.key === "creative" && st.creative ? " \u25CF" : ""}</button>`).join("")}</nav>
      </header>
      <div class="bar">
        ${st.tab === "bench" ? `<div class="grp"><label>Benchmark window</label><div class="seg">${BENCH_PERIODS.map((p) => `<button data-act="benchPeriod" data-v="${p.key}" class="${st.benchPeriod === p.key ? "on" : ""}">${p.label}</button>`).join("")}</div></div>` : `<div class="grp"><label>Period</label><div class="seg">${PERIODS.map((p) => `<button data-act="period" data-v="${p.key}" class="${st.period === p.key ? "on" : ""}">${p.label}</button>`).join("")}</div></div>`}
        ${sel("client", "Client", opts.clients)}
        ${st.tab === "bench" ? "" : sel("publisher", "Publisher", opts.publishers)}
        ${sel("channel", "Channel", opts.channels)}
        ${st.tab === "bench" ? "" : sel("format", "Format", opts.formats)}
        ${st.tab === "bench" || st.tab === "health" ? "" : sel("conv", "Conversion", opts.convs, "Primary per client")}
        <span class="compare">${st.tab === "bench" ? `Indexed vs each client's own baseline \xB7 ${BENCH_PERIODS.find((p) => p.key === st.benchPeriod).label}` : `<b>${per.label}</b> vs the same number of days before`}</span>
      </div>
      <main class="page" id="page"></main>
      ${st.glossary ? glossary() : ""}`;
  }
  function sel(key, label, list, empty2 = "All") {
    if (suite) return ssSel(key, label, list.map((v) => [v, v]), empty2);
    return `<div class="grp"><label>${label}</label><select class="select" data-act="sel" data-k="${key}">
      <option value="">${empty2}</option>${list.map((v) => `<option value="${esc(v)}"${st[key] === v ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></div>`;
  }
  const QUESTIONS = {
    overview: "Which creatives earn their spend, and is efficiency moving the right way?",
    board: "Which creatives should get more budget, a refresh, or a cut?",
    creative: "How is this creative doing against its peers, and is it tiring?",
    bench: "Which formats beat each client's own baseline, publisher by publisher?",
    health: "Can the numbers be trusted? What is in, and what is left out?"
  };
  const cur = (k) => k in pend ? pend[k] : st[k];
  const changed = (k) => k in pend && pend[k] !== st[k];
  const dirty = () => Object.keys(pend).some(changed);
  const info = (t) => `<span class="ss-info" tabindex="0" data-tip="${esc(t)}">i</span>`;
  function ssSel(key, label, pairs, empty2, tip) {
    const v = cur(key);
    return `<div class="ss-pill${changed(key) ? " dirty" : ""}"><label>${label}${tip ? info(tip) : ""}</label><select data-act="sel" data-k="${key}">
      ${empty2 == null ? "" : `<option value="">${esc(empty2)}</option>`}${pairs.map(([val, lab]) => `<option value="${esc(val)}"${v === val ? " selected" : ""}>${esc(lab)}</option>`).join("")}</select></div>`;
  }
  function suiteShell() {
    const bench2 = st.tab === "bench";
    const per = PERIODS.find((p) => p.key === st.period);
    const tab = TABS.find((t) => t.key === st.tab);
    el.className = `cp suite${st.dark ? " dark" : ""}`;
    el.innerHTML = `
      <div class="ss-shell">
        <header class="ss-top">
          <div class="ss-brand"><span class="ss-logo">${T.logo}</span>
            <div><div class="ss-prod">${esc(T.title)}</div>
              <div class="ss-client">${opts.clients.length ? esc(opts.clients.join(" \xB7 ")) : "Cross-client"} \xB7 creative performance</div></div></div>
          <nav class="ss-tabs" role="tablist">${TABS.map((t) => `<button role="tab" class="ss-tab" aria-pressed="${st.tab === t.key}" data-act="tab" data-v="${t.key}">${t.label}${t.key === "creative" && st.creative ? '<i class="ss-dot"></i>' : ""}</button>`).join("")}</nav>
          <div class="ss-tools">
            <span class="fresh" id="fresh"><i></i>loading\u2026</span>
            <button class="ss-btn ghost" data-act="glossary">How to read</button>
            <button class="ss-btn ghost sq" data-act="theme" title="Light / dark">${st.dark ? "\u2600" : "\u263E"}</button>
            ${host.openDashboard ? '<button class="ss-btn ghost" data-act="lookml" title="Open the LookML dashboard">Looker \u2197</button>' : ""}
          </div>
        </header>
        <div class="ss-fbar">
          ${bench2 ? ssSel("benchPeriod", "Benchmark window", BENCH_PERIODS.map((p) => [p.key, p.label]), null, "Each creative-month is indexed against its client \xD7 publisher \xD7 month baseline, so formats need some history.") : ssSel("period", "Period", PERIODS.map((p) => [p.key, p.label]), null, "Compared with the same number of days just before.")}
          ${sel("client", "Client", opts.clients)}
          ${bench2 ? "" : sel("publisher", "Publisher", opts.publishers)}
          ${sel("channel", "Media channel", opts.channels)}
          ${bench2 ? "" : sel("format", "Creative format", opts.formats)}
          ${bench2 || st.tab === "health" ? "" : ssSel("conv", "Conversion", opts.convs.map((v) => [v, v]), "Primary per client", "Conversion types are never added up. Default: each client \xD7 publisher's primary conversion (manifest.lkml).")}
          <div class="ss-fact">
            <button class="ss-btn primary" data-act="apply"${dirty() ? "" : " disabled"}>Apply</button>
            <button class="ss-btn" data-act="reset">Reset</button>
            <span class="ss-unapplied"${dirty() ? "" : " hidden"}>Unapplied changes</span>
          </div>
        </div>
        <div class="ss-vhead"><div><h1>${tab.label}</h1><div class="ss-q">${QUESTIONS[st.tab]}</div></div>
          <span class="ss-scope">${bench2 ? `Indexed vs each client's own baseline \xB7 <b>${BENCH_PERIODS.find((p) => p.key === st.benchPeriod).label}</b>` : `<b>${per.label}</b> vs the same number of days before`}</span></div>
        <main class="page" id="page"></main>
      </div>
      <div class="ss-tipfloat" hidden></div>
      ${st.glossary ? glossary() : ""}`;
  }
  function syncDirty() {
    const d = dirty();
    const a = el.querySelector('[data-act="apply"]');
    if (a) a.disabled = !d;
    const u = el.querySelector(".ss-unapplied");
    if (u) u.hidden = !d;
    el.querySelectorAll(".ss-pill").forEach((p) => {
      const k = p.querySelector("select")?.dataset.k;
      p.classList.toggle("dirty", !!k && changed(k));
    });
  }
  function showTip(t) {
    const tip = el.querySelector(".ss-tipfloat");
    if (!tip) return;
    tip.textContent = t.dataset.tip;
    tip.hidden = false;
    const r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2, y = r.bottom + 8;
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    x = Math.max(8, Math.min(x, innerWidth - w - 8));
    tip.style.left = `${x}px`;
    tip.style.top = `${Math.max(8, y)}px`;
  }
  const hideTip = () => {
    const tip = el.querySelector(".ss-tipfloat");
    if (tip) tip.hidden = true;
  };
  function glossary() {
    return `<div class="drawer-bg" data-act="glossary"></div><aside class="drawer"><div class="drawer-head"><h3>How to read ${esc(T.title)}</h3><button class="x" data-act="glossary">\u2715</button></div>
      ${GLOSSARY.map(([t, d]) => `<div class="gl"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join("")}
      <div class="gl"><b>Signals</b>${Object.entries(SIGNALS).map(([k, v]) => `<p><span class="pill ${v.tone}">${k}</span> ${esc(v.hint)}</p>`).join("")}</div></aside>`;
  }
  async function render() {
    shell();
    const page = el.querySelector("#page");
    const my = ++ticket;
    page.innerHTML = skeleton();
    try {
      const html2 = await { overview, board, creative, bench, health }[st.tab]();
      if (my === ticket) page.innerHTML = html2;
      if (my === ticket) freshBadge();
    } catch (e) {
      if (my === ticket) page.innerHTML = `<div class="card err"><h3>Could not load this view</h3><pre>${esc(e && e.message || e)}</pre></div>`;
    }
  }
  const skeleton = () => `<div class="row c4">${'<div class="card sk"></div>'.repeat(4)}</div><div class="row c2"><div class="card sk tall"></div><div class="card sk tall"></div></div>`;
  async function freshBadge() {
    try {
      const rows = await q("fresh", [fr("publisher"), fr("max_date"), fr("days_behind")], { sorts: [`${fr("days_behind")} desc`], limit: 50 });
      const node = el.querySelector("#fresh");
      if (!node || !rows.length) return;
      const latest = rows.map((r) => r[fr("max_date")]).sort().pop();
      const worst = rows[0];
      const bad = N(worst[fr("days_behind")]) > 3;
      node.className = `fresh${bad ? " stale" : ""}`;
      node.innerHTML = `<i></i>Data through <b>${longDate(latest)}</b>${bad ? ` \xB7 ${esc(worst[fr("publisher")])} ${N(worst[fr("days_behind")])}d behind` : ""}`;
    } catch {
    }
  }
  async function overview() {
    const kf = KPIS.flatMap((k2) => [b(`${k2.m}_cur`), b(`${k2.m}_prev`), b(`${k2.m}_chg`)]);
    const daily = [
      b("days_into_period"),
      b("period"),
      b("total_spend"),
      b("total_impressions"),
      b("total_clicks"),
      b("total_video_completions"),
      b("total_video_base"),
      b("selected_conversions"),
      b("active_creatives")
    ];
    const weekF = [
      b("date_week"),
      b("publisher"),
      b("total_spend"),
      b("total_clicks"),
      b("total_impressions"),
      b("total_video_completions"),
      b("total_video_base"),
      b("selected_conversions")
    ];
    const [k, d, wk, mix, sc] = await Promise.all([
      q("perf", kf, { filters: filtersFor("perf"), limit: 1 }),
      q("perf", daily, { filters: filtersFor("perf"), sorts: [b("days_into_period")], limit: 2e3 }),
      q("perf", weekF, { filters: filtersFor("perf", { extra: { [b("period")]: "Current" } }), sorts: [b("date_week")], limit: 2e3 }),
      q("perf", [b("publisher"), b("creative_format_group"), b("total_spend")], { filters: filtersFor("perf", { extra: { [b("period")]: "Current" } }), limit: 500 }),
      scorecard()
    ]);
    const K = k[0] || {};
    return `
      ${secHead(1, "Headline numbers", "Selected period vs the same number of days just before \xB7 hover a card for its definition")}
      <div class="row c4">${KPIS.map((x) => kpiCard(x, K, d)).join("")}</div>
      ${secHead(2, "Spend and efficiency by week", "Columns: spend per publisher \xB7 line: the metric you pick \xB7 orange dots: creatives launched that week")}
      <div class="row c-wide">
        <div class="card">${trendCard(wk, sc)}</div>
        <div class="card">${signalCard(sc)}</div>
      </div>
      ${secHead(3, "Where formats are tested", "100% of spend per publisher, by creative format \xB7 thin slices are formats that are barely tested there")}
      <div class="row"><div class="card">${mixCard(mix)}</div></div>
      ${secHead(4, "Top creatives by spend", "Ranked with \u2265 1,000 impressions \xB7 index 100 = peer average (same client \xD7 publisher \xD7 format) \xB7 click a row for the creative")}
      <div class="row"><div class="card flush">${boardTable(sc.filter((r) => N(r[s("impressions")]) >= 1e3).slice(0, 12), { compact: true })}
        <div class="card-foot"><button class="link" data-act="tab" data-v="board">See all ${sc.length.toLocaleString("en-US")} creatives \u2192</button></div></div></div>`;
  }
  function secHead(n2, title, sub) {
    return `<div class="sec"><span class="num">${n2}</span><h2>${title}</h2><span class="sub">${sub}</span></div>`;
  }
  function kpiCard(x, K, daily) {
    const cur2 = K[b(`${x.m}_cur`)], prev = K[b(`${x.m}_prev`)], chg = K[b(`${x.m}_chg`)];
    const t = tone(chg, x.good, "pct");
    const series = (per) => daily.filter((r) => r[b("period")] === per).map((r) => dayVal(x.key, r));
    return `<div class="card kpi${x.hero ? " hero-kpi" : ""}"${suite ? "" : ` title="${esc(x.desc)}"`}>
      <div class="kpi-top"><span class="kpi-label">${x.label}</span>${x.sub ? `<span class="kpi-sub">${x.sub}</span>` : ""}${suite ? info(x.desc) : ""}</div>
      <div class="kpi-val">${fmt(cur2, x.fmt)}</div>
      <div class="kpi-cmp"><span class="chip ${t}">${arrow(chg)} ${fmtChg(chg)}</span><span class="was">was ${fmt(prev, x.fmt)}</span></div>
      ${sparkline(series("Current"), series("Previous"), { id: x.key })}
    </div>`;
  }
  function dayVal(key, r) {
    const v = (n2) => N(r[b(n2)]);
    switch (key) {
      case "spend":
        return v("total_spend");
      case "impr":
        return v("total_impressions");
      case "ctr":
        return v("total_impressions") ? v("total_clicks") / v("total_impressions") : null;
      case "cpm":
        return v("total_impressions") ? 1e3 * v("total_spend") / v("total_impressions") : null;
      case "vcr":
        return v("total_video_base") ? v("total_video_completions") / v("total_video_base") : null;
      case "conv":
        return v("selected_conversions");
      case "cpa":
        return v("selected_conversions") ? v("total_spend") / v("selected_conversions") : null;
      case "active":
        return v("active_creatives");
      default:
        return null;
    }
  }
  function trendCard(rows, sc) {
    const tm = TREND_METRICS.find((t) => t.key === st.trend);
    const weeks = [...new Set(rows.map((r) => r[b("date_week")]))].sort();
    const pubs = [...new Set(rows.map((r) => r[b("publisher")]))];
    const totalBy = (p) => rows.filter((r) => r[b("publisher")] === p).reduce((a, r) => a + N(r[b("total_spend")]), 0);
    pubs.sort((a, c) => totalBy(c) - totalBy(a));
    const launches = {};
    for (const r of sc) {
      if (r[s("is_new_in_period")] !== "Yes" && r[s("is_new_in_period")] !== true) continue;
      const d = r[s("first_active")];
      if (!d) continue;
      const wkStart = weeks.filter((w) => w <= String(d).slice(0, 10)).pop();
      if (wkStart) launches[wkStart] = (launches[wkStart] || 0) + 1;
    }
    const data = weeks.map((w) => {
      const rs = rows.filter((r) => r[b("date_week")] === w);
      const agg = rs.reduce((a, r) => ({
        spend: a.spend + N(r[b("total_spend")]),
        clicks: a.clicks + N(r[b("total_clicks")]),
        impr: a.impr + N(r[b("total_impressions")]),
        vc: a.vc + N(r[b("total_video_completions")]),
        vden: a.vden + N(r[b("total_video_base")]),
        conv: a.conv + N(r[b("selected_conversions")])
      }), { spend: 0, clicks: 0, impr: 0, vc: 0, vden: 0, conv: 0 });
      return {
        label: shortDate(w),
        stacks: pubs.map((p) => ({ key: p, color: pubColor(p), value: N(rs.find((r) => r[b("publisher")] === p)?.[b("total_spend")]) })),
        line: tm.calc(agg),
        launches: launches[w] || 0
      };
    });
    return `<div class="card-head"><div><h3>Spend by week, per publisher \xB7 ${tm.label} line</h3><div class="hint">Weeks start Monday \xB7 current period only</div></div>
      <div class="end"><div class="seg sm">${TREND_METRICS.map((t) => `<button data-act="trend" data-v="${t.key}" class="${st.trend === t.key ? "on" : ""}">${t.label}</button>`).join("")}</div></div></div>
      ${weeks.length ? stackedWithLine(data, { lineLabel: tm.label, lineFmt: tm.fmt }) : empty("No delivery in this period.")}
      <div class="legend">${pubs.map((p) => `<span><i style="background:${pubColor(p)}"></i>${esc(p)}</span>`).join("")}<span><i class="ln"></i>${tm.label}</span><span><i class="lc"></i>New creatives</span></div>`;
  }
  function signalCard(sc) {
    const ranked = sc.filter((r) => r[s("signal")] !== "Learning");
    const by = (sig) => sc.filter((r) => r[s("signal")] === sig);
    const spend = (rs) => rs.reduce((a, r) => a + N(r[s("spend")]), 0);
    const tot = spend(sc) || 1;
    const order = ["Scale", "Fatigue", "Watch", "Hold", "Learning"];
    return `<div class="card-head"><div><h3>What the signals say</h3><div class="hint">${ranked.length.toLocaleString("en-US")} ranked creatives \xB7 share of spend per signal</div></div></div>
      <div class="sigs">${order.map((k) => {
      const rs = by(k), sp = spend(rs);
      return `<button class="sig ${SIGNALS[k].tone}" data-act="sigjump" data-v="${k}" title="${esc(SIGNALS[k].hint)}">
          <span class="pill ${SIGNALS[k].tone}">${k}</span><b>${rs.length.toLocaleString("en-US")}</b>
          <span class="sig-bar"><span style="width:${(sp / tot * 100).toFixed(1)}%"></span></span><span class="sig-sp">${fmt(sp, "usdc")} \xB7 ${Math.round(sp / tot * 100)}%</span></button>`;
    }).join("")}</div>
      <div class="callout">${calloutText(sc)}</div>`;
  }
  function calloutText(sc) {
    const fat = sc.filter((r) => r[s("signal")] === "Fatigue").sort((a, c) => N(c[s("spend")]) - N(a[s("spend")]))[0];
    const scale = sc.filter((r) => r[s("signal")] === "Scale").sort((a, c) => N(c[s("ctr_index")]) - N(a[s("ctr_index")]))[0];
    const bits = [];
    if (scale) bits.push(`<b>Scale first:</b> <a data-act="open" data-v="${esc(scale[s("ad_key")])}">${esc(scale[s("ad_name")] || scale[s("ad_key")])}</a> (${esc(scale[s("publisher")])}) runs at CTR index ${fmtIdx(scale[s("ctr_index")])} on a small share of its peers' budget.`);
    if (fat) bits.push(`<b>Refresh first:</b> <a data-act="open" data-v="${esc(fat[s("ad_key")])}">${esc(fat[s("ad_name")] || fat[s("ad_key")])}</a> spent ${fmt(fat[s("spend")], "usdc")} with CTR ${fmtChg(fat[s("ctr_vs_launch")])} vs its first week.`);
    return bits.join("<br>") || "No creative needs action in this period.";
  }
  function mixCard(rows) {
    const pubs = [...new Set(rows.map((r) => r[b("publisher")]))];
    const fmts = ["Video", "Image / Static", "Carousel / Collection", "Text / Search", "HTML5 / Rich media", "Audio", "Performance Max (mixed)", "Other / Unknown"];
    const data = pubs.map((p) => ({
      label: p,
      parts: fmts.map((f) => ({ key: f, color: fmtColor(f), value: N(rows.find((r) => r[b("publisher")] === p && r[b("creative_format_group")] === f)?.[b("total_spend")]) }))
    })).sort((a, c) => c.parts.reduce((x, y) => x + y.value, 0) - a.parts.reduce((x, y) => x + y.value, 0));
    const used = fmts.filter((f) => rows.some((r) => r[b("creative_format_group")] === f && N(r[b("total_spend")]) > 0));
    return `<div class="card-head"><div><h3>Spend mix by creative format</h3><div class="hint">Other / Unknown = format not mapped yet (mostly Meta and LinkedIn today)</div></div></div>
      ${data.length ? stack100(data) : empty("No spend in this period.")}
      <div class="legend">${used.map((f) => `<span><i style="background:${fmtColor(f)}"></i>${esc(f)}</span>`).join("")}</div>`;
  }
  const COLS = [
    { k: "ad_name", label: "Creative", sort: "text" },
    { k: "client", label: "Client", sort: "text" },
    { k: "creative_format", label: "Format", sort: "text" },
    { k: "days_live", label: "Days live", f: "int", num: true },
    { k: "spend", label: "Spend", f: "usdc", num: true, bar: true },
    { k: "impressions", label: "Impr.", f: "compact", num: true },
    { k: "ctr", label: "CTR", f: "pct2", num: true },
    { k: "ctr_index", label: "CTR idx", idx: true, num: true },
    { k: "vcr_index", label: "VCR idx", idx: true, num: true },
    { k: "cpa", label: "CPA", f: "usd2", num: true },
    { k: "cpa_index", label: "CPA eff.", idx: true, num: true },
    { k: "signal", label: "Signal", sort: "text" }
  ];
  function boardTable(rows, { compact = false } = {}) {
    if (!rows.length) return empty("No creatives match these filters.");
    const maxSp = Math.max(1, ...rows.map((r) => N(r[s("spend")])));
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${COLS.map((c) => `<th class="${c.num ? "n" : ""}${!compact ? " sortable" : ""}${st.board.sort === c.k ? " on" : ""}" ${compact ? "" : `data-act="sort" data-v="${c.k}"`}>${c.label}${!compact && st.board.sort === c.k ? st.board.dir < 0 ? " \u2193" : " \u2191" : ""}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr data-act="open" data-v="${esc(r[s("ad_key")])}">${COLS.map((c) => cell(c, r, maxSp)).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  function cell(c, r, maxSp) {
    const v = r[s(c.k)];
    if (c.k === "ad_name") {
      return `<td class="cr"><b>${esc(v || r[s("ad_key")])}</b><span><i style="background:${pubColor(r[s("publisher")])}"></i>${esc(r[s("publisher")])} \xB7 ${esc(r[s("campaign")] || "\u2014")}</span></td>`;
    }
    if (c.k === "signal") return `<td><span class="pill ${SIGNALS[v]?.tone || "flat"}" title="${esc(SIGNALS[v]?.hint || "")}">${esc(v)}</span></td>`;
    if (c.idx) return `<td class="n"><span class="idx ${idxTone(v)}">${fmtIdx(v)}</span></td>`;
    if (c.bar) return `<td class="n"><span class="cellbar"><span style="width:${(N(v) / maxSp * 100).toFixed(1)}%"></span></span>${fmt(v, c.f)}</td>`;
    if (c.f) return `<td class="n">${fmt(v, c.f)}</td>`;
    return `<td>${esc(v)}</td>`;
  }
  async function board() {
    const all = await scorecard();
    const B2 = st.board;
    let rows = all.filter((r) => B2.ranked ? N(r[s("impressions")]) >= 1e3 : true);
    if (B2.signal !== "All") rows = rows.filter((r) => r[s("signal")] === B2.signal);
    if (B2.q) {
      const qq = B2.q.toLowerCase();
      rows = rows.filter((r) => [s("ad_name"), s("campaign"), s("ad_key"), s("client"), s("publisher")].some((f) => String(r[f] || "").toLowerCase().includes(qq)));
    }
    const col = COLS.find((c) => c.k === B2.sort);
    rows = [...rows].sort((a, c) => {
      const x = a[s(B2.sort)], y = c[s(B2.sort)];
      if (col?.num) return ((isNum(x) ? Number(x) : -Infinity) - (isNum(y) ? Number(y) : -Infinity)) * B2.dir;
      return String(x || "").localeCompare(String(y || "")) * B2.dir;
    });
    const counts = Object.keys(SIGNALS).map((k) => [k, all.filter((r) => r[s("signal")] === k).length]);
    return `${secHead("\u2605", "Creative leaderboard", "Every creative in the period \xB7 index 100 = peer average (same client \xD7 publisher \xD7 format) \xB7 click a row to open it")}
      <div class="card flush">
        <div class="toolbar">
          <div class="seg sm"><button data-act="sig" data-v="All" class="${B2.signal === "All" ? "on" : ""}">All</button>${counts.map(([k, n2]) => `<button data-act="sig" data-v="${k}" class="${B2.signal === k ? "on" : ""}">${k} <span class="cnt">${n2}</span></button>`).join("")}</div>
          <label class="chk"><input type="checkbox" data-act="ranked" ${B2.ranked ? "checked" : ""}/> Ranked only (\u2265 1,000 impr.)</label>
          <input class="search" data-act="search" placeholder="Search creative, campaign, client\u2026" value="${esc(B2.q)}"/>
          <span class="muted">${rows.length.toLocaleString("en-US")} shown${rows.length > 300 ? " \xB7 first 300" : ""}</span>
        </div>
        ${boardTable(rows.slice(0, 300))}
      </div>`;
  }
  async function creative() {
    if (!st.creative) return picker();
    const key = st.creative;
    const detailF = [
      ...scoreFields,
      s("account"),
      s("ad_group"),
      s("headline"),
      s("body_text"),
      s("landing_url"),
      s("call_to_action"),
      s("creative_type_raw"),
      s("currency_code"),
      s("channel"),
      s("last_active"),
      s("cpm"),
      s("peer_ctr"),
      s("peer_cpm"),
      s("peer_vcr"),
      s("peer_cpa"),
      s("peer_group"),
      s("launch_ctr"),
      s("recent_ctr"),
      s("spend_share_of_peers"),
      s("fair_share")
    ];
    const [one, hist, conv] = await Promise.all([
      q("score", detailF, { filters: { ...filtersFor("score"), [s("ad_key")]: key }, limit: 1 }),
      q(
        "history",
        [b("date_date"), b("total_impressions"), b("total_clicks"), b("total_spend")],
        { filters: { [b("ad_key")]: key }, sorts: [b("date_date")], limit: 3e3 }
      ),
      q(
        "history",
        [
          b("conversion_type_clean"),
          b("is_primary_conversion"),
          b("total_click_through_conversions"),
          b("total_view_through_conversions"),
          b("total_all_conversions"),
          b("total_all_conversion_value")
        ],
        {
          filters: { [b("ad_key")]: key, [DATE_FIELD.history]: PERIODS.find((p) => p.key === st.period).expr, [b("period")]: "Current", [b("conversion_type_clean")]: "-NULL" },
          sorts: [`${b("total_all_conversions")} desc`],
          limit: 200
        }
      )
    ]);
    const r = one[0];
    if (!r) return `${backBar()}<div class="card">${empty("This creative has no delivery in the selected period and filters. Try a longer period.")}</div>`;
    const g = (n2) => r[s(n2)];
    const live = hist.filter((h) => N(h[b("total_impressions")]) > 0);
    const first = live[0]?.[b("date_date")];
    const days = [];
    if (first) {
      const t0 = Date.parse(`${first}T00:00:00Z`);
      for (const h of hist) {
        const day = Math.round((Date.parse(`${h[b("date_date")]}T00:00:00Z`) - t0) / 864e5);
        if (day < 0) continue;
        days.push({ day, date: h[b("date_date")], impr: N(h[b("total_impressions")]), clicks: N(h[b("total_clicks")]), spend: N(h[b("total_spend")]) });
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
    const spend = N(g("spend"));
    const kp = [
      ["Spend", fmt(g("spend"), "usdc"), g("currency_code") || "USD", null],
      ["Impressions", fmt(g("impressions"), "compact"), "delivery rows", null],
      ["CTR", fmt(g("ctr"), "pct2"), `peer ${fmt(g("peer_ctr"), "pct2")}`, g("ctr_index")],
      ["CPM", fmt(g("cpm"), "usd2"), `peer ${fmt(g("peer_cpm"), "usd2")}`, g("cpm_index")],
      ["VCR", fmt(g("vcr"), "pct1"), isNum(g("vcr")) ? `peer ${fmt(g("peer_vcr"), "pct1")}` : "video formats only", g("vcr_index")],
      ["CPA", fmt(g("cpa"), "usd2"), isNum(g("cpa")) ? `peer ${fmt(g("peer_cpa"), "usd2")}` : "no conversions of this type", g("cpa_index")]
    ];
    return `${backBar()}
      <div class="row c-detail">
        <div class="card adcard">
          <div class="ad-kicker"><i style="background:${pubColor(g("publisher"))}"></i>${esc(g("publisher"))} \xB7 ${esc(g("creative_format"))}${g("creative_type_raw") ? ` <span class="muted">(${esc(g("creative_type_raw"))})</span>` : ""}</div>
          <div class="ad-mock ${g("creative_format") === "Video" ? "video" : ""}">
            ${g("creative_format") === "Video" ? '<div class="play">\u25B6</div>' : ""}
            <div class="ad-h">${esc(g("headline") || g("ad_name") || g("ad_key"))}</div>
            ${g("landing_url") ? `<div class="ad-u">${esc(g("landing_url"))}</div>` : ""}
            ${g("body_text") ? `<div class="ad-b">${esc(g("body_text"))}</div>` : ""}
            ${g("call_to_action") ? `<span class="ad-cta">${esc(g("call_to_action"))}</span>` : ""}
          </div>
          <div class="muted small">Preview rebuilt from headline, body, CTA and URL. The table has no image or video URL yet.</div>
        </div>
        <div class="card">
          <div class="card-head"><div><h3>${esc(g("ad_name") || g("ad_key"))}</h3><div class="hint">Ad Key ${esc(g("ad_key"))}</div></div><div class="end"><span class="pill big ${SIGNALS[g("signal")]?.tone}">${esc(g("signal"))}</span></div></div>
          <dl class="attrs">
            ${attr("Client", g("client"))}${attr("Publisher", `${g("publisher")} \xB7 ${g("channel") || g("media_channel") || ""}`)}
            ${attr("Campaign", g("campaign"))}${attr("Ad group", g("ad_group"))}${attr("Account", g("account"))}
            ${attr("Format", g("creative_format"))}${attr("Live", `${longDate(g("first_active"))} \u2013 ${longDate(g("last_active"))} \xB7 ${fmt(g("days_live"), "int")} days`)}
            ${attr("Peer group", `${g("peer_group")} \xB7 ${fmt(g("peer_creatives"), "int")} ranked creatives`)}
            ${attr("Spend share", `${fmt(g("spend_share_of_peers"), "pct1")} of peers (fair share ${fmt(g("fair_share"), "pct1")})`)}
          </dl>
          <div class="sig-why">${esc(SIGNALS[g("signal")]?.hint || "")}</div>
        </div>
      </div>
      <div class="row c6">${kp.map(([l, v, sub, ix]) => `<div class="card kpi mini"><div class="kpi-label">${l}</div><div class="kpi-val">${v}</div><div class="kpi-cmp"><span class="was">${esc(sub)}</span>${isNum(ix) ? `<span class="idx ${idxTone(ix)}">${fmtIdx(ix)}</span>` : ""}</div></div>`).join("")}</div>
      <div class="row c-wide">
        <div class="card"><div class="card-head"><div><h3>Fatigue curve</h3><div class="hint">CTR by days since first impression \xB7 orange: 7-day rolling \xB7 dashed: peer average \xB7 red: 70% of its first-7-day CTR</div></div></div>
          ${days.length > 1 ? fatigueCurve(days, { peer: isNum(g("peer_ctr")) ? Number(g("peer_ctr")) : null, launch }) : empty("Not enough daily history yet.")}</div>
        <div class="card"><div class="card-head"><div><h3>Against its peer group</h3><div class="hint">Same client \xD7 publisher \xD7 format \xB7 100 = peer average \xB7 above 100 is better</div></div></div>
          ${[["CTR index", g("ctr_index")], ["CPM efficiency", g("cpm_index")], ["VCR index", g("vcr_index")], ["CPA efficiency", g("cpa_index")]].map(([l, v]) => `
            <div class="gauge-row"><span>${l}</span>${indexGauge(v)}<b class="idx ${idxTone(v)}">${fmtIdx(v)}</b></div>`).join("")}
          <div class="muted small">Shown only with \u2265 1,000 impressions in the period. Fatigue: CTR now ${fmt(g("recent_ctr"), "pct2")} vs ${fmt(g("launch_ctr"), "pct2")} in its first 7 days.</div>
        </div>
      </div>
      ${secHead(2, "Conversions by conversion type", "Every type the platform reports for this ad, never added together \xB7 click / view split where the platform gives it")}
      <div class="card flush">${convTable(conv, spend)}</div>`;
  }
  const attr = (k, v) => `<dt>${k}</dt><dd>${esc(v || "\u2014")}</dd>`;
  const backBar = () => `<div class="back"><button class="link" data-act="tab" data-v="board">\u2190 Back to leaderboard</button><span class="muted">Same period, filters and conversion rules</span></div>`;
  function convTable(rows, spend) {
    if (!rows.length) return empty("No conversions reported for this creative in the period.");
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Conversion type</th><th class="n">Click-through</th><th class="n">View-through</th><th class="n">Total</th><th class="n">Value</th><th class="n">Cost per</th></tr></thead><tbody>
      ${rows.map((r) => {
      const tot = N(r[b("total_all_conversions")]);
      const prim = r[b("is_primary_conversion")] === "Yes" || r[b("is_primary_conversion")] === true;
      return `<tr class="${st.conv === r[b("conversion_type_clean")] || !st.conv && prim ? "sel" : ""}"><td>${esc(r[b("conversion_type_clean")])}${prim ? ' <span class="pill flat">primary</span>' : ""}</td>
          <td class="n">${fmt(r[b("total_click_through_conversions")], "int")}</td><td class="n">${fmt(r[b("total_view_through_conversions")], "int")}</td>
          <td class="n"><b>${fmt(tot, "int")}</b></td><td class="n">${fmt(r[b("total_all_conversion_value")], "usd0")}</td>
          <td class="n">${tot > 0 && spend > 0 ? fmt(spend / tot, "usd2") : "\u2014"}</td></tr>`;
    }).join("")}</tbody></table></div>`;
  }
  async function picker() {
    const all = await scorecard();
    const top = all.filter((r) => N(r[s("impressions")]) >= 1e3).slice(0, 40);
    return `${secHead("\u2605", "Pick a creative", "Click any creative on the leaderboard, or one of the biggest spenders below")}
      <div class="card flush">${boardTable(top, { compact: true })}</div>`;
  }
  async function bench() {
    const per = BENCH_PERIODS.find((p) => p.key === st.benchPeriod).expr;
    const fields = [fb("creative_format"), fb("publisher"), fb("ctr_index"), fb("vcr_index"), fb("cpm_efficiency"), fb("clients"), fb("creatives"), fb("total_spend")];
    const [rows, sc] = await Promise.all([
      q("bench", fields, { filters: filtersFor("bench", { dateExpr: per, extra: { [fb("is_known_format")]: "Yes" } }), limit: 500 }),
      q("score", scoreFields, { filters: filtersFor("score", { dateExpr: per }), sorts: [`${s("spend")} desc`], limit: 3e3 })
    ]);
    const metric = { ctr: [fb("ctr_index"), "CTR index"], vcr: [fb("vcr_index"), "VCR index"], cpm: [fb("cpm_efficiency"), "CPM efficiency"] }[st.benchMetric];
    const pubs = [...new Set(rows.map((r) => r[fb("publisher")]))].sort();
    const fmts = [...new Set(rows.map((r) => r[fb("creative_format")]))].sort();
    const cellOf = (f, p) => rows.find((r) => r[fb("creative_format")] === f && r[fb("publisher")] === p);
    const heat = (v) => {
      if (!isNum(v)) return "";
      const t = Math.max(-1, Math.min(1, (Number(v) - 100) / 50));
      return t >= 0 ? `background:rgba(255,90,31,${(0.1 + 0.75 * t).toFixed(2)});${t > 0.55 ? "color:#fff" : ""}` : `background:rgba(61,123,217,${(0.08 + 0.4 * -t).toFixed(2)})`;
    };
    const pts = sc.filter((r) => isNum(r[s("ctr_index")]) && N(r[s("spend")]) > 0 && N(r[s("peer_creatives")]) >= 2).map((r) => ({
      key: r[s("ad_key")],
      x: N(r[s("spend_share_index")]),
      y: N(r[s("ctr_index")]),
      r: N(r[s("spend")]),
      label: `${r[s("ad_name")] || r[s("ad_key")]} \xB7 ${r[s("publisher")]} \xB7 ${r[s("creative_format")]}`,
      color: pubColor(r[s("publisher")])
    }));
    const qsum = QUADRANTS.map((qd) => {
      const rs = sc.filter((r) => r[s("budget_quadrant")] === qd.key && N(r[s("peer_creatives")]) >= 2);
      return { ...qd, n: rs.length, spend: rs.reduce((a, r) => a + N(r[s("spend")]), 0) };
    });
    const qtot = qsum.reduce((a, x) => a + x.spend, 0) || 1;
    const league = rows.filter((r) => isNum(r[fb("ctr_index")]) || isNum(r[fb("cpm_efficiency")]));
    const lt = league.reduce((a, r) => a + N(r[fb("total_spend")]), 0) || 1;
    return `
      ${secHead(1, "Format \xD7 publisher heatmap", "Cell = index vs each client's own baseline on that publisher (100 = baseline) \xB7 orange = stronger \xB7 blue = weaker \xB7 grey = too few clients")}
      <div class="card">
        <div class="card-head"><div><h3>${metric[1]} by format and publisher</h3><div class="hint">Actual \xF7 expected at each client \xD7 publisher \xD7 month rate \xB7 shown with \u2265 2 clients and \u2265 10 creatives, so no client can be read off a cell</div></div>
          <div class="end"><div class="seg sm">${[["ctr", "CTR"], ["vcr", "VCR"], ["cpm", "CPM eff."]].map(([k, l]) => `<button data-act="benchMetric" data-v="${k}" class="${st.benchMetric === k ? "on" : ""}">${l}</button>`).join("")}</div></div></div>
        ${rows.length ? `<div class="tbl-wrap"><table class="heat"><thead><tr><th></th>${pubs.map((p) => `<th><i style="background:${pubColor(p)}"></i>${esc(p)}</th>`).join("")}</tr></thead><tbody>
          ${fmts.map((f) => `<tr><th>${esc(f)}</th>${pubs.map((p) => {
      const c = cellOf(f, p);
      if (!c) return '<td class="none">\xB7</td>';
      const v = c[metric[0]];
      return isNum(v) ? `<td style="${heat(v)}" title="${esc(f)} on ${esc(p)}
${metric[1]} ${fmtIdx(v)} \xB7 ${N(c[fb("clients")])} clients \xB7 ${N(c[fb("creatives")])} creatives"><b>${fmtIdx(v)}</b><span>${N(c[fb("clients")])} clients</span></td>` : `<td class="hidden" title="Fewer than 2 clients or 10 creatives">n &lt; 2</td>`;
    }).join("")}</tr>`).join("")}</tbody></table></div>` : empty("No benchmarkable formats in this window.")}
      </div>
      ${secHead(2, "Where to move budget", "Dot = creative (colour = publisher, size = spend) \xB7 x = spend share vs a fair split of its peer group \xB7 y = CTR index \xB7 click a dot to open it")}
      <div class="row c-wide">
        <div class="card">${pts.length ? quadrant(pts) : empty("No ranked creatives with peers in this window.")}</div>
        <div class="card"><div class="card-head"><div><h3>Budget by quadrant</h3><div class="hint">Ranked creatives with at least one peer</div></div></div>
          ${qsum.map((x) => `<div class="qrow ${x.tone}"><div><b>${x.short}</b><span>\u2192 ${x.action}</span></div><div class="qnum"><b>${fmt(x.spend, "usdc")}</b><span>${x.n} creatives \xB7 ${Math.round(x.spend / qtot * 100)}%</span></div><span class="qbar"><span style="width:${(x.spend / qtot * 100).toFixed(1)}%"></span></span></div>`).join("")}
        </div>
      </div>
      ${secHead(3, "Format league table", "One row per publisher \xD7 format \xB7 indices are actual vs expected across clients \xB7 hidden under 2 clients or 10 creatives")}
      <div class="card flush">${league.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th>Format</th><th class="n">Clients</th><th class="n">Creatives</th><th class="n">Spend share</th><th class="n">CTR index</th><th class="n">VCR index</th><th class="n">CPM efficiency</th></tr></thead><tbody>
        ${league.sort((a, c) => N(c[fb("total_spend")]) - N(a[fb("total_spend")])).map((r) => `<tr><td><i class="dotc" style="background:${pubColor(r[fb("publisher")])}"></i>${esc(r[fb("publisher")])}</td><td>${esc(r[fb("creative_format")])}</td>
          <td class="n">${fmt(r[fb("clients")], "int")}</td><td class="n">${fmt(r[fb("creatives")], "int")}</td><td class="n">${fmt(N(r[fb("total_spend")]) / lt, "pct1")}</td>
          <td class="n"><span class="idx ${idxTone(r[fb("ctr_index")])}">${fmtIdx(r[fb("ctr_index")])}</span></td><td class="n"><span class="idx ${idxTone(r[fb("vcr_index")])}">${fmtIdx(r[fb("vcr_index")])}</span></td>
          <td class="n"><span class="idx ${idxTone(r[fb("cpm_efficiency")])}">${fmtIdx(r[fb("cpm_efficiency")])}</span></td></tr>`).join("")}</tbody></table></div>` : empty("Nothing passes the privacy threshold in this window.")}</div>`;
  }
  async function health() {
    const cur2 = { [b("period")]: "Current" };
    const [tot, byPub, fresh] = await Promise.all([
      q(
        "perf",
        [b("share_spend_usd_flagged"), b("share_spend_non_usd"), b("share_spend_unknown_format"), b("share_spend_off_roster"), b("total_spend"), b("spend_all_currencies")],
        { filters: filtersFor("perf", { extra: cur2 }), limit: 1 }
      ),
      q(
        "perf",
        [b("publisher"), b("total_spend"), b("share_spend_usd_flagged"), b("share_spend_unknown_format"), b("share_spend_off_roster")],
        { filters: filtersFor("perf", { extra: cur2 }), sorts: [`${b("total_spend")} desc`], limit: 50 }
      ),
      q("fresh", [fr("publisher"), fr("feed_type"), fr("source"), fr("first_date"), fr("max_date"), fr("days_behind"), fr("rows")], { sorts: [`${fr("days_behind")} desc`], limit: 100 })
    ]);
    const t = tot[0] || {};
    const tiles = [
      ["Spend flagged USD", t[b("share_spend_usd_flagged")], "Currency_Status = USD. The rest is NOT DESCRIBED (Meta, Reddit), counted as USD.", "flat"],
      ["Spend in other currencies", t[b("share_spend_non_usd")], "Left out of every spend number.", N(t[b("share_spend_non_usd")]) > 0.01 ? "bad" : "good"],
      ["Spend with unknown format", t[b("share_spend_unknown_format")], "Creative_Format Unknown / Other: cannot be benchmarked by format.", N(t[b("share_spend_unknown_format")]) > 0.1 ? "warn" : "good"],
      ["Spend not on client roster", t[b("share_spend_off_roster")], "In_Client_Roster = false.", N(t[b("share_spend_off_roster")]) > 0.05 ? "warn" : "good"]
    ];
    return `${secHead(1, "What is in, and left out of, the numbers", "Current period \xB7 same filters as the other tabs")}
      <div class="row c4">${tiles.map(([l, v, d, tn]) => `<div class="card kpi dq ${tn}"><div class="kpi-label">${l}</div><div class="kpi-val">${fmt(v, "pct1")}</div><div class="hint">${d}</div></div>`).join("")}</div>
      <div class="card flush"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th class="n">Spend</th><th class="n">Flagged USD</th><th class="n">Unknown format</th><th class="n">Not on roster</th></tr></thead><tbody>
        ${byPub.map((r) => `<tr><td><i class="dotc" style="background:${pubColor(r[b("publisher")])}"></i>${esc(r[b("publisher")])}</td><td class="n">${fmt(r[b("total_spend")], "usdc")}</td>
          <td class="n">${fmt(r[b("share_spend_usd_flagged")], "pct1")}</td><td class="n">${fmt(r[b("share_spend_unknown_format")], "pct1")}</td><td class="n">${fmt(r[b("share_spend_off_roster")], "pct1")}</td></tr>`).join("")}</tbody></table></div></div>
      ${secHead(2, "Freshest date per feed", "MAX(Date) by publisher and source \xB7 green \u2264 2 days \xB7 amber \u2264 7 \xB7 red = broken feed")}
      <div class="card flush"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Publisher</th><th>Feed</th><th>Source</th><th>First date</th><th>Freshest date</th><th class="n">Days behind</th><th class="n">Rows</th></tr></thead><tbody>
        ${fresh.map((r) => {
      const d = N(r[fr("days_behind")]);
      return `<tr><td><i class="dotc" style="background:${pubColor(r[fr("publisher")])}"></i>${esc(r[fr("publisher")])}</td><td>${esc(r[fr("feed_type")])}</td><td class="muted">${esc(r[fr("source")])}</td>
          <td>${longDate(r[fr("first_date")])}</td><td>${longDate(r[fr("max_date")])}</td><td class="n"><span class="pill ${d <= 2 ? "good" : d <= 7 ? "warn" : "bad"}">${d}d</span></td><td class="n">${fmt(r[fr("rows")], "int")}</td></tr>`;
    }).join("")}</tbody></table></div></div>`;
  }
  const empty = (t) => `<div class="empty">${esc(t)}</div>`;
  async function loadOptions() {
    try {
      const rows = await q(
        "perf",
        [b("client"), b("publisher"), b("media_channel"), b("creative_format"), b("total_spend")],
        { filters: { [b("date_filter")]: "12 months" }, limit: 5e3 }
      );
      const uniq = (f) => [...new Set(rows.map((r) => r[f]).filter(Boolean))].sort();
      opts.clients = uniq(b("client"));
      opts.publishers = uniq(b("publisher"));
      opts.channels = uniq(b("media_channel"));
      opts.formats = uniq(b("creative_format"));
    } catch {
    }
    await loadConvs();
  }
  async function loadConvs() {
    try {
      const f = filtersFor("perf", { extra: { [b("conversion_type_clean")]: "-NULL" } });
      delete f[b("conversion_type_select")];
      const rows = await q("perf", [b("conversion_type_clean"), b("total_all_conversions_cur")], { filters: f, sorts: [`${b("total_all_conversions_cur")} desc`], limit: 300 });
      opts.convs = rows.filter((r) => N(r[b("total_all_conversions_cur")]) > 0).map((r) => r[b("conversion_type_clean")]);
    } catch {
      opts.convs = [];
    }
  }
  el.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t || t.tagName === "SELECT" || t.tagName === "INPUT") return;
    const v = t.dataset.v;
    switch (t.dataset.act) {
      case "tab":
        st.tab = v;
        return render();
      case "period":
        st.period = v;
        loadConvs().then(render);
        return;
      case "benchPeriod":
        st.benchPeriod = v;
        return render();
      case "trend":
        st.trend = v;
        return render();
      case "benchMetric":
        st.benchMetric = v;
        return render();
      case "sig":
        st.board.signal = v;
        return render();
      case "sigjump":
        st.board.signal = v;
        st.board.ranked = v !== "Learning";
        st.tab = "board";
        return render();
      case "sort":
        st.board.dir = st.board.sort === v ? -st.board.dir : -1;
        st.board.sort = v;
        return render();
      case "open":
        st.creative = v;
        st.tab = "creative";
        el.scrollIntoView?.({ block: "start" });
        return render();
      case "theme":
        st.dark = !st.dark;
        return render();
      case "glossary":
        st.glossary = !st.glossary;
        return render();
      case "apply":
        Object.assign(st, pend);
        for (const k of Object.keys(pend)) delete pend[k];
        loadConvs().then(render);
        return;
      case "reset":
        for (const k of Object.keys(pend)) delete pend[k];
        Object.assign(st, { period: "d30", benchPeriod: "d90", client: "", publisher: "", channel: "", format: "", conv: "" });
        loadConvs().then(render);
        return;
      case "lookml":
        return host.openDashboard?.(st.tab === "creative" && st.creative ? `${DASH}?Creative=${encodeURIComponent(st.creative)}` : DASH);
      default:
    }
  });
  el.addEventListener("click", (e) => {
    const dot = e.target.closest("circle.dot");
    if (dot) {
      st.creative = dot.dataset.key;
      st.tab = "creative";
      render();
    }
  });
  el.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.act === "sel" && suite) {
      pend[t.dataset.k] = t.value;
      syncDirty();
      return;
    }
    if (t.dataset.act === "sel") {
      st[t.dataset.k] = t.value;
      if (t.dataset.k !== "conv") loadConvs().then(render);
      else render();
    }
    if (t.dataset.act === "ranked") {
      st.board.ranked = t.checked;
      render();
    }
  });
  if (suite) {
    el.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-tip]");
      if (t) showTip(t);
    });
    el.addEventListener("mouseout", (e) => {
      if (e.target.closest("[data-tip]")) hideTip();
    });
    el.addEventListener("focusin", (e) => {
      const t = e.target.closest("[data-tip]");
      if (t) showTip(t);
    });
    el.addEventListener("focusout", hideTip);
    addEventListener("scroll", hideTip, true);
  }
  let typing;
  el.addEventListener("input", (e) => {
    if (e.target.dataset.act !== "search") return;
    clearTimeout(typing);
    const val = e.target.value;
    typing = setTimeout(async () => {
      st.board.q = val;
      const page = el.querySelector("#page");
      page.innerHTML = await board();
      const box = page.querySelector(".search");
      if (box) {
        box.focus();
        box.setSelectionRange(val.length, val.length);
      }
    }, 220);
  });
  render();
  loadOptions().then(() => render());
}

// src/suite.css
var suite_default = `/* Reporting Suite \xB7 Creative: Checkr Reporting Suite tokens and ss- patterns on top of the Creative app styles.
   Accent #E0582B = this period / emphasis; ink for structure; tints for state. */
.cp.suite {
  --orange: #E0582B; --orange-ink: #BF451C; --orange-wash: #FCEEE8; --accent-bar: #F2A487;
  --ink: #2D2E2F; --ink2: #4A4C4E; --mut: #6E7072; --faint: #9AA0A6; --line: #EBEBEB; --line2: #CFCFCF;
  --bg: #F7F7F7; --card: #FFFFFF; --grey: #9AA0A6; --tip: #2D2E2F;
  --good: #177A41; --good-wash: #E6F4EA; --bad: #C8102E; --bad-wash: #FCE8EB; --warn: #8A5A00; --warn-wash: #FFF4D6;
  --peach: #FFF1E8; --peach-ink: #B54708;
  --radius: 16px;
  --shadow: 0 1px 2px rgba(0, 0, 0, .04), 0 4px 16px rgba(0, 0, 0, .04);
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background:
    radial-gradient(1100px 520px at 100% -10%, rgba(224, 88, 43, .08), transparent 60%),
    radial-gradient(900px 480px at -10% 0%, rgba(242, 164, 135, .10), transparent 60%),
    linear-gradient(180deg, #FFFFFF 0%, #FFF8F4 55%, #FFF1EA 100%);
  background-attachment: fixed;
}
.cp.suite.dark {
  --ink: #F1F1F2; --ink2: #C9CACC; --mut: #9A9DA1; --faint: #7D8287; --line: #3A3B3E; --line2: #4A4B4F;
  --bg: #2C2D30; --card: #232426; --grey: #7D8287; --tip: #F1F1F2;
  --orange: #F3875C; --orange-ink: #F3875C; --orange-wash: rgba(243, 135, 92, .14); --accent-bar: #B5573A;
  --good: #4CC38A; --good-wash: rgba(76, 195, 138, .14); --bad: #FF6B7D; --bad-wash: rgba(255, 107, 125, .14);
  --warn: #F2C14E; --warn-wash: rgba(242, 193, 78, .14); --peach: rgba(243, 135, 92, .12); --peach-ink: #F3875C;
  --shadow: 0 1px 2px rgba(0, 0, 0, .4), 0 6px 18px rgba(0, 0, 0, .25);
  background: radial-gradient(1100px 520px at 100% -10%, rgba(243, 135, 92, .10), transparent 60%), #1B1C1E;
}

/* ---------- shell */
.suite .ss-shell { max-width: 1480px; margin: 0 auto; padding: 18px 18px 28px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.suite .ss-top, .suite .ss-fbar, .suite .card { background: var(--card); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); }
.suite .ss-top { display: flex; align-items: center; gap: 18px; padding: 12px 18px; flex-wrap: wrap; }
.suite .ss-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.suite .ss-logo { width: 34px; height: 34px; color: var(--orange); flex: none; display: grid; place-items: center; }
.suite .ss-logo svg { width: 34px; height: 34px; }
.suite .ss-brand > div { border-left: 1px solid var(--line); padding-left: 12px; min-width: 0; }
.suite .ss-prod { font-size: 17px; font-weight: 700; letter-spacing: -.01em; }
.suite .ss-client { font-size: 11.5px; color: var(--mut); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 360px; }
.suite .ss-tabs { display: flex; gap: 4px; padding: 4px; border-radius: 14px; background: var(--bg); border: 1px solid var(--line); overflow-x: auto; }
.suite .ss-tab { border: 0; background: transparent; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 600; color: var(--ink2) !important; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.suite .ss-tab:hover { color: var(--ink) !important; }
.suite .ss-tab[aria-pressed="true"] { background: var(--card); color: var(--orange-ink) !important; box-shadow: inset 0 -3px 0 var(--orange), inset 0 0 0 1px var(--line); }
.suite .ss-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--orange); display: inline-block; }
.suite .ss-tools { margin-left: auto; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }
.suite .fresh { display: inline-flex; align-items: center; gap: 7px; font-size: 12px; color: var(--ink2); background: var(--good-wash); border-radius: 999px; padding: 5px 11px; border: 0; }
.suite .fresh i { width: 7px; height: 7px; border-radius: 50%; background: #1A7F45; box-shadow: none; }
.suite .fresh.stale { background: var(--warn-wash); } .suite .fresh.stale i { background: #C98A00; box-shadow: none; }
.suite .fresh b { color: var(--ink); }

/* ---------- buttons */
.suite .ss-btn { border: 1px solid var(--line2); background: var(--card); color: var(--ink2) !important; border-radius: 12px; padding: 8px 15px; font-weight: 600; font-size: 13px; }
.suite .ss-btn:hover:not(:disabled) { border-color: var(--ink2); color: var(--ink) !important; }
.suite .ss-btn.primary { background: var(--orange); border-color: transparent; color: #fff !important; }
.suite .ss-btn.primary:hover:not(:disabled) { background: var(--orange-ink); color: #fff !important; }
.suite .ss-btn:disabled { opacity: .45; cursor: not-allowed; }
.suite .ss-btn.ghost { border-color: var(--line); padding: 6px 12px; font-size: 12.5px; }
.suite .ss-btn.sq { padding: 6px 10px; }

/* ---------- filter bar (staged: nothing reloads until Apply) */
.suite .ss-fbar { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; padding: 12px 14px; position: sticky; top: 8px; z-index: 20; }
.suite .ss-pill { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.suite .ss-pill label { font-size: 10.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--mut); display: flex; align-items: center; gap: 5px; }
.suite .ss-pill select { appearance: none; max-width: 220px; border: 1px solid var(--line2); border-radius: 12px; padding: 8px 30px 8px 12px; font: inherit; font-size: 13px; font-weight: 600; color: var(--ink);
  background: var(--card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%236E7072' fill='none' stroke-width='1.6'/%3E%3C/svg%3E") no-repeat right 11px center; text-overflow: ellipsis; }
.suite .ss-pill select:focus-visible { outline: 2px solid var(--orange); outline-offset: 1px; }
.suite .ss-pill.dirty select { border-color: var(--orange); box-shadow: 0 0 0 3px var(--orange-wash); }
.suite .ss-fact { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.suite .ss-unapplied { font-size: 11.5px; color: var(--warn); font-weight: 600; }
.suite .ss-unapplied[hidden] { display: none; }

/* ---------- view header */
.suite .ss-vhead { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; padding: 4px 4px 0; }
.suite .ss-vhead h1 { font-size: 22px; letter-spacing: -.02em; margin: 2px 0; }
.suite .ss-q { color: var(--orange-ink); font-size: 15px; font-weight: 600; }
.suite .ss-scope { margin-left: auto; font-size: 12.5px; color: var(--mut); }
.suite .ss-scope b { color: var(--ink); }

/* ---------- (i) tooltip: one fixed layer, never clipped by cards */
.suite .ss-info { display: inline-grid; place-items: center; width: 15px; height: 15px; border-radius: 50%; font-size: 10px; font-weight: 700; font-style: normal; text-transform: none; letter-spacing: 0; color: var(--orange-ink); background: var(--orange-wash); cursor: help; flex: none; }
.suite .ss-info:focus-visible { outline: 2px solid var(--orange); outline-offset: 2px; }
.suite .ss-tipfloat { position: fixed; z-index: 2147483647; left: 0; top: 0; width: max-content; max-width: min(280px, calc(100vw - 16px)); pointer-events: none; padding: 9px 11px; border-radius: 12px; background: var(--tip); color: var(--card); font-size: 12px; line-height: 1.4; box-shadow: 0 8px 24px rgba(0, 0, 0, .18); }
.suite .ss-tipfloat[hidden] { display: none; }

/* ---------- page + cards */
.suite .page { padding: 0; max-width: none; }
.suite .card { padding: 16px 18px; }
.suite .card.flush { padding: 0; }
.suite .card h3 { font-size: 14.5px; font-weight: 650; }
.suite .sec { margin: 22px 0 10px; }
.suite .sec .num { background: var(--orange-wash); color: var(--orange-ink); border-radius: 8px; }
.suite .sec h2 { font-size: 17px; font-weight: 700; }

/* KPI tiles: ss-kpi look */
.suite .kpi { padding: 14px 16px 0; }
.suite .kpi-top { justify-content: flex-start; align-items: center; gap: 6px; }
.suite .kpi-label { font-size: 13.5px; font-weight: 650; letter-spacing: 0; text-transform: none; color: var(--ink2); }
.suite .kpi-top .ss-info { margin-left: auto; }
.suite .kpi-val { font-size: 27px; font-weight: 750; letter-spacing: -.02em; line-height: 1.15; }
.suite .hero-kpi { border-top: 1px solid var(--line); box-shadow: inset 0 3px 0 var(--orange), var(--shadow); }
.suite .hero-kpi .kpi-val { color: var(--ink); }
.suite .spark { height: 52px; margin: 8px -16px 0; width: calc(100% + 32px); }
.suite .kpi.dq { padding-bottom: 14px; }
.suite .chip { border-radius: 8px; padding: 2px 7px; }
.suite .chip.good { background: var(--good-wash); color: var(--good); }
.suite .chip.bad { background: var(--bad-wash); color: var(--bad); }

/* signal pills (ss-sig) */
.suite .pill { border-radius: 8px; padding: 2px 9px; font-weight: 650; }
.suite .pill.warn { background: var(--peach); color: var(--peach-ink); }
.suite .callout { background: var(--peach); border: 1px solid var(--orange-wash); }

/* controls inside cards: ss-seg (inset accent underline) */
.suite .seg { box-shadow: none; border-radius: 12px; background: var(--bg); padding: 3px; }
.suite .seg button { border-radius: 9px; }
.suite .seg button.on { background: var(--card); color: var(--orange-ink); box-shadow: inset 0 -2px 0 var(--orange), inset 0 0 0 1px var(--line); }
.suite .search { border-radius: 12px; background: var(--card); border-color: var(--line2); }

/* tables: ss-sortb headers */
.suite .tbl th { font-size: 11px; letter-spacing: .05em; background: var(--bg); }
.suite .tbl tbody tr:hover { background: var(--peach); }
.suite .tbl tr.sel td { background: var(--orange-wash); }
.suite .cellbar span { background: var(--accent-bar); }
.suite .heat td { border-radius: 10px; }

.suite .drawer { border-radius: 18px 0 0 18px; }
.suite .back { margin-top: 0; }

@media (max-width: 900px) {
  .suite .ss-shell { padding: 10px; }
  .suite .ss-tabs { width: 100%; }
  .suite .ss-tab { flex: 1; padding: 8px 6px; font-size: 12px; justify-content: center; }
  .suite .ss-pill { flex: 1 1 140px; min-width: 140px; }
  .suite .ss-pill select { max-width: none; width: 100%; }
  .suite .ss-tools { margin-left: 0; }
  .suite .ss-fbar { position: static; }
}
`;

// src/theme.js
applyPalette({
  publishers: {
    "Google Ads": "#2D2E2F",
    LinkedIn: "#3B5BDB",
    Meta: "#7048E8",
    "Microsoft Ads": "#0C8599",
    DV360: "#E8A317",
    "The Trade Desk": "#FF7A59",
    Reddit: "#9AA0A6",
    TikTok: "#D6336C",
    Snapchat: "#74B816"
  },
  formats: {
    "Text / Search": "#2D2E2F",
    Video: "#E0582B",
    "Image / Static": "#3B5BDB",
    "Carousel / Collection": "#7048E8",
    "HTML5 / Rich media": "#0C8599",
    Audio: "#E8A317",
    "Performance Max (mixed)": "#9AA0A6",
    "Other / Unknown": "#D9D9D9"
  }
});
var SUITE_THEME = {
  variant: "suite",
  title: "Reporting Suite \xB7 Creative",
  css: styles_default + suite_default,
  logo: dept_mark_default
};

// src/data-app.js
var ReportingSuiteCreative = class extends DataApp {
  constructor() {
    super();
    this.lookerModel = MODEL;
    this._mounted = false;
  }
  render() {
    return html`<div class="rsc-mount" style="min-height:100vh"></div>`;
  }
  firstUpdated() {
    if (this._mounted) return;
    this._mounted = true;
    const mount = this.querySelector(".rsc-mount");
    const api = {
      run: ({ explore, fields, filters = {}, sorts = [], limit = 500 }) => this.runQuery({
        model: MODEL,
        explore,
        fields,
        filters,
        sorts: sorts.length ? sorts : void 0,
        limit: String(limit)
      })
    };
    try {
      createApp(mount, api, {}, SUITE_THEME);
    } catch (e) {
      mount.innerHTML = `<pre style="font:13px/1.5 system-ui;color:#C8102E;padding:24px">Reporting Suite \xB7 Creative could not start:
${String(e && e.message || e)}</pre>`;
    }
  }
};
var elementName = "reporting-suite-creative";
if (!customElements.get(elementName)) {
  customElements.define(elementName, ReportingSuiteCreative);
}
var data_app_default = ReportingSuiteCreative;
export {
  data_app_default as default
};
