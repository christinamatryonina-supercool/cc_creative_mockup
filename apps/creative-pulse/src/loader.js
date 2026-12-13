// Friendly loading state, shared by DEPT Creative Pulse and Reporting Suite · Creative.
// bootLoader(): painted into the extension root before the Looker host connects (self-contained CSS).
// loaderBlock(): the same message above the skeletons while a tab loads (styled by the app CSS).
import mark from './dept-mark.svg';

export const LOADING_LINES = [
  'Counting impressions across every platform…',
  'Scoring creative fatigue…',
  'Indexing each creative against its peers…',
  'Mapping spend by country and state…',
  'Asking the ad platforms nicely…',
  'Lining up the winners and the budget leaks…',
  'Almost there, thanks for your patience…',
];

const BOOT_CSS = `
.cp-boot{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
  font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#ECEBE8;color:#111;text-align:center;padding:24px}
.cp-boot .cp-mark{width:64px;height:64px;color:#FF5A1F;animation:cp-spin 2.8s cubic-bezier(.6,.05,.3,1) infinite}
.cp-boot .cp-mark svg{width:100%;height:100%;display:block}
.cp-boot h2{margin:6px 0 0;font:900 clamp(22px,3vw,34px)/1.05 "Arial Black",Inter,Arial,sans-serif;letter-spacing:-.02em;text-transform:uppercase}
.cp-boot h2 span{color:#FF5A1F}
.cp-boot p{margin:0;font-size:14px;color:#77726C;min-height:20px;transition:opacity .35s}
.cp-boot .cp-dots{display:flex;gap:6px;margin-top:4px}
.cp-boot .cp-dots i{width:7px;height:7px;border-radius:50%;background:#FF5A1F;opacity:.25;animation:cp-dot 1.2s infinite}
.cp-boot .cp-dots i:nth-child(2){animation-delay:.2s}.cp-boot .cp-dots i:nth-child(3){animation-delay:.4s}
@keyframes cp-spin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(180deg) scale(.88)}100%{transform:rotate(360deg) scale(1)}}
@keyframes cp-dot{0%,100%{opacity:.25}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.cp-boot .cp-mark,.cp-boot .cp-dots i{animation:none}}`;

// Rotate the sub-line inside `node` every 2.5 s; returns a stop function.
export function rotateLines(node, sel = 'p') {
  let i = 0;
  const id = setInterval(() => {
    const p = node.querySelector(sel);
    if (!p || !node.isConnected) { clearInterval(id); return; }
    p.style.opacity = '0';
    setTimeout(() => { i = (i + 1) % LOADING_LINES.length; p.textContent = LOADING_LINES[i]; p.style.opacity = '1'; }, 300);
  }, 2500);
  return () => clearInterval(id);
}

export function bootLoader(root, title = 'Creative Pulse') {
  root.innerHTML = `<style>${BOOT_CSS}</style><div class="cp-boot" role="status" aria-live="polite">
    <span class="cp-mark">${mark}</span>
    <h2>Loading <span>beautiful insights</span><br>for you</h2>
    <p>${LOADING_LINES[0]}</p>
    <div class="cp-dots"><i></i><i></i><i></i></div>
    <small style="color:#9A948D;font-size:12px">${title} · this can take a few seconds, please be patient</small></div>`;
  return rotateLines(root.querySelector('.cp-boot'));
}

export function loaderBlock() {
  return `<div class="loading" role="status" aria-live="polite"><span class="ld-mark">${mark}</span>
    <div><b>Loading beautiful insights for you…</b><p>${LOADING_LINES[0]}</p></div></div>`;
}
