// DEPT Creative Questions: Looker extension entry (LookML `application:` dept_creative_questions).
//
// Classic IIFE bundle with the Extension SDK (like Creative Pulse and Reporting Suite · Creative).
// Not the gstatic Data App module: Looker loads a manifest `application:` file as a classic script,
// so an ES module importing the gstatic runtime never connects ("Cannot connect to extension").
import { connectExtensionHost, LookerExtensionSDK } from '@looker/extension-sdk';
import { createApp } from './app.js';
import { MODEL } from './model.js';
import { injectLoaderCss, loaderHTML, startRotator } from './loader.js';

// Very first thing: paint the loading state, before the extension host connects.
const root = document.getElementById('extension-root') || document.body;
document.body.style.margin = '0';
injectLoaderCss();
root.innerHTML = loaderHTML('Loading beautiful insights for you…', { boot: true });
startRotator();

(async () => {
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
    const host = { openDashboard: (id) => extensionSDK.openBrowserWindow(`/dashboards/${id}`, '_blank') };
    root.innerHTML = '';
    createApp(root, api, host);
  } catch (e) {
    root.innerHTML = `<pre style="font:13px/1.5 system-ui;color:#D2452A;padding:24px">DEPT Creative Questions could not start:\n${String((e && e.message) || e)}</pre>`;
  }
})();
