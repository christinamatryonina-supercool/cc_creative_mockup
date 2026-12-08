// Reporting Suite palette (Checkr Reporting Suite BRAND tokens) applied to the Creative app.
import baseCss from '../../creative-pulse/src/styles.css';
import mark from '../../creative-pulse/src/dept-mark.svg';
import { applyPalette } from '../../creative-pulse/src/model.js';
import suiteCss from './suite.css';

// Checkr chart palette: ink, blue, coral, violet, teal, amber, grey (+ two extensions for long tails).
applyPalette({
  publishers: {
    'Google Ads': '#2D2E2F', LinkedIn: '#3B5BDB', Meta: '#7048E8', 'Microsoft Ads': '#0C8599',
    DV360: '#E8A317', 'The Trade Desk': '#FF7A59', Reddit: '#9AA0A6', TikTok: '#D6336C', Snapchat: '#74B816',
  },
  formats: {
    'Text / Search': '#2D2E2F', Video: '#E0582B', 'Image / Static': '#3B5BDB', 'Carousel / Collection': '#7048E8',
    'HTML5 / Rich media': '#0C8599', Audio: '#E8A317', 'Performance Max (mixed)': '#9AA0A6', 'Other / Unknown': '#D9D9D9',
  },
});

export const SUITE_THEME = {
  variant: 'suite',
  title: 'Reporting Suite · Creative',
  css: baseCss + suiteCss,
  logo: mark,
};
