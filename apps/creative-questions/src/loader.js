// Friendly loading state (Cross-Client Pulse style): a gently pulsing / rotating DEPT asterisk,
// a headline and a sub-line that rotates every 2.5s. Used on boot (before the extension host
// connects) and above the skeletons while a tab loads. Honours prefers-reduced-motion.
import { asterisk } from './logo.js';

export const LINES = [
  'Counting impressions…', 'Scoring creative fatigue…', 'Mapping spend by geo…',
  'Asking the platforms nicely…', 'Almost there — thanks for your patience',
];

const CSS = `
.ld{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:34px 16px 26px;
 font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#111}
.ld.boot{min-height:100vh;background:#ECEBE8;box-sizing:border-box}
.ld-mark{height:64px;width:auto;fill:#FF5A1F;animation:ld-spin 6s linear infinite,ld-pulse 1.8s ease-in-out infinite;transform-origin:50% 50%}
.ld.boot .ld-mark{height:88px}
.ld-title{margin:6px 0 0;font-family:"Arial Black","Helvetica Neue",Inter,Arial,sans-serif;font-weight:900;text-transform:uppercase;
 letter-spacing:-.03em;line-height:1;font-size:clamp(20px,2.6vw,34px);max-width:26ch}
.ld-sub{font-size:13px;color:#77726C;font-weight:600;min-height:18px;transition:opacity .35s}
.ld-sub.fade{opacity:0}
@keyframes ld-spin{to{transform:rotate(360deg)}}
@keyframes ld-pulse{0%,100%{opacity:1}50%{opacity:.55}}
@media (prefers-reduced-motion: reduce){.ld-mark{animation:none}.ld-sub{transition:none}}
`;

export function injectLoaderCss() {
  if (document.getElementById('dept-cq-loader-css')) return;
  const tag = document.createElement('style');
  tag.id = 'dept-cq-loader-css';
  tag.textContent = CSS;
  document.head.appendChild(tag);
}

export function loaderHTML(title = 'Loading beautiful insights for you…', { boot = false } = {}) {
  return `<div class="ld ${boot ? 'boot' : ''}" role="status" aria-live="polite">${asterisk('ld-mark')}
    <p class="ld-title">${title}</p><span class="ld-sub">${LINES[tick % LINES.length]}</span></div>`;
}

// One shared rotator for every loader on the page.
let tick = 0;
let timer = null;
export function startRotator() {
  if (timer) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  timer = setInterval(() => {
    tick += 1;
    document.querySelectorAll('.ld-sub').forEach((el) => {
      if (reduce) { el.textContent = LINES[tick % LINES.length]; return; }
      el.classList.add('fade');
      setTimeout(() => { el.textContent = LINES[tick % LINES.length]; el.classList.remove('fade'); }, 350);
    });
  }, 2500);
}
