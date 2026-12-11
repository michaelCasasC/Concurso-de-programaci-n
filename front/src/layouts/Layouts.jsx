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
  const initials = user.nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <span className={`session-control ${compact ? "session-compact" : ""}`}>
      <span className="session-avatar" aria-hidden="true">{initials}</span>
      <span className="session-user">{user.nombre}</span>
      <button className="session-signout" type="button" onClick={signOut}>Salir</button>
    </span>
  );
}
function PublicLinks({ onNavigate, mobile = false }) {
  return (
    <nav className={mobile ? "site-mobile-links" : "desktop-nav"} aria-label="Navegación principal">
      <Link to="/#como-funciona" onClick={onNavigate}>Cómo funciona</Link>
      <Link to="/ahorro" onClick={onNavigate}>Simulador de ahorro</Link>
      <Link to="/descargar" onClick={onNavigate}>Instalar AquaFast</Link>
      <Link to="/proveedor" onClick={onNavigate}>Portal proveedor</Link>
    </nav>
  );
}
export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Brand />
          <PublicLinks />
          <div className="header-actions">
            <AuthControl />
            <InstallAppButton className="button button-secondary header-install" />
          </div>
          <button
            className="site-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Cerrar men?" : "Abrir men?"}
            aria-expanded={menuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="site-mobile-menu" id="site-mobile-menu">
            <PublicLinks mobile onNavigate={() => setMenuOpen(false)} />
            <div className="site-mobile-actions">
              <ApiConnectionBadge />
              <AuthControl />
              <InstallAppButton className="button button-secondary" />
            </div>
          </div>
        )}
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
      <aside className="citizen-sidebar">
        <Brand light />
        <p className="citizen-sidebar-label">TU CUENTA</p>
        <nav aria-label="Navegación ciudadana">
          {citizenLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="citizen-sidebar-bottom">
          <span>{user?.nombre || "Modo demostración"}</span>
          <InstallAppButton className="button button-secondary" />
          <Link to="/" className="sidebar-back">Volver al inicio</Link>
        </div>
      </aside>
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
            <p className="eyebrow">AQUAFAST SD</p>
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
