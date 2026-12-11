import {
  ArrowRight,
  ClipboardList,
  Droplets,
  MapPinned,
  ShieldCheck,
  Truck,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../components/Brand.jsx";

const steps = [
  {
    number: "01",
    icon: MapPinned,
    title: "Cuéntanos dónde",
    description: "Indica tu sector y la referencia para encontrar el punto de entrega.",
  },
  {
    number: "02",
    icon: UsersRound,
    title: "Reunimos pedidos cercanos",
    description: "Las solicitudes de una misma zona pueden organizarse en una ruta compartida.",
  },
  {
    number: "03",
    icon: Truck,
    title: "Sigue la entrega",
    description: "Consulta el estado de tu pedido y mantente al tanto de la coordinación.",
  },
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="hero-overline"><span /> Un servicio local para Santo Domingo</p>
            <h1>Coordinar el agua puede ser más sencillo.</h1>
            <p className="hero-lead">
              AquaFast conecta a las familias con proveedores de tanqueros para organizar
              solicitudes y entregas por sector.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/ciudadano/solicitar">
                Solicitar agua <ArrowRight size={17} />
              </Link>
              <a className="button button-secondary" href="#como-funciona">
                Conocer cómo funciona
              </a>
            </div>
            <div className="hero-reassurance">
              <ShieldCheck size={17} />
              <span>Tu solicitud se envía al sistema para coordinar la entrega.</span>
            </div>
          </div>

          <aside className="hero-process" aria-label="Cómo se coordina una solicitud">
            <div className="hero-process-heading">
              <span className="hero-process-icon"><Droplets size={20} /></span>
              <div>
                <span className="eyebrow">AQUAFAST SD</span>
                <h2>Del hogar al proveedor</h2>
              </div>
            </div>
            <p className="hero-process-copy">
              Una sola solicitud reúne la información necesaria para coordinar el servicio.
            </p>
            <ol className="hero-timeline">
              <li>
                <span className="timeline-number">1</span>
                <div><b>Ubicación y cantidad</b><small>Tu sector, referencia y litros necesarios</small></div>
              </li>
              <li>
                <span className="timeline-number">2</span>
                <div><b>Organización por zona</b><small>Pedidos cercanos pueden agruparse</small></div>
              </li>
              <li>
                <span className="timeline-number">3</span>
                <div><b>Coordinación de entrega</b><small>Consulta el estado cuando avance</small></div>
              </li>
            </ol>
            <Link className="hero-process-link" to="/ciudadano/mapa">
              Ver solicitudes en el mapa <ArrowRight size={15} />
            </Link>
          </aside>
        </div>
      </section>

      <section className="locality-bar" aria-label="Zona de servicio">
        <div className="container locality-inner">
          <span className="locality-label">HECHO PARA NUESTRA COMUNIDAD</span>
          <span><MapPinned size={17} /> Santo Domingo de los Tsáchilas</span>
          <span><ClipboardList size={17} /> Solicitudes claras y seguimiento</span>
          <span><UsersRound size={17} /> Coordinación entre vecinos</span>
        </div>
      </section>

      <section className="section process-section" id="como-funciona">
        <div className="container">
          <div className="section-heading section-heading-left">
            <span className="eyebrow">UN PROCESO CLARO</span>
            <h2>Lo necesario para pedir y coordinar agua, en un solo lugar.</h2>
            <p>Desde registrar el punto de entrega hasta consultar cómo avanza el pedido.</p>
          </div>
          <div className="steps-grid">
            {steps.map(({ number, icon: Icon, title, description }) => (
              <article className="step-card" key={number}>
                <div className="step-card-top">
                  <span className="step-icon"><Icon size={21} /></span>
                  <span className="step-number">{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="community-section">
        <div className="container community-grid">
          <div className="community-copy">
            <span className="eyebrow">UNA HERRAMIENTA PARA EL DÍA A DÍA</span>
            <h2>Información útil para familias y proveedores.</h2>
            <p>
              Cada persona ve lo que necesita: las familias registran su pedido y el proveedor
              organiza grupos, costos y entregas.
            </p>
            <Link className="text-link" to="/proveedor">
              Conocer el portal proveedor <ArrowRight size={16} />
            </Link>
          </div>
          <div className="community-list">
            <article>
              <span className="community-icon"><MapPinned size={19} /></span>
              <div><h3>Ubicación de entrega</h3><p>Referencia y punto en el mapa para orientar al proveedor.</p></div>
            </article>
            <article>
              <span className="community-icon"><ClipboardList size={19} /></span>
              <div><h3>Estado del pedido</h3><p>Consulta si está pendiente, agrupado o en camino.</p></div>
            </article>
            <article>
              <span className="community-icon"><Truck size={19} /></span>
              <div><h3>Coordinación de entregas</h3><p>El proveedor administra los grupos y actualiza su avance.</p></div>
            </article>
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="container closing-card">
          <div>
            <span className="eyebrow">EMPIEZA CON TU SOLICITUD</span>
            <h2>Cuéntanos qué necesita tu hogar.</h2>
            <p>Registra el sector, la cantidad de agua y el punto de entrega.</p>
          </div>
          <Link className="button button-light" to="/ciudadano/solicitar">
            Crear solicitud <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand-block">
            <Brand light />
            <p>Coordinación local para el abastecimiento de agua.</p>
            <span className="footer-location"><MapPinned size={15} /> Santo Domingo, Ecuador</span>
          </div>
          <div className="footer-column">
            <h2>Explora</h2>
            <Link to="/ciudadano/solicitar">Solicitar agua</Link>
            <Link to="/ciudadano/mapa">Mapa de solicitudes</Link>
            <Link to="/ciudadano/pedidos">Mis pedidos</Link>
          </div>
          <div className="footer-column">
            <h2>AquaFast</h2>
            <a href="#como-funciona">Cómo funciona</a>
            <Link to="/proveedor">Portal proveedor</Link>
            <Link to="/ahorro">Simulador de ahorro</Link>
            <Link to="/descargar">Instalar o compartir</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 AquaFast SD</span>
          <span>Plataforma demostrativa · Los datos de ejemplo se identifican como tales.</span>
        </div>
      </footer>
    </main>
  );
}
