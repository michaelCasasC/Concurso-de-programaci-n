import { useEffect, useState } from 'react';
import { Activity, ArrowRight, Droplets, Route, Truck, Users } from 'lucide-react';
import { CartesianGrid, Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { getDashboard } from '../../services/api.js';
import { money, number } from '../../utils/format.js';
const DEMO = { solicitudes: 24, pendientes: 8, grupos: 5, litrosSolicitados: 28800, litrosEntregados: 9600, hogaresAtendidos: 19, viajesPlanificados: 7, ahorroEstimado: 126 };
export default function ProviderDashboard() {
  const [data, setData] = useState(DEMO); const [demo, setDemo] = useState(true);
  useEffect(() => {
    getDashboard().then((value) => {
      if (value && typeof value === 'object') {
        const normalized = {
          solicitudes: value.solicitudes ?? value.totalSolicitudes,
          pendientes: value.pendientes ?? value.solicitudesPendientes,
          grupos: value.grupos ?? value.pedidosColectivos,
          litrosSolicitados: value.litrosSolicitados,
          litrosEntregados: value.litrosEntregados,
          hogaresAtendidos: value.hogaresAtendidos,
          viajesPlanificados: value.viajesPlanificados,
          ahorroEstimado: value.ahorroEstimado ?? value.ahorroEconomicoEstimado,
        };
        setData({ ...DEMO, ...Object.fromEntries(Object.entries(normalized).filter(([, v]) => v != null)) });
        setDemo(false);
      }
    }).catch(() => {});
  }, []);
  const demand = [{ sector: 'Los Rosales', solicitudes: 8 }, { sector: 'Centro', solicitudes: 6 }, { sector: 'Río Verde', solicitudes: 5 }, { sector: 'La Concordia', solicitudes: 4 }];
  const states = [{ name: 'Pendiente', value: data.pendientes ?? 8, color: '#f59e0b' }, { name: 'Agrupada', value: 7, color: '#06b6d4' }, { name: 'En camino', value: 4, color: '#0284c7' }, { name: 'Entregada', value: 5, color: '#10b981' }];
  const metrics = [{ label: 'Solicitudes totales', value: number(data.solicitudes), icon: Activity, tone: 'blue' }, { label: 'Pendientes', value: number(data.pendientes), icon: Droplets, tone: 'amber' }, { label: 'Pedidos colectivos', value: number(data.grupos), icon: Users, tone: 'teal' }, { label: 'Litros solicitados', value: `${number(data.litrosSolicitados)} L`, icon: Truck, tone: 'green' }];
  return <div className="dashboard-content"><div className="dashboard-title"><div><span className="eyebrow">VISTA GENERAL</span><h1>Resumen de operaciones</h1><p>Actividad de solicitudes y coordinación de entregas.</p></div><span className="provider-status"><i /> {demo ? 'Modo demostración' : 'API conectada'}</span></div>{demo && <div className="demo-banner">Indicadores ficticios de demostración · se reemplazan cuando la API responde.</div>}<div className="metric-grid">{metrics.map(({ label, value, icon: Icon, tone }) => <article className="metric-card" key={label}><span className={`metric-icon ${tone}`}><Icon size={19} /></span><span className="metric-label">{label}</span><b>{value}</b><small>Vista general</small></article>)}</div><div className="metric-grid metric-grid-secondary"><article className="secondary-metric"><span>Litros entregados</span><b>{number(data.litrosEntregados)} L</b></article><article className="secondary-metric"><span>Hogares atendidos</span><b>{number(data.hogaresAtendidos)}</b></article><article className="secondary-metric"><span>Viajes planificados</span><b>{number(data.viajesPlanificados)}</b></article><article className="secondary-metric"><span>Ahorro estimado</span><b>{money(data.ahorroEstimado)}</b></article></div><div className="dashboard-charts"><section className="panel chart-card"><div className="chart-title"><div><h2>Demanda por sector</h2><p>Conteos de ejemplo para visualizar el panel</p></div><span className="chart-icon"><Route size={18} /></span></div><ResponsiveContainer width="100%" height={245}><BarChart data={demand} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eff5" /><XAxis dataKey="sector" tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} allowDecimals={false} /><Tooltip /><Bar dataKey="solicitudes" fill="#0284c7" radius={[6, 6, 0, 0]} maxBarSize={40} /></BarChart></ResponsiveContainer></section><section className="panel chart-card"><div className="chart-title"><div><h2>Solicitudes por estado</h2><p>Distribución ilustrativa</p></div><span className="chart-icon teal"><Activity size={18} /></span></div><ResponsiveContainer width="100%" height={245}><PieChart><Pie data={states} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} paddingAngle={4}>{states.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip /><text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="chart-center">{number(data.solicitudes)}</text></PieChart></ResponsiveContainer><div className="chart-legend">{states.map((s) => <span key={s.name}><i style={{ backgroundColor: s.color }} />{s.name}</span>)}</div></section></div><section className="provider-cta"><span className="provider-cta-icon"><Users /></span><div><h2>Gestiona pedidos colectivos</h2><p>Revisa solicitudes, genera agrupaciones y actualiza el estado de entrega.</p></div><Link className="button button-primary" to="/proveedor/pedidos">Abrir pedidos <ArrowRight size={17} /></Link></section><p className="dashboard-footnote">Los cambios de estado se envían al backend y solo se muestran tras confirmación.</p></div>;
}
