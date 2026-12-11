import { useState } from "react";
import { ArrowLeft, CheckCircle2, Droplets } from "lucide-react";
import { Link } from "react-router-dom";
import LocationPicker from "../../components/LocationPicker.jsx";
import { createRequest } from "../../services/api.js";
import { useNetwork } from "../../hooks/useNetwork.js";
export default function RequestPage() {
  const online = useNetwork();
  const [form, setForm] = useState({
    nombre: "",
    sector: "",
    direccion: "",
    litros: "1200",
    latitud: null,
    longitud: null,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!online) {
      setError(
        "Necesitas conexión a internet para enviar una solicitud. No se guardó ningún pedido.",
      );
      return;
    }
    if (form.latitud == null || form.longitud == null) {
      setError("Marca el lugar aproximado de entrega en el mapa.");
      return;
    }
    setBusy(true);
    try {
      const created = await createRequest({
        ...form,
        litros: Number(form.litros),
        latitud: form.latitud,
        longitud: form.longitud,
      });
      setSuccess(
        `Solicitud enviada${created?.id ? ` (código ${created.id})` : ""}. El estado depende de la confirmación del servidor.`,
      );
    } catch (e) {
      setError(`${e.message} No se guardó ningún pedido.`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mobile-page form-page">
      <Link to="/ciudadano" className="back-link">
        <ArrowLeft size={17} /> Volver
      </Link>
      <div className="page-heading">
        <span className="eyebrow">PORTAL CIUDADANO</span>
        <h1>Solicitar agua</h1>
        <p>Comparte los datos necesarios para que un proveedor pueda coordinar la entrega.</p>
      </div>
      <form className="panel request-form" onSubmit={submit}>
        <label>
          Nombre del solicitante
          <input
            required
            maxLength="80"
            value={form.nombre}
            onChange={change("nombre")}
            placeholder="Tu nombre"
          />
        </label>
        <label>
          Sector
          <select required value={form.sector} onChange={change("sector")}>
            <option value="">Selecciona tu sector</option>
            {["Centro", "Los Rosales", "Urb. Los Rosales", "La Concordia", "Río Verde", "Otro"].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Dirección o referencia
          <input
            required
            maxLength="160"
            value={form.direccion}
            onChange={change("direccion")}
            placeholder="Calle, barrio o punto de referencia"
          />
        </label>
        <label>
          Cantidad de agua (litros)
          <div className="input-with-icon">
            <Droplets size={17} />
            <input
              type="number"
              min="100"
              max="30000"
              step="100"
              required
              value={form.litros}
              onChange={change("litros")}
            />
          </div>
          <small>Ingresa una cantidad en múltiplos de 100 litros.</small>
        </label>
        <div>
          <label className="label-block">Ubicación de entrega</label>
          <LocationPicker value={form} onChange={(point) => setForm({ ...form, ...point })} />
        </div>
        <div className="form-trust">
          <CheckCircle2 size={17} />
          <span>Tu ubicación solo se usa para coordinar esta solicitud con el proveedor.</span>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="form-success" role="status">
            {success}
          </p>
        )}
        <button className="button button-primary button-full" disabled={busy}>
          {busy ? "Enviando…" : "Enviar solicitud"}
        </button>
        <p className="form-disclaimer">
          La solicitud solo se registra cuando el servidor confirma que fue recibida.
        </p>
      </form>
    </div>
  );
}
