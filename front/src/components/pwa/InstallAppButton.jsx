import { Download } from 'lucide-react';
import { useState } from 'react';
import { usePwa } from './PwaProvider.jsx';
export default function InstallAppButton({ className = 'button button-secondary' }) {
  const { canInstall, installed, standalone, native, installApp } = usePwa();
  const [showHelp, setShowHelp] = useState(false);
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.navigator.standalone;
  if (installed || standalone || native) return null;
  const instructions = ios
    ? 'En Safari, toca Compartir y elige “Añadir a pantalla de inicio”.'
    : 'Abre el menú del navegador y busca “Instalar aplicación” o “Instalar AquaLink”. La opción aparece cuando el navegador considera que la PWA está lista.';
  return <><button className={className} onClick={canInstall ? installApp : () => setShowHelp(true)}><Download size={17} /> Instalar aplicación</button>{showHelp && <div className="modal-backdrop" role="presentation" onClick={() => setShowHelp(false)}><section className="install-dialog" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(event) => event.stopPropagation()}><button className="dialog-close" onClick={() => setShowHelp(false)} aria-label="Cerrar">×</button><span className="step-icon"><Download /></span><h2 id="install-title">Instalar AquaLink</h2><p>{instructions}</p><button className="button button-primary" onClick={() => setShowHelp(false)}>Entendido</button></section></div>}</>;
}
