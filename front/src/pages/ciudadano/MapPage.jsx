import { useEffect, useState } from "react";
import { Layers3, MapPinned } from "lucide-react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";
import { getRequests } from "../../services/api.js";
import { DEMO_REQUESTS, number } from "../../utils/format.js";
export default function MapPage() {
  const [points, setPoints] = useState(DEMO_REQUESTS);
  const [demo, setDemo] = useState(true);
  useEffect(() => {
    getRequests()
      .then((data) => {
        if (Array.isArray(data)) {
          setPoints(data.filter((x) => x.latitud != null && x.longitud != null));
          setDemo(false);
        }
      })
      .catch(() => {});
  }, []);
  const groupedPoints = Object.entries(
    points
      .filter((point) => point.grupoId && point.latitud != null && point.longitud != null)
      .reduce((groups, point) => ({
        ...groups,
        [point.grupoId]: [...(groups[point.grupoId] || []), point],
      }), {}),
  ).filter(([, group]) => group.length > 1);
  return (
    <div className="mobile-page map-page">
      <div className="page-heading">
        <span className="eyebrow">EXPLORAR</span>
        <h1>Mapa de solicitudes</h1>
        <p>Explora puntos de entrega y pedidos agrupados en Santo Domingo.</p>
      </div>
      <div className="map-legend">
        <span>
          <i className="legend-dot blue-dot" /> Pendiente
        </span>
        <span>
          <i className="legend-dot green-dot" /> Agrupada
        </span>
        <span>
          <i className="legend-line" /> Grupo ilustrativo
        </span>
      </div>
      <div className="map-wrap map-large">
        <MapContainer center={[-0.253, -79.1754]} zoom={14} className="leaflet-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {points
            .filter((p) => p.latitud != null && p.longitud != null)
            .map((p) => (
              <CircleMarker
                key={p.id}
                center={[Number(p.latitud), Number(p.longitud)]}
                radius={9}
                pathOptions={{
                  color: p.grupoId ? "#059669" : "#0284c7",
                  fillColor: p.grupoId ? "#34d399" : "#38bdf8",
                  fillOpacity: 0.85,
                }}
              >
                <Popup>
                  <b>{p.sector || "Sector sin indicar"}</b>
                  <br />
                  {number(p.litros)} litros ·{" "}
                  {p.grupoId ? "Solicitud agrupada" : "Solicitud pendiente"}
                  <br />
                  <small>Dato demostrativo o recibido de la API</small>
                </Popup>
              </CircleMarker>
            ))}
          {groupedPoints.map(([groupId, group]) => (
            <Polyline
              key={groupId}
              positions={group.map((p) => [Number(p.latitud), Number(p.longitud)])}
              pathOptions={{ color: "#06b6d4", dashArray: "5 8", weight: 2 }}
            />
          ))}
        </MapContainer>
      </div>
      <div className="map-note">
        <MapPinned size={16} />
        <span>
          Las líneas representan agrupaciones ilustrativas, no rutas reales de conducción. Mapa de
          OpenStreetMap.
        </span>
      </div>
      {demo && (
        <p className="demo-note">
          <Layers3 size={15} /> Mostrando ubicaciones ficticias de demostración. No representan
          pedidos reales.
        </p>
      )}
    </div>
  );
}
