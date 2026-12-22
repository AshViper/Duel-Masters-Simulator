import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { initOfficialBridge } from './ui/officialBridge';
// オリカの枠の文字（同梱するのでオフラインでも同じ見た目）
import '@fontsource/m-plus-1p/500.css';
import '@fontsource/m-plus-1p/800.css';
import '@fontsource/m-plus-1p/900.css';
import './ui/styles.css';

initOfficialBridge();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
