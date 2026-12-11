import { haversineKm, normalizeSector } from "./geo.js";

export function groupRequests(requests, provider, maxDistanceKm = 1) {
  const ordered = [...requests].sort(
    (a, b) => b.litros - a.litros || a.id - b.id,
  );
  const groups = [];
  const pendientes = [];

  for (const request of ordered) {
    if (request.litros > provider.capacidadLitros) {
      pendientes.push({
        id: request.id,
        motivo: "La solicitud supera la capacidad del proveedor",
      });
      continue;
    }

    const normalizedSector = normalizeSector(request.sector);
    const group = groups.find(
      (candidate) =>
        candidate.normalizedSector === normalizedSector &&
        candidate.litrosTotales + request.litros <= provider.capacidadLitros &&
        candidate.requests.every(
          (member) => haversineKm(member, request) <= maxDistanceKm,
        ),
    );

    if (group) {
      group.requests.push(request);
      group.litrosTotales += request.litros;
    } else {
      groups.push({
        sector: request.sector.trim().replace(/\s+/g, " "),
        normalizedSector,
        requests: [request],
        litrosTotales: request.litros,
      });
    }
  }

  return { groups, pendientes };
}
