import {
  ChevronRight,
  CircleHelp,
  Download,
  MapPinned,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import InstallAppButton from "../../components/pwa/InstallAppButton.jsx";
import { usePwa } from "../../components/pwa/PwaProvider.jsx";
export default function ProfilePage() {
  const { installed, standalone } = usePwa();
  return (
    <div className="mobile-page">
      <div className="page-heading">
        <span className="eyebrow">TU ESPACIO</span>
        <h1>Perfil</h1>
        <p>Preferencias de esta experiencia demostrativa.</p>
      </div>
      <div className="profile-card">
        <span className="avatar avatar-profile">A</span>
        <div>
          <h2>Usuario de demostración</h2>
          <p>Perfil local · sin autenticación</p>
        </div>
        <span className="profile-tag">Demo</span>
      </div>
      <section className="profile-section">
        <h3>Aplicación</h3>
        <div className="profile-row">
          <span className="profile-row-icon blue">
            <Smartphone />
          </span>
          <span>
            <b>{installed || standalone ? "AquaLink instalada" : "Instala AquaLink"}</b>
            <small>Acceso rápido desde tu dispositivo</small>
          </span>
          <InstallAppButton className="profile-install" />
        </div>
      </section>
      <section className="profile-section">
        <h3>Información</h3>
        <div className="profile-row">
          <span className="profile-row-icon teal">
            <MapPinned />
          </span>
          <span>
            <b>Santo Domingo de los Tsáchilas</b>
            <small>Ubicación del proyecto</small>
          </span>
          <ChevronRight />
        </div>
        <div className="profile-row">
          <span className="profile-row-icon green">
            <ShieldCheck />
          </span>
          <span>
            <b>Privacidad</b>
            <small>La ubicación requiere tu permiso</small>
          </span>
          <ChevronRight />
        </div>
        <div className="profile-row">
          <span className="profile-row-icon coral">
            <CircleHelp />
          </span>
          <span>
            <b>Acerca de AquaLink SD</b>
            <small>Cada gota cuenta, cada entrega importa.</small>
          </span>
          <ChevronRight />
        </div>
      </section>
      <p className="profile-footnote">
        <Download size={15} /> El perfil es una muestra y no protege ni almacena datos de cuenta.
      </p>
    </div>
  );
}
