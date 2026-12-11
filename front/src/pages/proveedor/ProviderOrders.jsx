import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Droplets, MapPin, RefreshCw, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import Loading from "../../components/Loading.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import {
  generateGroups,
  getGroups,
  getProviders,
  getRequests,
  updateGroupStatus,
} from "../../services/api.js";
import { money, number } from "../../utils/format.js";

const DEMO_PROVIDERS = [
  { id: 1, nombre: "Proveedor de muestra", capacidadLitros: 10000, costoPorViaje: 40, disponible: true },
];
const DEMO_GROUPS = [
  { id: "G-01", sector: "Los Rosales", proveedorId: 1, capacidad: 10000, litrosTotales: 7600, costoTotal: 40, costoIndividualReferencia: 64, ahorroEstimado: 24, estado: "DISPONIBLE", solicitudes: 4 },
];

export default function ProviderOrders() {
  const { user } = useAuth();
  const [providers, setProviders] = useState(DEMO_PROVIDERS);
  const [groups, setGroups] = useState(null);
  const [pendingRequests, setPendingRequests] = useState(null);
  const [providerId, setProviderId] = useState("1");
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [providerData, groupData, requestData] = await Promise.all([
        getProviders(),
        getGroups(),
        getRequests(),
      ]);
      const availableProviders = Array.isArray(providerData) ? providerData : [];
      const requests = Array.isArray(requestData) ? requestData : [];
      setProviders(availableProviders);
      setGroups(Array.isArray(groupData) ? groupData : []);
      setPendingRequests(
        requests.filter((request) => request.estado === "PENDIENTE" && !request.grupoId),
      );
      const selected = user?.rol === "PROVEEDOR"
        ? availableProviders.find((item) => String(item.usuarioId) === String(user.id))
        : availableProviders.find((item) => item.disponible) || availableProviders[0];
      setProviderId(selected ? String(selected.id) : "");
      setDemo(false);
      if (user?.rol === "PROVEEDOR" && !selected) {
        setError("Esta cuenta no tiene un perfil de proveedor disponible.");
      }
    } catch (reason) {
      setGroups(DEMO_GROUPS);
      setPendingRequests([]);
      setDemo(true);
      setError(reason.message);
    }
  }, [user?.id, user?.rol]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === "visible") load(); };
    const interval = window.setInterval(refresh, 20000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, [load]);
  const wrongRole = Boolean(user && user.rol !== "PROVEEDOR");

  const generate = async () => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await generateGroups(Number(providerId));
      const generatedCount = result?.gruposGenerados?.length;
      setNotice(generatedCount === 0
        ? "La API revisó las solicitudes; por ahora no encontró un grupo compatible."
        : "El backend creó los grupos. Se actualizaron los pedidos y la capacidad del proveedor.");
      await load();
    } catch (reason) {
      setError(`${reason.message} No se crearon grupos.`);
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (group, status) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await updateGroupStatus(group.id, status);
      setNotice("El backend confirmó el cambio de estado.");
      await load();
    } catch (reason) {
      setError(`${reason.message} El estado no se actualizó.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dashboard-content provider-orders-page">
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">COORDINACIÓN</span>
          <h1>Pedidos y solicitudes</h1>
          <p>Consulta los pedidos ciudadanos, agrúpalos y coordina la entrega.</p>
        </div>
        <button className="button button-secondary" onClick={load} disabled={busy}>
          <RefreshCw size={16} /> Actualizar
        </button>
      </div>

      {demo && <div className="demo-banner">No se pudieron cargar los datos del backend. Los grupos visibles son ejemplos ficticios y las acciones están deshabilitadas.{error && ` ${error}`}</div>}
      {wrongRole && <div className="form-error" role="alert">El portal proveedor requiere una cuenta de proveedor. <Link to="/acceso">Cambiar cuenta</Link></div>}
      {!demo && error && <div className="form-error" role="alert"><AlertCircle size={17} />{error}</div>}
      {notice && <div className="form-success" role="status"><CheckCircle2 size={17} />{notice}</div>}

      <section className="panel generate-panel">
        <div>
          <span className="eyebrow">AGRUPACIÓN COLECTIVA</span>
          <h2>Coordina solicitudes cercanas</h2>
          <p>La API distribuye pedidos según sector, distancia y capacidad del tanquero.</p>
        </div>
        <div className="generate-controls">
          <select value={providerId} onChange={(event) => setProviderId(event.target.value)} disabled={user?.rol === "PROVEEDOR"}>
            {providers.map((provider) => <option key={provider.id} value={provider.id}>{provider.nombreComercial || provider.nombre} · {number(provider.capacidadLitros)} L</option>)}
          </select>
          <button className="button button-primary" disabled={!providerId || busy || demo || wrongRole} onClick={generate}>
            <Truck size={17} />{busy ? "Procesando…" : "Generar grupos"}
          </button>
        </div>
      </section>

      <section className="provider-requests-section">
        <div className="orders-heading">
          <div><h2>Solicitudes pendientes</h2><small>Se muestran aquí cuando el ciudadano las registra correctamente.</small></div>
          <span>{pendingRequests?.length ?? "…"} pendientes</span>
        </div>
        {pendingRequests === null ? <Loading>Consultando solicitudes…</Loading> : pendingRequests.length === 0 ? (
          <div className="empty-state provider-empty">
            <span className="empty-icon"><Droplets /></span>
            <h2>No hay solicitudes pendientes</h2>
            <p>Cuando un ciudadano envíe un pedido, aparecerá aquí después de actualizar la lista.</p>
          </div>
        ) : (
          <div className="provider-request-list">
            {pendingRequests.map((request) => (
              <article className="panel provider-request-card" key={request.id}>
                <div className="provider-request-head">
                  <div><span className="eyebrow">SOLICITUD #{request.id}</span><h3>{request.sector}</h3></div>
                  <StatusBadge status={request.estado} />
                </div>
                <p className="request-citizen">{request.nombre || "Ciudadano"}</p>
                <div className="provider-request-meta">
                  <span><Droplets size={15} />{number(request.litros)} litros</span>
                  <span><MapPin size={15} />{request.direccion}</span>
                  {request.createdAt && <span>{new Date(request.createdAt).toLocaleString("es-EC")}</span>}
                  {request.costoEstimado != null && <span>{money(request.costoEstimado)} estimado</span>}
                </div>
                <p className="request-group-hint">Agrupa esta solicitud con otros pedidos compatibles usando el botón “Generar grupos”.</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="orders-heading"><h2>Grupos registrados</h2><span>{groups?.length ?? "…"} grupos</span></div>
      {groups === null ? <Loading /> : groups.length === 0 ? (
        <div className="empty-state provider-empty"><h2>Aún no hay grupos</h2><p>Genera una agrupación cuando existan solicitudes compatibles.</p></div>
      ) : (
        <div className="group-list">
          {groups.map((group) => {
            const used = Number(group.litrosTotales || 0);
            const capacity = Number(group.capacidad || group.capacidadLitros || 0);
            const nextStatus = group.estado === "DISPONIBLE" ? "CONFIRMADO" : group.estado === "CONFIRMADO" ? "EN_CAMINO" : group.estado === "EN_CAMINO" ? "ENTREGADO" : null;
            return (
              <article className="panel group-card" key={group.id}>
                <div className="group-card-head">
                  <div><span className="eyebrow">GRUPO {group.id}</span><h3>{group.sector || "Sector pendiente"}</h3></div>
                  <StatusBadge status={group.estado} />
                </div>
                <div className="group-data-grid">
                  <Data label="Demanda total" value={`${number(used)} L`} />
                  <Data label="Capacidad" value={`${number(capacity)} L`} />
                  <Data label="Hogares" value={Array.isArray(group.solicitudes) ? group.solicitudes.length : number(group.solicitudes)} />
                  <Data label="Costo del viaje" value={money(group.costoTotal)} />
                  <Data label="Referencia individual" value={money(group.costoIndividualReferencia)} />
                  <Data label="Ahorro estimado" value={money(group.ahorroEstimado)} green />
                </div>
                <div className="capacity-row"><span>Capacidad utilizada</span><b>{capacity ? Math.min(100, Math.round((used / capacity) * 100)) : 0}%</b></div>
                <div className="progress-track"><span style={{ width: `${capacity ? Math.min(100, (used / capacity) * 100) : 0}%` }} /></div>
                {nextStatus && <button className="button button-primary group-action" disabled={busy || demo || wrongRole} onClick={() => changeStatus(group, nextStatus)}>{nextStatus === "EN_CAMINO" ? "Marcar en camino" : nextStatus === "ENTREGADO" ? "Confirmar entrega" : "Aceptar pedido"}</button>}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Data({ label, value, green = false }) {
  return <div><span>{label}</span><b className={green ? "green-text" : ""}>{value}</b></div>;
}
