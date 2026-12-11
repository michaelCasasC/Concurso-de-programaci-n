import { createContext, useContext, useEffect, useState } from "react";
import { useNetwork } from "../../hooks/useNetwork.js";
import { getHealth } from "../../services/api.js";

const PwaContext = createContext({
  installApp: null,
  canInstall: false,
  installed: false,
  standalone: false,
  native: false,
  apiStatus: "checking",
});

export const usePwa = () => useContext(PwaContext);

export function PwaProvider({ children }) {
  const native = import.meta.env.MODE === "android";
  const [install, setInstall] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [update, setUpdate] = useState(null);
  const [apiStatus, setApiStatus] = useState("checking");
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const online = useNetwork();

  useEffect(() => {
    const prompt = (event) => {
      event.preventDefault();
      setInstall(event);
    };
    const done = () => {
      setInstalled(true);
      setInstall(null);
    };
    window.addEventListener("beforeinstallprompt", prompt);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", prompt);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const checkApi = async () => {
      try {
        await getHealth();
        if (active) setApiStatus("online");
      } catch {
        if (active) setApiStatus("offline");
      }
    };
    checkApi();
    const timer = window.setInterval(checkApi, 20000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (native || !("serviceWorker" in navigator) || !import.meta.env.PROD) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        if (registration.waiting) setUpdate(registration.waiting);
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              setUpdate(worker);
            }
          });
        });
      })
      .catch(() => {});
  }, [native]);

  const installApp = async () => {
    if (!install) return null;
    await install.prompt();
    const result = await install.userChoice;
    setInstall(null);
    return result.outcome;
  };
  const refresh = () => {
    update?.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  return (
    <PwaContext.Provider
      value={{
        installApp,
        canInstall: Boolean(install),
        installed,
        standalone,
        native,
        apiStatus,
      }}
    >
      {children}
      {!online && (
        <div className="connection-banner" role="status">
          Estás sin conexión. La interfaz guardada está disponible; las solicitudes requieren internet.
        </div>
      )}
      {update && (
        <div className="update-banner" role="status">
          Hay una actualización lista. <button onClick={refresh}>Actualizar</button>
        </div>
      )}
    </PwaContext.Provider>
  );
}

export function ApiConnectionBadge() {
  const { apiStatus } = usePwa();
  const labels = {
    checking: "Comprobando backend",
    online: "Backend responde",
    offline: "Backend sin conexión",
  };
  return (
    <span
      className={`api-badge api-${apiStatus}`}
      role="status"
      title="Estado comprobado mediante GET /api/health"
    >
      <i />
      {labels[apiStatus]}
    </span>
  );
}
