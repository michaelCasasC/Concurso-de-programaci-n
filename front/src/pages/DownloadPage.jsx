import { QrCode, Smartphone, Download, Copy, CheckCircle2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import InstallAppButton from "../components/pwa/InstallAppButton.jsx";
import { Link } from "react-router-dom";
import "../styles/download.css";
import { usePwa } from "../components/pwa/PwaProvider.jsx";

const apkUrl = import.meta.env.VITE_ANDROID_APK_URL;

export default function DownloadPage() {
  const [copied, setCopied] = useState(false);
  const { native } = usePwa();
  const installUrl = `${window.location.origin}/descargar`;

  async function copyLink() {
    await navigator.clipboard.writeText(installUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="download-page">
      <section className="download-card">
        <span className="pill"><QrCode size={16} /> AquaLink para tu familia</span>
        <h1>Solicita agua desde tu celular</h1>
        <p className="download-intro">Instala AquaLink como aplicación o abre la versión web. Las dos opciones te llevan al mismo servicio para registrar y consultar solicitudes de agua.</p>

        <div className="download-options">
          <article className="download-option">
            <span className="step-icon"><Smartphone /></span>
            <h2>Instalar desde la web</h2>
            <p>Agrega AquaLink a la pantalla de inicio sin descargar un archivo. En Android, usa Chrome y acepta “Instalar aplicación”.</p>
            {native ? <p className="download-installed">AquaLink ya está instalada en este dispositivo.</p> : <InstallAppButton className="button button-primary" />}
            <Link className="small-link" to="/ciudadano/solicitar">Continuar a solicitar agua →</Link>
          </article>

          <article className="download-option">
            <span className="step-icon"><Download /></span>
            <h2>Aplicación Android (APK)</h2>
            {apkUrl ? (
              <>
                <p>Descarga AquaLink para Android. Si aparece una advertencia, instala solo el APK compartido por el equipo oficial de AquaLink SD.</p>
                <a className="button button-secondary" href={apkUrl} download><Download size={17} /> Descargar APK</a>
              </>
            ) : (
              <p>La versión APK se habilitará aquí cuando el equipo publique el instalador oficial. Mientras tanto puedes instalar la versión web.</p>
            )}
          </article>
        </div>

        <div className="download-qr">
          <QRCodeSVG value={installUrl} size={168} level="H" includeMargin title="Código QR para abrir AquaLink" />
          <div>
            <h2>Comparte AquaLink</h2>
            <p>Escanea este código con la cámara de otro celular para abrir las opciones de instalación y solicitar agua.</p>
            <button className="text-button" onClick={copyLink}>{copied ? <CheckCircle2 size={16} /> : <Copy size={16} />}{copied ? "Enlace copiado" : "Copiar enlace"}</button>
          </div>
        </div>
        <p className="download-note">El código QR funciona después de publicar AquaLink en una dirección HTTPS accesible desde internet. No compartas enlaces de localhost.</p>
      </section>
    </main>
  );
}
