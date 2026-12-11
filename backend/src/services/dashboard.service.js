import prisma from "../database/prisma.js";
import { HttpError } from "../utils/http-error.js";

function scopes(auth) {
  if (auth?.demo) return { requests: {}, groups: {} };
  if (auth?.rol === "CIUDADANO") {
    return {
      requests: { usuarioId: auth.userId },
      groups: { solicitudes: { some: { usuarioId: auth.userId } } },
    };
  }
  if (auth?.rol === "PROVEEDOR") {
    return {
      requests: {
        OR: [
          { estado: "PENDIENTE", grupoId: null },
          { grupo: { proveedor: { usuarioId: auth.userId } } },
        ],
      },
      groups: { proveedor: { usuarioId: auth.userId } },
    };
  }
  throw new HttpError(401, "Autenticación requerida");
}

export const dashboardService = {
  async get(auth) {
    const { requests: requestWhere, groups: groupWhere } = scopes(auth);
    const [requests, groups] = await Promise.all([
      prisma.solicitud.findMany({
        where: requestWhere,
        select: {
          id: true,
          sector: true,
          litros: true,
          estado: true,
          grupoId: true,
          costoEstimadoCentavos: true,
        },
      }),
      prisma.grupoAbastecimiento.findMany({
        where: groupWhere,
        include: {
          solicitudes: {
            select: {
              usuarioId: true,
              litros: true,
              costoEstimadoCentavos: true,
            },
          },
        },
      }),
    ]);

    const totalsBySector = new Map();
    const totalsByState = new Map();
    for (const request of requests) {
      const sector = totalsBySector.get(request.sector) || {
        sector: request.sector,
        solicitudes: 0,
        litros: 0,
      };
      sector.solicitudes += 1;
      sector.litros += request.litros;
      totalsBySector.set(request.sector, sector);
      totalsByState.set(
        request.estado,
        (totalsByState.get(request.estado) || 0) + 1,
      );
    }

    const citizenMode = auth?.rol === "CIUDADANO";
    let costoReferenciaCentavos = 0;
    let costoColectivoCentavos = 0;
    let ahorroCentavos = 0;
    const occupiedGroups = groups.map((group) => {
      const households = citizenMode
        ? group.solicitudes.filter(
            (request) => request.usuarioId === auth.userId,
          )
        : group.solicitudes;
      const groupSavings = citizenMode
        ? households.reduce(
            (sum, request) =>
              sum +
              group.costoIndividualReferenciaCentavos -
              (request.costoEstimadoCentavos || 0),
            0,
          )
        : group.ahorroEstimadoCentavos;
      const groupReference = citizenMode
        ? households.length * group.costoIndividualReferenciaCentavos
        : group.solicitudes.length * group.costoIndividualReferenciaCentavos;
      const groupCost = citizenMode
        ? households.reduce(
            (sum, request) => sum + (request.costoEstimadoCentavos || 0),
            0,
          )
        : group.costoTotalCentavos;
      costoReferenciaCentavos += groupReference;
      costoColectivoCentavos += groupCost;
      ahorroCentavos += groupSavings;
      return {
        grupoId: group.id,
        sector: group.sector,
        litrosTotales: group.litrosTotales,
        capacidad: group.capacidadLitros,
        ocupacionPorcentaje: group.capacidadLitros
          ? (group.litrosTotales / group.capacidadLitros) * 100
          : 0,
      };
    });

    const totalSolicitudes = requests.length;
    const solicitudesPendientes = requests.filter(
      (request) => request.estado === "PENDIENTE",
    ).length;
    const litrosSolicitados = requests.reduce(
      (sum, request) => sum + request.litros,
      0,
    );
    const entregadas = requests.filter(
      (request) => request.estado === "ENTREGADA",
    );
    const data = {
      totalSolicitudes,
      solicitudesPendientes,
      pedidosColectivos: groups.length,
      litrosSolicitados,
      litrosEntregados: entregadas.reduce(
        (sum, request) => sum + request.litros,
        0,
      ),
      hogaresAtendidos: entregadas.length,
      viajesPlanificados: groups.filter((group) => group.estado !== "ENTREGADO")
        .length,
      ahorroEstimado: ahorroCentavos / 100,
      costoReferenciaTotal: costoReferenciaCentavos / 100,
      costoColectivoTotal: costoColectivoCentavos / 100,
      demandaPorSector: [...totalsBySector.values()].sort((a, b) =>
        a.sector.localeCompare(b.sector),
      ),
      solicitudesPorEstado: [...totalsByState.entries()].map(
        ([estado, cantidad]) => ({ estado, cantidad }),
      ),
      ocupacionPorGrupo: occupiedGroups,
    };

    return {
      ...data,
      // Aliases consumed by the current provider dashboard.
      solicitudes: data.totalSolicitudes,
      pendientes: data.solicitudesPendientes,
      grupos: data.pedidosColectivos,
    };
  },
};
