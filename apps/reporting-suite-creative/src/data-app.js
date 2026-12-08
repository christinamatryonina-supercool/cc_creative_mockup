// Reporting Suite · Creative — Looker Data App (gstatic runtime 1.2.0, light DOM).
// Same Creative logic as DEPT Creative Pulse (../../creative-pulse/src), dressed in the
// Checkr Reporting Suite palette and UX: pill tabs, staged filter bar with Apply, (i) tooltips,
// view headers with the question each view answers, light / dark.
//
// Built by build.mjs into ../../extensions/reporting_suite_creative.js (native ES module;
// the gstatic import stays external). Registered in manifest.lkml as reporting_suite_creative.
import { DataApp, html } from 'https://www.gstatic.com/looker-data-apps/versions/1.2.0/data-app.js';
import { createApp } from '../../creative-pulse/src/app.js';
import { MODEL } from '../../creative-pulse/src/model.js';
import { SUITE_THEME } from './theme.js';

class ReportingSuiteCreative extends DataApp {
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
    const mount = this.querySelector('.rsc-mount');
    const api = {
      run: ({ explore, fields, filters = {}, sorts = [], limit = 500 }) => this.runQuery({
        model: MODEL,
        explore,
        fields,
        filters,
        sorts: sorts.length ? sorts : undefined,
        limit: String(limit),
      }),
    };
    try {
      createApp(mount, api, {}, SUITE_THEME);
    } catch (e) {
      mount.innerHTML = `<pre style="font:13px/1.5 system-ui;color:#C8102E;padding:24px">Reporting Suite · Creative could not start:\n${String((e && e.message) || e)}</pre>`;
    }
  }
}

const elementName = 'reporting-suite-creative';
if (!customElements.get(elementName)) {
  customElements.define(elementName, ReportingSuiteCreative);
}
export default ReportingSuiteCreative;
