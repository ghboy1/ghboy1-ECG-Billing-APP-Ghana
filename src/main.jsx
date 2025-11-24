import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Temporary global error overlay to surface any uncaught errors in the browser
// This helps diagnose the blank white screen without opening DevTools.
function ensureStatusOverlay() {
  let el = document.getElementById('app-status-overlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'app-status-overlay';
    el.style.position = 'fixed';
    el.style.right = '12px';
    el.style.top = '12px';
    el.style.zIndex = '99999';
    el.style.background = 'rgba(0,0,0,0.75)';
    el.style.color = '#fff';
    el.style.padding = '8px 12px';
    el.style.borderRadius = '6px';
    el.style.fontFamily = 'system-ui, sans-serif';
    el.style.fontSize = '13px';
    el.style.maxWidth = '320px';
    el.style.boxShadow = '0 6px 18px rgba(0,0,0,0.25)';
    el.innerText = 'App status: booting...';

    // close button
    const close = document.createElement('button');
    close.setAttribute('aria-label', 'close status overlay');
    close.className = 'overlay-close';
    close.innerText = '✕';
    close.style.marginLeft = '8px';
    close.style.background = 'transparent';
    close.style.border = 'none';
    close.style.color = '#fff';
    close.style.cursor = 'pointer';
    close.onclick = () => el.remove();
    // place button visually to the right
    close.style.float = 'right';
    el.appendChild(close);
    document.body.appendChild(el);
  }
  return el;
}

const overlay = ensureStatusOverlay();
const setStatus = (msg) => { overlay.innerText = 'App status: ' + msg; };
const showError = (msg) => {
  overlay.style.background = 'rgba(128,0,0,0.95)';
  overlay.innerText = 'Error: ' + msg;
};

// Dev-only tiny overlay (non-intrusive) - uses Vite's import.meta.env
if (import.meta.env && import.meta.env.DEV) {
  try {
    let devEl = document.getElementById('dev-overlay');
    if (!devEl) {
      devEl = document.createElement('div');
      devEl.id = 'dev-overlay';
      devEl.style.position = 'fixed';
      devEl.style.left = '12px';
      devEl.style.bottom = '12px';
      devEl.style.zIndex = '99999';
      devEl.style.background = 'rgba(0,0,0,0.6)';
      devEl.style.color = '#fff';
      devEl.style.padding = '6px 10px';
      devEl.style.borderRadius = '6px';
      devEl.style.fontFamily = 'system-ui, sans-serif';
      devEl.style.fontSize = '12px';
      devEl.innerText = 'DEV';
      const close = document.createElement('button');
      close.innerText = '✕';
      close.className = 'overlay-close';
      close.style.marginLeft = '8px';
      close.style.background = 'transparent';
      close.style.border = 'none';
      close.style.color = '#fff';
      close.style.cursor = 'pointer';
      close.onclick = () => devEl.remove();
      devEl.appendChild(close);
      document.body.appendChild(devEl);
    }
  } catch (e) {
    // ignore
  }
}

window.addEventListener('error', (ev) => {
  try {
    const m = ev?.error?.message || ev?.message || String(ev);
    console.error('window error', ev);
    showError(m);
  } catch (e) {
    console.error(e);
  }
});

window.addEventListener('unhandledrejection', (ev) => {
  try {
    const reason = ev?.reason;
    const msg = reason?.message || JSON.stringify(reason) || String(reason);
    console.error('unhandledrejection', ev);
    showError('Unhandled promise rejection: ' + msg);
  } catch (e) {
    console.error(e);
  }
});

setStatus('mounting react');
try {
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  setStatus('mounted');
} catch (err) {
  console.error('Error mounting React root', err);
  showError(err?.message || String(err));
}
