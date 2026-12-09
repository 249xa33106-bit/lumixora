import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.jsx'

import ErrorBoundary from './components/ErrorBoundary.jsx'

console.log("App Version: 1.1.21 - Force Refreshed");

// Register Offline Service Worker for alarms & offline PWA, ensuring immediate update
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        console.log('ServiceWorker registered:', reg.scope);
        reg.update().catch(() => {});
      })
      .catch(err => console.log('ServiceWorker registration error:', err));
  });
}

// Auto-recover from Vite dynamic import chunk mismatch when a new deployment occurs
if (typeof window !== 'undefined') {
  const isChunkErrorMsg = (msg) => {
    const lower = (msg || '').toLowerCase();
    return (
      lower.includes('failed to fetch dynamically imported module') ||
      lower.includes('loading chunk') ||
      lower.includes('unable to preload css') ||
      lower.includes('importing a module script failed')
    );
  };

  const handleChunkMismatch = () => {
    const reloadKey = 'lumixora_chunk_reload_lock';
    const lastReload = sessionStorage.getItem(reloadKey);
    const now = Date.now();
    if (!lastReload || (now - parseInt(lastReload, 10)) > 15000) {
      sessionStorage.setItem(reloadKey, now.toString());
      console.warn('[Deployment Sync] Chunk mismatch detected. Auto-reloading with latest deployment...');
      const doReload = () => window.location.reload();
      if ('caches' in window) {
        caches.keys()
          .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
          .catch(() => {})
          .finally(doReload);
      } else {
        doReload();
      }
    }
  };

  // Do NOT call event.preventDefault() here: preventing default causes Vite's preload helper
  // to resolve the failed dynamic import to `undefined`, triggering `Cannot read properties of undefined (reading 'default')` in Suspense.
  window.addEventListener('vite:preloadError', () => {
    handleChunkMismatch();
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const msg = reason?.message || (typeof reason === 'string' ? reason : '');
    if (isChunkErrorMsg(msg)) {
      event?.preventDefault?.();
      handleChunkMismatch();
    }
  });

  window.addEventListener('error', (event) => {
    if (isChunkErrorMsg(event?.message)) {
      event?.preventDefault?.();
      handleChunkMismatch();
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
