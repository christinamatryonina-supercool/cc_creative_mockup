// Local preview with mock data (npm run preview): the app without the Looker runtime.
import { createApp } from '../../creative-pulse/src/app.js';
import { mockApi } from '../../creative-pulse/src/mock.js';
import { SUITE_THEME } from './theme.js';

document.body.style.margin = '0';
createApp(document.body, mockApi, {}, SUITE_THEME);
