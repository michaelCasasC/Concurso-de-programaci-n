const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const TOKEN_KEY = "aqualink.accessToken";
export function getAuthToken() {
  try { return window.sessionStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setAuthToken(token) {
  try { if (token) window.sessionStorage.setItem(TOKEN_KEY, token); else window.sessionStorage.removeItem(TOKEN_KEY); } catch { /* Private browsing can disable session storage. */ }
}
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}
export async function api(path, options = {}) {
  const { skipAuth = false, ...requestOptions } = options;
  const token = skipAuth ? null : getAuthToken();
  const headers = {
    ...(requestOptions.body ? { "Content-Type": "application/json" } : {}),
    ...requestOptions.headers,
  };
  if (token && !headers.Authorization && !headers.authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...requestOptions,
      headers,
    });
  } catch {
    throw new ApiError("No hay conexión con el servidor. Revisa tu conexión e inténtalo de nuevo.");
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError("El servidor respondió con un formato no reconocido.", response.status);
  }
  if (!response.ok || payload?.success === false) {
    if (response.status === 401 && token) window.dispatchEvent(new Event("aqualink:unauthorized"));
    throw new ApiError(
      payload?.message || `Error del servidor (${response.status}).`,
      response.status,
    );
  }
  return payload?.data ?? payload;
}
export const getRequests = () => api("/solicitudes");
export const getRequestById = (id) => api(`/solicitudes/${encodeURIComponent(id)}`);
export const getHealth = () => api("/health");
export const login = (correo, password) =>
  api("/auth/login", { method: "POST", body: JSON.stringify({ correo, password }), skipAuth: true });
export const registerCitizen = (nombre, correo, password) =>
  api("/auth/register", { method: "POST", body: JSON.stringify({ nombre, correo, password }), skipAuth: true });
export const getCurrentUser = () => api("/auth/me");
export const createRequest = (request) =>
  api("/solicitudes", { method: "POST", body: JSON.stringify(request) });
export const getProviders = () => api("/proveedores");
export const getGroups = () => api("/grupos");
export const getGroupById = (id) => api(`/grupos/${encodeURIComponent(id)}`);
export const generateGroups = (proveedorId) =>
  api("/grupos/generar", { method: "POST", body: JSON.stringify({ proveedorId }) });
export const updateGroupStatus = (id, estado) =>
  api(`/grupos/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) });
export const getDashboard = () => api("/dashboard");
