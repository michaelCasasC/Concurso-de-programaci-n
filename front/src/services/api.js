const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}
export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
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
  if (!response.ok || payload?.success === false)
    throw new ApiError(
      payload?.message || `Error del servidor (${response.status}).`,
      response.status,
    );
  return payload?.data ?? payload;
}
export const getRequests = () => api("/solicitudes");
export const createRequest = (request) =>
  api("/solicitudes", { method: "POST", body: JSON.stringify(request) });
export const getProviders = () => api("/proveedores");
export const getGroups = () => api("/grupos");
export const generateGroups = (proveedorId) =>
  api("/grupos/generar", { method: "POST", body: JSON.stringify({ proveedorId }) });
export const updateGroupStatus = (id, estado) =>
  api(`/grupos/${id}/estado`, { method: "PATCH", body: JSON.stringify({ estado }) });
export const getDashboard = () => api("/dashboard");
