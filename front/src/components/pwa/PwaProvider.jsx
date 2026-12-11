import { createContext, useContext, useEffect, useState } from 'react';
import { useNetwork } from '../../hooks/useNetwork.js';
const PwaContext = createContext({ installApp: null, canInstall: false, installed: false, standalone: false });
export const usePwa = () => useContext(PwaContext);
export function PwaProvider({ children }) {
  const native = import.meta.env.MODE === 'android';
  const [install, setInstall] = useState(null); const [installed, setInstalled] = useState(false); const [update, setUpdate] = useState(null);
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; const online = useNetwork();
  useEffect(() => { const prompt = (event) => { event.preventDefault(); setInstall(event); }; const done = () => { setInstalled(true); setInstall(null); }; window.addEventListener('beforeinstallprompt', prompt); window.addEventListener('appinstalled', done); return () => { window.removeEventListener('beforeinstallprompt', prompt); window.removeEventListener('appinstalled', done); }; }, []);
  useEffect(() => {
    if (native || !('serviceWorker' in navigator) || !import.meta.env.PROD) return;
    navigator.serviceWorker.register('/sw.js').then((registration) => {
      if (registration.waiting) setUpdate(registration.waiting);
      registration.addEventListener('updatefound', () => { const worker = registration.installing; worker?.addEventListener('statechange', () => { if (worker.state === 'installed' && navigator.serviceWorker.controller) setUpdate(worker); }); });
    }).catch(() => {});
  }, []);
  const installApp = async () => { if (!install) return null; await install.prompt(); const result = await install.userChoice; setInstall(null); return result.outcome; };
  const refresh = () => { update?.postMessage({ type: 'SKIP_WAITING' }); window.location.reload(); };
  return <PwaContext.Provider value={{ installApp, canInstall: Boolean(install), installed, standalone, native }}>{children}{!online && <div className="connection-banner" role="status">Estás sin conexión. La interfaz guardada está disponible; las solicitudes requieren internet.</div>}{update && <div className="update-banner" role="status">Hay una actualización lista. <button onClick={refresh}>Actualizar</button></div>}</PwaContext.Provider>;
}
