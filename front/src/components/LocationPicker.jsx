import { useState } from "react";
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import { LocateFixed } from "lucide-react";
const CENTER = [-0.253, -79.1754];
function ClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        latitud: Number(event.latlng.lat.toFixed(6)),
        longitud: Number(event.latlng.lng.toFixed(6)),
      });
    },
  });
  return null;
}
export default function LocationPicker({ value, onChange, markers = true }) {
  const [geoError, setGeoError] = useState("");
  const locate = () => {
    if (!navigator.geolocation) {
      setGeoError("Este dispositivo no ofrece geolocalización.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onChange({ latitud: coords.latitude, longitud: coords.longitude });
        setGeoError("");
      },
      () => setGeoError("No pudimos obtener la ubicación. Revisa el permiso del navegador."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const position = value?.latitud != null ? [Number(value.latitud), Number(value.longitud)] : null;
  return (
    <div>
      <div className="map-wrap">
        <MapContainer center={CENTER} zoom={14} scrollWheelZoom className="leaflet-map">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {markers && <ClickHandler onSelect={onChange} />}
          {position && (
            <CircleMarker
              center={position}
              radius={10}
              pathOptions={{ color: "#0284c7", fillColor: "#06b6d4", fillOpacity: 0.9 }}
            />
          )}
        </MapContainer>
        <button className="map-locate" type="button" onClick={locate}>
          <LocateFixed size={17} /> Usar mi ubicación
        </button>
      </div>
      <div className="map-hint">
        Toca el mapa para marcar el punto de entrega. Los mapas pueden requerir conexión a internet.
      </div>
      {geoError && <p className="field-error">{geoError}</p>}
    </div>
  );
}
