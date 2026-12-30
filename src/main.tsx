import { createRoot } from 'react-dom/client';
import './index.css';

function isDesktopAuthBridgeUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('desktop_auth')) return true;
  try {
    return Boolean(sessionStorage.getItem('hwf_desktop_auth_nonce'));
  } catch {
    return false;
  }
}

const root = createRoot(document.getElementById('root')!);

if (isDesktopAuthBridgeUrl()) {
  void import('./ui/DesktopAuthBridge.tsx').then(({ DesktopAuthBridge }) => {
    root.render(<DesktopAuthBridge />);
  });
} else {
  void import('./App.tsx').then(({ default: App }) => {
    root.render(<App />);
  });
}
