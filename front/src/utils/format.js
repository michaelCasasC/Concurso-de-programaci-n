export const money = (value = 0) =>
  new Intl.NumberFormat("es-EC", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
export const number = (value = 0) => new Intl.NumberFormat("es-EC").format(Number(value) || 0);
export const STATUS_LABELS = {
  PENDIENTE: "Pendiente",
  AGRUPADA: "Agrupada",
  CONFIRMADA: "Confirmada",
  EN_CAMINO: "En camino",
  ENTREGADA: "Entregada",
  DISPONIBLE: "Disponible",
};
export const DEMO_REQUESTS = [
  {
    id: "demo-1",
    nombre: "Familia demostrativa",
    sector: "Los Rosales",
    direccion: "Referencia ficticia · Los Rosales",
    latitud: -0.2515,
    longitud: -79.176,
    litros: 1200,
    estado: "AGRUPADA",
    grupoId: "G-01",
    costoEstimado: 8.5,
  },
  {
    id: "demo-2",
    nombre: "Hogar de muestra",
    sector: "La Concordia",
    direccion: "Referencia ficticia · La Concordia",
    latitud: -0.255,
    longitud: -79.171,
    litros: 900,
    estado: "PENDIENTE",
    grupoId: null,
    costoEstimado: 12,
  },
  {
    id: "demo-3",
    nombre: "Solicitud de ejemplo",
    sector: "Centro",
    direccion: "Referencia ficticia · Centro",
    latitud: -0.249,
    longitud: -79.18,
    litros: 1500,
    estado: "EN_CAMINO",
    grupoId: "G-02",
    costoEstimado: 10,
  },
];
