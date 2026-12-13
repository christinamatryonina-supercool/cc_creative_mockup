// Local preview with mock data (npm run preview).
import { createApp } from './app.js';
import { mockApi } from './mock.js';

import { bootLoader } from './loader.js';

document.body.style.margin = '0';
// Show the boot screen for a moment, as in Looker while the host connects.
const stopBoot = bootLoader(document.body, 'DEPT Creative Pulse');
setTimeout(() => {
  stopBoot();
  createApp(document.body, mockApi, { openDashboard: (id) => console.log('open dashboard', id) });
}, 1800);
