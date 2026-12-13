// Looker extension entry: connect to the host, run queries through the core API, mount the app.
import { bootLoader } from './loader.js';
import { connectExtensionHost, LookerExtensionSDK } from '@looker/extension-sdk';
import { MODEL } from './model.js';
import { createApp } from './app.js';

(async () => {
  document.body.style.margin = '0';
  const root = document.getElementById('extension-root') || document.body;
  const stopBoot = bootLoader(root, 'DEPT Creative Pulse');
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
    createApp(root, api, host);
  } catch (e) {
    stopBoot();
    root.innerHTML = `<pre style="font:13px/1.5 system-ui;color:#D2452A;padding:24px">DEPT Creative Pulse could not start:\n${String(e && e.message || e)}</pre>`;
  }
})();
