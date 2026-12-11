import { NavLink, Outlet, Link, Navigate } from "react-router-dom";
import {
  Activity,
  CircleUserRound,
  ClipboardList,
  House,
  MapPinned,
  Menu,
  Plus,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";
import Brand from "../components/Brand.jsx";
import InstallAppButton from "../components/pwa/InstallAppButton.jsx";
import { ApiConnectionBadge } from "../components/pwa/PwaProvider.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

const citizenLinks = [
  { to: "/ciudadano", label: "Inicio", icon: House, end: true },
  { to: "/ciudadano/mapa", label: "Mapa", icon: MapPinned },
  { to: "/ciudadano/solicitar", label: "Solicitar", icon: Plus },
  { to: "/ciudadano/pedidos", label: "Mis pedidos", icon: ClipboardList },
  { to: "/ciudadano/perfil", label: "Perfil", icon: CircleUserRound },
];
function AuthControl({ compact = false }) {
  const { user, signOut } = useAuth();
  if (!user) return <Link to="/acceso" className="button button-secondary access-nav">Acceder</Link>;
  return <span className={`session-control ${compact ? "session-compact" : ""}`}><span className="session-user">{user.nombre}</span><button className="text-button" onClick={signOut}>Salir</button></span>;
}
export function SiteLayout() {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <nav className="desktop-nav">
            <a href="/#como-funciona">Cómo funciona</a>
            <Link to="/ahorro">Simulador de ahorro</Link>
            <Link to="/descargar">Instalar AquaLink</Link>
            <Link to="/proveedor">Portal proveedor</Link>
          </nav>
          <ApiConnectionBadge />
          <AuthControl />
          <InstallAppButton />
        </div>
      </header>
      <Outlet />
    </>
  );
}
export function CitizenLayout() {
  const [open, setOpen] = useState(false);
  const { user, checkingSession } = useAuth();
  if (checkingSession) return <main className="mobile-page"><p className="notice">Verificando sesión…</p></main>;
  if (user?.rol === "PROVEEDOR") return <Navigate to="/proveedor" replace />;
  return (
    <div className="app-shell">
      <header className="mobile-header">
        <button
          className="icon-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
        >
          {open ? <X /> : <Menu />}
        </button>
        <Brand />
        <Link to="/ciudadano/perfil" className="avatar" aria-label="Abrir perfil">
          {(user?.nombre || "A").slice(0, 1).toUpperCase()}
        </Link>
      </header>
      {open && (
        <nav className="mobile-menu">
          {citizenLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          <InstallAppButton />
        </nav>
      )}
      <main className="citizen-content">
        <Outlet />
      </main>
      <nav className="bottom-nav">
        {citizenLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
const providerLinks = [
  { to: "/proveedor", label: "Resumen", icon: Activity, end: true },
  { to: "/proveedor/pedidos", label: "Pedidos y grupos", icon: ClipboardList },
];
export function ProviderLayout() {
  const { user, checkingSession } = useAuth();
  if (checkingSession) return <main className="mobile-page"><p className="notice">Verificando sesión…</p></main>;
  if (user?.rol === "CIUDADANO") return <Navigate to="/ciudadano" replace />;
  return (
    <div className="provider-shell">
      <aside className="provider-sidebar">
        <Brand light />
        <p className="eyebrow sidebar-label">OPERACIONES</p>
        <nav>
          {providerLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="provider-online">
            <i />
            Modo demostración disponible
          </span>
          <Link to="/" className="sidebar-back">
            ← Volver al inicio
          </Link>
        </div>
      </aside>
      <main className="provider-main">
        <header className="provider-topbar">
          <div>
            <p className="eyebrow">AQUALINK SD</p>
            <strong>Panel del proveedor</strong>
          </div>
          <ApiConnectionBadge />
          <AuthControl compact />
        </header>
        <Outlet />
      </main>
    </div>
  );
}
