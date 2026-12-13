// Local preview with mock data (npm run preview): the app without the Looker runtime.
import { createApp } from './app.js';
import { mockApi } from './mock.js';
import { injectLoaderCss, loaderHTML, startRotator } from './loader.js';

// Same boot sequence as index.js: loader first, then the app (mock "host connect" delay).
document.body.style.margin = '0';
injectLoaderCss();
document.body.innerHTML = loaderHTML('Loading beautiful insights for you…', { boot: true });
startRotator();
setTimeout(() => { document.body.innerHTML = ''; createApp(document.body, mockApi, {}); }, 900);
