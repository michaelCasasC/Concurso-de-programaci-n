const EARTH_RADIUS_KM = 6371;

export function normalizeSector(sector) {
  return sector
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("es");
}

export function haversineKm(first, second) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = toRadians(second.latitud - first.latitud);
  const longitudeDelta = toRadians(second.longitud - first.longitud);
  const latitude1 = toRadians(first.latitud);
  const latitude2 = toRadians(second.latitud);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
