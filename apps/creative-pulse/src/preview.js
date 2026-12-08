// Local preview with mock data (npm run preview).
import { createApp } from './app.js';
import { mockApi } from './mock.js';

document.body.style.margin = '0';
createApp(document.body, mockApi, { openDashboard: (id) => console.log('open dashboard', id) });
