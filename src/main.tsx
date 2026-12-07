// Where the app starts: finds <div id="root"> in index.html and draws <App /> inside it.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Testing add-ons in the address (?test, ?seed=30 ...) run first, before anything loads. See docs/TESTING.md.
import './dev/devUrl';
import App from './app/App';
import { THEME } from './data/config';
import { applyHarborLight } from './app/harborLight';

// Puts the theme name on the <html> tag, so theme.css can swap colors for it.
document.documentElement.dataset.theme = THEME;
// The harbor light (day or dusk), before the first paint so the page never flashes light first.
applyHarborLight();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
