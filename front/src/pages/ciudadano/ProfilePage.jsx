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
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
export default function ProfilePage() {
  const { installed, standalone } = usePwa();
  const { user, signOut } = useAuth();
  return (
    <div className="mobile-page">
      <div className="page-heading">
        <span className="eyebrow">TU ESPACIO</span>
        <h1>Perfil</h1>
        <p>Tu cuenta y preferencias de AquaLink SD.</p>
      </div>
      <div className="profile-card">
        <span className="avatar avatar-profile">{(user?.nombre || "A").slice(0, 1).toUpperCase()}</span>
        <div>
          <h2>{user?.nombre || "Modo demostración"}</h2>
          <p>{user ? `${user.correo} · ${user.rol === "PROVEEDOR" ? "Proveedor" : "Ciudadano"}` : "Sin iniciar sesión · se usa el modo demo del backend"}</p>
        </div>
        {user ? <button className="profile-install" onClick={signOut}>Cerrar sesión</button> : <Link className="profile-install" to="/acceso">Acceder</Link>}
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
        <Download size={15} /> Los datos de cuenta provienen de la API. El token de acceso solo se conserva en la sesión actual del navegador.
      </p>
    </div>
  );
}
