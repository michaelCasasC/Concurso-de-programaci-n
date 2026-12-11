import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import {
  SiteLayout,
  CitizenLayout,
  ProviderLayout,
} from "./layouts/Layouts.jsx";
import Loading from "./components/Loading.jsx";
import { PwaProvider } from "./components/pwa/PwaProvider.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";

const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const CitizenHome = lazy(() => import("./pages/ciudadano/CitizenHome.jsx"));
const RequestPage = lazy(() => import("./pages/ciudadano/RequestPage.jsx"));
const MapPage = lazy(() => import("./pages/ciudadano/MapPage.jsx"));
const OrdersPage = lazy(() => import("./pages/ciudadano/OrdersPage.jsx"));
const ProfilePage = lazy(() => import("./pages/ciudadano/ProfilePage.jsx"));
const ProviderDashboard = lazy(
  () => import("./pages/proveedor/ProviderDashboard.jsx"),
);
const ProviderOrders = lazy(
  () => import("./pages/proveedor/ProviderOrders.jsx"),
);
const SavingsPage = lazy(() => import("./pages/SavingsPage.jsx"));
const DownloadPage = lazy(() => import("./pages/DownloadPage.jsx"));
const AccessPage = lazy(() => import("./pages/AccessPage.jsx"));

export default function App() {
  return (
    <PwaProvider>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/ahorro" element={<SavingsPage />} />
                <Route path="/descargar" element={<DownloadPage />} />
                <Route path="/acceso" element={<AccessPage />} />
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
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </PwaProvider>
  );
}
