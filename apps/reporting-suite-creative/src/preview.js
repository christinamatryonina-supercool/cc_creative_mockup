// Local preview with mock data (npm run preview): the app without the Looker runtime.
import { createApp } from '../../creative-pulse/src/app.js';
import { mockApi } from '../../creative-pulse/src/mock.js';
import { SUITE_THEME } from './theme.js';

import { bootLoader } from '../../creative-pulse/src/loader.js';

document.body.style.margin = '0';
// Show the boot screen for a moment, as in Looker while the host connects.
const stopBoot = bootLoader(document.body, 'Reporting Suite · Creative');
setTimeout(() => {
  stopBoot();
  createApp(document.body, mockApi, {}, SUITE_THEME);
}, 1800);
