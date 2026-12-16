import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import 'vanilla-cookieconsent/dist/cookieconsent.css';
import './styles.css';
import { createAnalytics } from './lib/analytics.js';
import { setupConsent } from './lib/consent.js';
import { CONSOLE_HINT } from './lib/hiddenBug.js';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// The published page comes prerendered (spec 02): React takes over that HTML instead of redrawing it.
// In development (npm run dev) #root is empty and React draws it.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

// Spec 03: cookie banner; Google Analytics loads only after the visitor accepts it.
setupConsent({ analytics: createAnalytics() });

// Spec 09: a hint for curious QA and developers who open the console.
// eslint-disable-next-line no-console -- intentional, visible hint (spec 09)
console.info(CONSOLE_HINT);
