import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout, CitizenLayout, ProviderLayout } from "./layouts/Layouts.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import CitizenHome from "./pages/ciudadano/CitizenHome.jsx";
import RequestPage from "./pages/ciudadano/RequestPage.jsx";
import MapPage from "./pages/ciudadano/MapPage.jsx";
import OrdersPage from "./pages/ciudadano/OrdersPage.jsx";
import ProfilePage from "./pages/ciudadano/ProfilePage.jsx";
import ProviderDashboard from "./pages/proveedor/ProviderDashboard.jsx";
import ProviderOrders from "./pages/proveedor/ProviderOrders.jsx";
import SavingsPage from "./pages/SavingsPage.jsx";
import DownloadPage from "./pages/DownloadPage.jsx";
import { PwaProvider } from "./components/pwa/PwaProvider.jsx";

export default function App() {
  return (
    <PwaProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/ahorro" element={<SavingsPage />} />
            <Route path="/descargar" element={<DownloadPage />} />
          </Route>
          <Route path="/ciudadano" element={<CitizenLayout />}>
            <Route index element={<CitizenHome />} />
            <Route path="mapa" element={<MapPage />} />
            <Route path="solicitar" element={<RequestPage />} />
            <Route path="pedidos" element={<OrdersPage />} />
            <Route path="perfil" element={<ProfilePage />} />
          </Route>
          <Route path="/proveedor" element={<ProviderLayout />}>
            <Route index element={<ProviderDashboard />} />
            <Route path="pedidos" element={<ProviderOrders />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </PwaProvider>
  );
}
