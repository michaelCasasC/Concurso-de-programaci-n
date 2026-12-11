import { useState } from "react";
import { ArrowLeft, Droplets, KeyRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function AccessPage() {
  const { user, signIn, signUp, signOut, checkingSession } = useAuth();
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState({ nombre: "", correo: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const sessionUser = registering
        ? await signUp(form.nombre.trim(), form.correo.trim(), form.password)
        : await signIn(form.correo.trim(), form.password);
      navigate(sessionUser.rol === "PROVEEDOR" ? "/proveedor" : "/ciudadano", { replace: true });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  if (checkingSession) return <main className="mobile-page"><p className="notice">Verificando sesión…</p></main>;
  if (user) return <main className="mobile-page access-page"><Link to="/" className="back-link"><ArrowLeft size={17} /> Volver al inicio</Link><section className="panel access-panel"><span className="step-icon"><KeyRound /></span><span className="eyebrow">SESIÓN ACTIVA</span><h1>Hola, {user.nombre}</h1><p>Ingresaste como {user.rol === "PROVEEDOR" ? "proveedor" : "ciudadano"}.</p><div className="access-actions">{user.rol === "PROVEEDOR" && <Link className="button button-primary" to="/proveedor">Abrir portal proveedor</Link>}<Link className="button button-secondary" to="/ciudadano">Abrir portal ciudadano</Link><button className="button button-secondary" onClick={() => { signOut(); navigate("/", { replace: true }); }}>Cerrar sesión</button></div></section></main>;
  return <main className="mobile-page access-page"><Link to="/" className="back-link"><ArrowLeft size={17} /> Volver al inicio</Link><section className="panel access-panel"><span className="access-logo"><Droplets size={22} /></span><span className="eyebrow">AQUALINK SD</span><h1>{registering ? "Crea tu cuenta ciudadana" : "Accede a tu cuenta"}</h1><p>{registering ? "Regístrate para gestionar tus solicitudes." : "Ingresa para consultar tus pedidos y las funciones de proveedor."}</p><form className="request-form" onSubmit={submit}>{registering && <label>Nombre<input required minLength="2" maxLength="80" autoComplete="name" value={form.nombre} onChange={update("nombre")} /></label>}<label>Correo electrónico<input required type="email" maxLength="254" autoComplete="email" value={form.correo} onChange={update("correo")} /></label><label>Contraseña<input required type="password" minLength={registering ? 8 : 1} maxLength="128" autoComplete={registering ? "new-password" : "current-password"} value={form.password} onChange={update("password")} /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary button-full" disabled={busy}>{busy ? "Procesando…" : registering ? "Crear cuenta" : "Iniciar sesión"}</button></form><button className="text-button access-toggle" onClick={() => { setError(""); setRegistering(!registering); }}>{registering ? "Ya tengo cuenta · Iniciar sesión" : "¿No tienes cuenta? Regístrate como ciudadano"}</button><p className="form-disclaimer">En modo demo puedes usar la aplicación sin iniciar sesión. El proveedor requiere una cuenta de proveedor.</p></section></main>;
}
