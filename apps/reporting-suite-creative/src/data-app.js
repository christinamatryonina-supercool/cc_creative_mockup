// Reporting Suite · Creative — Looker extension entry (LookML `application:` reporting_suite_creative).
//
// Why not the gstatic Data App module: Looker loads a manifest `application:` file as a classic script,
// so an ES module that imports the gstatic runtime never connects ("Cannot connect to extension").
// The Checkr Reporting Suite solves that by bundling the runtime + Extension SDK into one IIFE
// (build_extension.py); this app needs no runtime, so it connects with the Extension SDK directly,
// like DEPT Creative Pulse, and keeps the Checkr Reporting Suite look and UX (theme.js, suite.css).
import { bootLoader } from '../../creative-pulse/src/loader.js';
import { connectExtensionHost, LookerExtensionSDK } from '@looker/extension-sdk';
import { createApp } from '../../creative-pulse/src/app.js';
import { MODEL } from '../../creative-pulse/src/model.js';
import { SUITE_THEME } from './theme.js';

(async () => {
  document.body.style.margin = '0';
  const root = document.getElementById('extension-root') || document.body;
  const stopBoot = bootLoader(root, 'Reporting Suite · Creative');
  try {
    const extensionSDK = await connectExtensionHost();
    const sdk = LookerExtensionSDK.createClient(extensionSDK);
    const api = {
      async run({ explore, fields, filters = {}, sorts = [], limit = 500 }) {
        return sdk.ok(sdk.run_inline_query({
          result_format: 'json',
          body: { model: MODEL, view: explore, fields, filters, sorts, limit: String(limit) },
        }));
      },
    };
    const host = {
      openDashboard: (id) => extensionSDK.openBrowserWindow(`/dashboards/${id}`, '_blank'),
    };
    stopBoot();
    createApp(root, api, host, SUITE_THEME);
  } catch (e) {
    stopBoot();
    root.innerHTML = `<pre style="font:13px/1.5 system-ui;color:#C8102E;padding:24px">Reporting Suite · Creative could not start:\n${String((e && e.message) || e)}</pre>`;
  }
})();
