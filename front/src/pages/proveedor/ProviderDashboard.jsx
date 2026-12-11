import { useEffect, useState } from "react";
import { Activity, ArrowRight, Droplets, Route, Truck, Users } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { getDashboard } from "../../services/api.js";
import { money, number } from "../../utils/format.js";

const DEMO = {
  solicitudes: 24,
  pendientes: 8,
  grupos: 5,
  litrosSolicitados: 28800,
  litrosEntregados: 9600,
  hogaresAtendidos: 19,
  viajesPlanificados: 7,
  ahorroEstimado: 126,
  demandaPorSector: [
    { sector: "Los Rosales", solicitudes: 8 },
    { sector: "Centro", solicitudes: 6 },
    { sector: "Río Verde", solicitudes: 5 },
    { sector: "La Concordia", solicitudes: 4 },
  ],
  solicitudesPorEstado: [
    { estado: "PENDIENTE", cantidad: 8 },
    { estado: "AGRUPADA", cantidad: 7 },
    { estado: "EN_CAMINO", cantidad: 4 },
    { estado: "ENTREGADA", cantidad: 5 },
  ],
};
const STATUS_COLORS = {
  PENDIENTE: "#f59e0b",
  AGRUPADA: "#06b6d4",
  CONFIRMADA: "#2563eb",
  EN_CAMINO: "#0284c7",
  ENTREGADA: "#10b981",
};
const STATUS_LABELS = {
  PENDIENTE: "Pendiente",
  AGRUPADA: "Agrupada",
  CONFIRMADA: "Confirmada",
  EN_CAMINO: "En camino",
  ENTREGADA: "Entregada",
};

export default function ProviderDashboard() {
  const [data, setData] = useState(DEMO);
  const [demo, setDemo] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getDashboard()
      .then((value) => {
        if (!value || typeof value !== "object") throw new Error("Respuesta de dashboard vacía.");
        const normalized = {
          solicitudes: value.totalSolicitudes ?? value.solicitudes,
          pendientes: value.solicitudesPendientes ?? value.pendientes,
          grupos: value.pedidosColectivos ?? value.grupos,
          litrosSolicitados: value.litrosSolicitados,
          litrosEntregados: value.litrosEntregados,
          hogaresAtendidos: value.hogaresAtendidos,
          viajesPlanificados: value.viajesPlanificados,
          ahorroEstimado: value.ahorroEstimado ?? value.ahorroEconomicoEstimado,
          costoReferenciaTotal: value.costoReferenciaTotal,
          costoColectivoTotal: value.costoColectivoTotal,
          demandaPorSector: value.demandaPorSector,
          solicitudesPorEstado: value.solicitudesPorEstado,
          ocupacionPorGrupo: value.ocupacionPorGrupo,
        };
        setData((current) => ({
          ...current,
          ...Object.fromEntries(Object.entries(normalized).filter(([, item]) => item != null)),
        }));
        setDemo(false);
        setError("");
      })
      .catch((reason) => {
        setDemo(true);
        setError(reason.message);
      });
  }, []);

  const demand = data.demandaPorSector || [];
  const states = (data.solicitudesPorEstado || []).map((item) => ({
    name: STATUS_LABELS[item.estado] || item.estado,
    value: item.cantidad,
    color: STATUS_COLORS[item.estado] || "#94a3b8",
  }));
  const capacity = (data.ocupacionPorGrupo || []).map((item) => ({
    name: `Grupo ${item.grupoId}`,
    ocupacion: Number(item.ocupacionPorcentaje ?? (item.capacidad ? (item.litrosTotales / item.capacidad) * 100 : 0)),
    litros: item.litrosTotales,
  }));
  const costs = data.costoReferenciaTotal == null || data.costoColectivoTotal == null
    ? []
    : [
        { tipo: "Viajes individuales", costo: Number(data.costoReferenciaTotal) },
        { tipo: "Viajes colectivos", costo: Number(data.costoColectivoTotal) },
      ];
  const metrics = [
    { label: "Solicitudes totales", value: number(data.solicitudes), icon: Activity, tone: "blue" },
    { label: "Pendientes", value: number(data.pendientes), icon: Droplets, tone: "amber" },
    { label: "Pedidos colectivos", value: number(data.grupos), icon: Users, tone: "teal" },
    { label: "Litros solicitados", value: `${number(data.litrosSolicitados)} L`, icon: Truck, tone: "green" },
  ];

  return (
    <div className="dashboard-content">
      <div className="dashboard-title">
        <div>
          <span className="eyebrow">VISTA GENERAL</span>
          <h1>Resumen de operaciones</h1>
          <p>Actividad de solicitudes y coordinación de entregas.</p>
        </div>
        <span className="provider-status"><i />{demo ? "Modo demostración" : "API conectada"}</span>
      </div>
      {demo && <div className="demo-banner">{error ? `No se pudo cargar el dashboard: ${error}. ` : ""}Los indicadores visibles son ficticios de demostración.</div>}

      <div className="metric-grid">
        {metrics.map(({ label, value, icon: Icon, tone }) => (
          <article className="metric-card" key={label}>
            <span className={`metric-icon ${tone}`}><Icon size={19} /></span>
            <span className="metric-label">{label}</span><b>{value}</b><small>{demo ? "Dato de demostración" : "Dato de la API"}</small>
          </article>
        ))}
      </div>
      <div className="metric-grid metric-grid-secondary">
        <Metric label="Litros entregados" value={`${number(data.litrosEntregados)} L`} />
        <Metric label="Hogares atendidos" value={number(data.hogaresAtendidos)} />
        <Metric label="Viajes planificados" value={number(data.viajesPlanificados)} />
        <Metric label="Ahorro estimado" value={money(data.ahorroEstimado)} />
      </div>

      <div className="dashboard-charts">
        <section className="panel chart-card">
          <ChartHeading icon={<Route size={18} />} title="Demanda por sector" subtitle={demo ? "Datos de muestra" : "Solicitudes agrupadas por sector"} />
          <ResponsiveContainer width="100%" height={245}>
            <BarChart data={demand} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eff5" />
              <XAxis dataKey="sector" tick={{ fontSize: 11, fill: "#718096" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#718096" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip /><Bar dataKey="solicitudes" name="Solicitudes" fill="#0284c7" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </section>
        <section className="panel chart-card">
          <ChartHeading icon={<Activity size={18} />} title="Solicitudes por estado" subtitle={demo ? "Distribución ficticia" : "Distribución recibida de la API"} teal />
          <ResponsiveContainer width="100%" height={245}>
            <PieChart>
              <Pie data={states} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={4}>
                {states.map((item) => <Cell key={item.name} fill={item.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">{states.map((item) => <span key={item.name}><i style={{ backgroundColor: item.color }} />{item.name}</span>)}</div>
        </section>
        <section className="panel chart-card">
          <ChartHeading icon={<Users size={18} />} title="Capacidad utilizada" subtitle={demo ? "Sin grupos reales" : "Ocupación por grupo"} teal />
          {capacity.length ? <ResponsiveContainer width="100%" height={245}>
            <BarChart data={capacity} margin={{ top: 12, right: 14, left: -18, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eff5" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#718096" }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10, fill: "#718096" }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(value) => [`${Number(value).toFixed(1)}%`, "Ocupación"]} />
              <Bar dataKey="ocupacion" name="Ocupación" fill="#06b6d4" radius={[6, 6, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer> : <p className="chart-empty">{demo ? "Los grupos de ejemplo no se consideran datos reales." : "Todavía no hay grupos para mostrar."}</p>}
        </section>
        <section className="panel chart-card">
          <ChartHeading icon={<Droplets size={18} />} title="Costos individuales y colectivos" subtitle={demo ? "Sin datos reales" : "Totales calculados por la API"} />
          {costs.length ? <div className="cost-compare">
            {costs.map((item) => <div key={item.tipo}><span>{item.tipo}</span><b>{money(item.costo)}</b><div className={`compare-bar ${item.tipo.includes("colectivos") ? "collective" : ""}`}><i style={{ width: `${Math.max(4, Math.min(100, data.costoReferenciaTotal ? (item.costo / data.costoReferenciaTotal) * 100 : 0))}%` }} /></div></div>)}
          </div> : <p className="chart-empty">{demo ? "Conecta el dashboard para consultar los costos." : "No hay costos acumulados para comparar."}</p>}
        </section>
      </div>

      <section className="provider-cta">
        <span className="provider-cta-icon"><Users /></span>
        <div><h2>Gestiona pedidos colectivos</h2><p>Revisa solicitudes, genera agrupaciones y actualiza el estado de entrega.</p></div>
        <Link className="button button-primary" to="/proveedor/pedidos">Abrir pedidos <ArrowRight size={17} /></Link>
      </section>
      <p className="dashboard-footnote">Los cambios de estado se guardan en el backend solo después de su confirmación.</p>
    </div>
  );
}

function Metric({ label, value }) { return <article className="secondary-metric"><span>{label}</span><b>{value}</b></article>; }
function ChartHeading({ icon, title, subtitle, teal = false }) { return <div className="chart-title"><div><h2>{title}</h2><p>{subtitle}</p></div><span className={`chart-icon ${teal ? "teal" : ""}`}>{icon}</span></div>; }
