import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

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
