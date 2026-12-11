import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Droplets,
  Leaf,
  MapPinned,
  ShieldCheck,
  Truck,
  Users,
  Waves,
} from "lucide-react";
import { Link } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import InstallAppButton from "../components/pwa/InstallAppButton.jsx";
export default function LandingPage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="pill">
              <span className="live-dot" /> Agua organizada, comunidad conectada
            </span>
            <h1>
              El agua llega mejor <em>cuando nos unimos.</em>
            </h1>
            <p>
              Conectamos a familias y proveedores de tanqueros para reunir pedidos cercanos,
              compartir viajes y hacer rendir cada entrega.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/ciudadano/solicitar">
                Solicitar agua <ArrowRight size={18} />
              </Link>
              <InstallAppButton />
              <Link className="button button-secondary" to="/descargar">
                Instalar o compartir AquaLink <ArrowRight size={18} />
              </Link>
            </div>
            <div className="hero-footnote">
              <ShieldCheck size={16} /> Tus solicitudes se envían directamente al proveedor
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="water-mark">
              <Droplets size={104} strokeWidth={1.3} />
            </div>
            <div className="float-card float-top">
              <span className="mini-icon">
                <MapPinned size={18} />
              </span>
              <span>
                <b>Pedidos cercanos</b>
                <small>Coordinación comunitaria</small>
              </span>
              <span className="live-dot" />
            </div>
            <div className="float-card float-bottom">
              <span className="mini-icon green">
                <Leaf size={18} />
              </span>
              <span>
                <b>Un viaje compartido</b>
                <small>Menos recorridos vacíos</small>
              </span>
              <ArrowDownRight size={18} />
            </div>
            <div className="hero-caption">Santo Domingo · Ecuador</div>
          </div>
        </div>
      </section>
      <section className="trust-strip">
        <div className="container trust-inner">
          <span>HECHO PARA NUESTRA COMUNIDAD</span>
          <b>
            <MapPinned size={17} /> Santo Domingo de los Tsáchilas
          </b>
          <b>
            <Waves size={17} /> Cada gota cuenta
          </b>
        </div>
      </section>
      <section className="section" id="como-funciona">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">UNA FORMA MÁS INTELIGENTE</span>
            <h2>Del pedido individual a una entrega coordinada</h2>
            <p>
              Una experiencia clara para quien necesita agua y herramientas sencillas para quien la
              distribuye.
            </p>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <div className="step-icon">
                <MapPinned />
              </div>
              <h3>Indica dónde estás</h3>
              <p>Cuéntanos tu sector, referencia y cuántos litros necesita tu hogar.</p>
            </article>
            <article className="step-card">
              <span className="step-number">02</span>
              <div className="step-icon">
                <Users />
              </div>
              <h3>Nos organizamos</h3>
              <p>
                Las solicitudes cercanas pueden reunirse para aprovechar mejor el espacio del
                tanquero.
              </p>
            </article>
            <article className="step-card">
              <span className="step-number">03</span>
              <div className="step-icon">
                <Truck />
              </div>
              <h3>El proveedor coordina</h3>
              <p>Consulta el estado de tu pedido y recibe actualizaciones del proveedor.</p>
            </article>
          </div>
        </div>
      </section>
      <section className="benefits-section">
        <div className="container benefits-grid">
          <div>
            <span className="eyebrow">TECNOLOGÍA CON PROPÓSITO</span>
            <h2>Una red pensada para que el agua rinda más.</h2>
            <p>
              La plataforma ayuda a poner en contacto demanda y oferta, con información útil para
              coordinar cada viaje.
            </p>
            <Link className="text-link" to="/ahorro">
              Explorar el simulador de ahorro <ArrowRight size={16} />
            </Link>
          </div>
          <div className="benefit-list">
            <article>
              <span className="benefit-icon blue">
                <Users />
              </span>
              <div>
                <h3>Más coordinación</h3>
                <p>Solicitudes próximas pueden planificarse juntas.</p>
              </div>
              <Check className="benefit-check" />
            </article>
            <article>
              <span className="benefit-icon teal">
                <Droplets />
              </span>
              <div>
                <h3>Información clara</h3>
                <p>Litros, estado y referencias en un solo lugar.</p>
              </div>
              <Check className="benefit-check" />
            </article>
            <article>
              <span className="benefit-icon green">
                <Leaf />
              </span>
              <div>
                <h3>Uso eficiente</h3>
                <p>La agrupación busca aprovechar mejor cada capacidad.</p>
              </div>
              <Check className="benefit-check" />
            </article>
          </div>
        </div>
      </section>
      <section className="cta-section">
        <div className="container cta-card">
          <div>
            <span className="eyebrow">EMPIEZA EN UN MOMENTO</span>
            <h2>Tu próximo pedido puede ser parte de una mejor ruta.</h2>
            <p>Crea una solicitud y revisa cómo avanza desde tu celular.</p>
          </div>
          <Link className="button button-white" to="/ciudadano/solicitar">
            Crear solicitud <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <footer className="site-footer">
        <div className="container footer-main">
          <div>
            <Brand />
            <p>Cada gota cuenta, cada entrega importa.</p>
          </div>
          <div className="footer-links">
            <Link to="/ciudadano">Portal ciudadano</Link>
            <Link to="/proveedor">Portal proveedor</Link>
            <Link to="/ahorro">Simulador de ahorro</Link>
            <Link to="/descargar">Instalar o compartir AquaLink</Link>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 AquaLink SD · Proyecto demostrativo</span>
          <span>Datos de ejemplo identificados como demostración</span>
        </div>
      </footer>
    </main>
  );
}
