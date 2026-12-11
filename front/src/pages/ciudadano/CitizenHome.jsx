import { useEffect, useState } from "react";
import { ArrowRight, Clock3, Droplets, MapPinned, Plus, Truck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge.jsx";
import { DEMO_REQUESTS, number } from "../../utils/format.js";
import { getRequests } from "../../services/api.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
export default function CitizenHome() {
  const [requests, setRequests] = useState(null);
  const [demo, setDemo] = useState(false);
  const { user } = useAuth();
  useEffect(() => {
    getRequests().then((data) => setRequests(Array.isArray(data) ? data : [])).catch(() => { setRequests(DEMO_REQUESTS); setDemo(true); });
  }, []);
  const current = requests?.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))[0];
  const progress = { PENDIENTE: 15, AGRUPADA: 38, CONFIRMADA: 58, EN_CAMINO: 82, ENTREGADA: 100 }[current?.estado] ?? 0;
  return (
    <div className="mobile-page">
      <div className="greeting-row">
        <div>
          <p className="eyebrow">AQUALINK · SANTO DOMINGO</p>
          <h1>
            Hola, {user?.nombre || "comunidad"}
          </h1>
          <p className="muted">¿En qué podemos ayudarte hoy?</p>
        </div>
        <span className="avatar avatar-large">A</span>
      </div>
      <section className="citizen-hero-card">
        <div className="citizen-hero-copy">
          <span className="pill pill-light">
            <span className="live-dot" /> Coordinación local
          </span>
          <h2>Haz que tu pedido cuente.</h2>
          <p>Registra tu necesidad de agua y mantente al tanto de tu entrega.</p>
          <Link to="/ciudadano/solicitar" className="button button-white">
            Solicitar agua <ArrowRight size={17} />
          </Link>
        </div>
        <div className="citizen-drop">
          <Droplets size={96} />
        </div>
      </section>
      <div className="section-title-row">
        <div>
          <span className="eyebrow">RESUMEN</span>
          <h2>Tu actividad</h2>
        </div>
        <Link className="small-link" to="/ciudadano/pedidos">
          Ver pedidos <ArrowRight size={14} />
        </Link>
      </div>
      {current ? (
      <article className="order-card">
        <div className="order-card-top">
          <div className="order-symbol">
            <Droplets size={19} />
          </div>
          <StatusBadge status={current.estado} />
        </div>
        <h3>Pedido de agua · {current.sector}</h3>
        <div className="order-meta">
          <span>
            <Droplets size={15} /> {number(current.litros)} litros
          </span>
          <span>
            <Clock3 size={15} /> Actualizado hoy
          </span>
        </div>
        <div className="progress-track">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="order-card-bottom">
          <span>{current.estado === "ENTREGADA" ? "Entrega completada" : current.estado === "EN_CAMINO" ? "El tanquero está en camino" : "Seguimiento del pedido"}</span>
          <Link to="/ciudadano/pedidos">Ver detalle</Link>
        </div>
        {demo && <p className="demo-label">Ejemplo demostrativo · no es un pedido real</p>}
      </article>
      ) : (
        <article className="order-card">
          <h3>{requests === null ? "Consultando tus pedidos…" : "Todavía no tienes solicitudes"}</h3>
          <p className="muted">Cuando registres una solicitud aparecerá aquí.</p>
          <Link className="small-link" to="/ciudadano/solicitar">Crear solicitud <ArrowRight size={14} /></Link>
        </article>
      )}
      <div className="quick-grid">
        <Link to="/ciudadano/mapa">
          <span className="quick-icon">
            <MapPinned />
          </span>
          <b>Explorar mapa</b>
          <small>Explora puntos en el mapa</small>
        </Link>
        <Link to="/ciudadano/pedidos">
          <span className="quick-icon aqua">
            <Truck />
          </span>
          <b>Mis pedidos</b>
          <small>Consulta los estados</small>
        </Link>
        <Link to="/ahorro">
          <span className="quick-icon green">
            <Users />
          </span>
          <b>Simular ahorro</b>
          <small>Prueba escenarios</small>
        </Link>
        <Link to="/ciudadano/solicitar">
          <span className="quick-icon coral">
            <Plus />
          </span>
          <b>Nueva solicitud</b>
          <small>Registra tu ubicación</small>
        </Link>
      </div>
      <div className="info-note">
        <span className="info-dot" />
        <p>
          {demo ? "El servidor no respondió. Esta vista muestra ejemplos ficticios; no corresponden a pedidos reales." : "Tus pedidos se consultan desde la API. Una solicitud nueva requiere conexión."}
        </p>
      </div>
    </div>
  );
}
