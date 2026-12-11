import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Droplets } from "lucide-react";
import { Link } from "react-router-dom";
import Loading from "../../components/Loading.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { getRequests } from "../../services/api.js";
import { DEMO_REQUESTS, money, number } from "../../utils/format.js";
export default function OrdersPage() {
  const [items, setItems] = useState(null);
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    getRequests()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => {
        setItems(DEMO_REQUESTS);
        setDemo(true);
      });
  }, []);
  return (
    <div className="mobile-page">
      <div className="page-heading">
        <span className="eyebrow">SEGUIMIENTO</span>
        <h1>Mis pedidos</h1>
        <p>Consulta los estados que informa la plataforma.</p>
      </div>
      {items === null ? (
        <Loading />
      ) : (
        <>
          {demo && (
            <div className="demo-banner">
              Pedidos ficticios de demostración · no son solicitudes registradas.
            </div>
          )}
          {items.length ? (
            <div className="orders-list">
              {items.map((item) => (
                <article className="order-list-card" key={item.id}>
                  <div className="order-list-head">
                    <span className="order-symbol">
                      <Droplets size={19} />
                    </span>
                    <StatusBadge status={item.estado} />
                  </div>
                  <h3>{item.sector || "Sector sin indicar"}</h3>
                  <p className="muted">{item.direccion || "Sin referencia"}</p>
                  <div className="order-stats">
                    <span>
                      <Droplets size={15} />
                      {number(item.litros)} litros
                    </span>
                    <span>
                      {item.costoEstimado == null
                        ? "Costo al agrupar"
                        : `${money(item.costoEstimado)} estimado`}
                    </span>
                  </div>
                  <div className="order-list-foot">
                    <span>
                      <CalendarDays size={14} />
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString("es-EC")
                        : "Fecha de ejemplo"}
                    </span>
                    {item.grupoId && <span>Grupo {item.grupoId}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">
                <Droplets />
              </span>
              <h2>Aún no hay pedidos</h2>
              <p>Cuando envíes una solicitud confirmada por el servidor, aparecerá aquí.</p>
              <Link className="button button-primary" to="/ciudadano/solicitar">
                Solicitar agua <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
