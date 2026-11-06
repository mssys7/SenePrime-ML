import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Ensure window.fetch has both a getter and setter for third-party browser extension compatibility
try {
  let originalFetch = window.fetch ? window.fetch.bind(window) : undefined;
  Object.defineProperty(window, 'fetch', {
    get() {
      return originalFetch;
    },
    set(val) {
      originalFetch = val;
    },
    configurable: true,
    enumerable: true
  });
} catch {
  // Ignored if already set
}

// Enregistrement automatique du Service Worker PWA
registerSW({ immediate: true });

// In main.tsx (module root before React render)
(window as any).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};
const origError = console.error;
console.error = (...args: unknown[]) => {
  origError.apply(console, args);
  const msg = args.map((a) => String(a)).join(' ');
  if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

createRoot(document.getElementById('root')!).render(<App />);
