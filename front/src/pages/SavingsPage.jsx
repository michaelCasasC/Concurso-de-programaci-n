import { useMemo, useState } from "react";
import { ArrowLeft, Info, RotateCcw, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { money, number } from "../utils/format.js";
export default function SavingsPage() {
  const [families, setFamilies] = useState(8);
  const [liters, setLiters] = useState(1200);
  const [capacity, setCapacity] = useState(10000);
  const [tripCost, setTripCost] = useState(40);
  const values = useMemo(() => {
    const total = families * liters;
    const trips = Math.ceil(total / capacity);
    const individual = families * tripCost;
    const collective = trips * tripCost;
    return {
      total,
      trips,
      individual,
      collective,
      perFamily: collective / families,
      saving: Math.max(0, (1 - collective / individual) * 100),
    };
  }, [families, liters, capacity, tripCost]);
  return (
    <main className="simulator-page">
      <div className="container simulator-container">
        <Link to="/" className="back-link">
          <ArrowLeft size={17} /> Volver al inicio
        </Link>
        <div className="page-heading">
          <span className="eyebrow">HERRAMIENTA INTERACTIVA</span>
          <h1>Simulador de ahorro</h1>
          <p>
            Prueba cómo cambia un escenario hipotético cuando varios hogares comparten la capacidad
            de un tanquero.
          </p>
        </div>
        <div className="simulator-grid">
          <section className="panel simulator-controls">
            <div className="panel-title">
              <span className="step-icon">
                <Users />
              </span>
              <div>
                <h2>Configura tu escenario</h2>
                <p>Modifica los valores para ver el cálculo.</p>
              </div>
            </div>
            <Range
              label="Número de familias"
              value={families}
              min={1}
              max={30}
              suffix={families === 1 ? "familia" : "familias"}
              onChange={setFamilies}
            />
            <Range
              label="Litros por familia"
              value={liters}
              min={200}
              max={5000}
              step={100}
              suffix="L"
              onChange={setLiters}
            />
            <Range
              label="Capacidad del tanquero"
              value={capacity}
              min={3000}
              max={30000}
              step={1000}
              suffix="L"
              onChange={setCapacity}
            />
            <label className="sim-cost">
              Costo hipotético por viaje
              <input
                type="number"
                min="1"
                max="1000"
                step="1"
                value={tripCost}
                onChange={(e) => setTripCost(Math.max(1, Number(e.target.value)))}
              />
            </label>
            <button
              className="text-button"
              onClick={() => {
                setFamilies(8);
                setLiters(1200);
                setCapacity(10000);
                setTripCost(40);
              }}
            >
              <RotateCcw size={15} /> Restablecer valores
            </button>
          </section>
          <section className="simulator-results">
            <div className="sim-result-highlight">
              <span className="eyebrow">AHORRO ESTIMADO EN ESTE ESCENARIO</span>
              <strong>
                {values.saving.toFixed(0)}
                <small>%</small>
              </strong>
              <p>El resultado depende de los valores hipotéticos seleccionados.</p>
            </div>
            <div className="sim-result-grid">
              <Result label="Demanda total" value={`${number(values.total)} L`} />
              <Result
                label="Viajes colectivos"
                value={`${values.trips} ${values.trips === 1 ? "viaje" : "viajes"}`}
              />
              <Result label="Costo por familia" value={money(values.perFamily)} />
              <Result label="Costo colectivo" value={money(values.collective)} />
            </div>
            <div className="cost-compare">
              <div>
                <span>Viajes individuales</span>
                <b>{money(values.individual)}</b>
                <div className="compare-bar">
                  <i style={{ width: "100%" }} />
                </div>
              </div>
              <div>
                <span>Escenario colectivo</span>
                <b>{money(values.collective)}</b>
                <div className="compare-bar collective">
                  <i
                    style={{
                      width: `${Math.min(100, (values.collective / values.individual) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
        <div className="assumption-note">
          <Info size={19} />
          <p>
            <b>Supuestos del simulador.</b> Cada viaje cuesta lo mismo; la demanda puede dividirse
            entre viajes para este cálculo. No incluye distancias, tarifas variables ni
            restricciones de operación. Es una estimación para explorar ideas, no una cotización.
          </p>
        </div>
      </div>
    </main>
  );
}
function Range({ label, value, min, max, step = 1, suffix, onChange }) {
  return (
    <label className="range-control">
      <span>
        <b>{label}</b>
        <output>
          {number(value)} {suffix}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <small>
        {number(min)} – {number(max)} {suffix}
      </small>
    </label>
  );
}
function Result({ label, value }) {
  return (
    <article>
      <span>{label}</span>
      <b>{value}</b>
    </article>
  );
}
