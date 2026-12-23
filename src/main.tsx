import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import {steadyHeights} from './lib/steady';
import './index.css';

steadyHeights();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
