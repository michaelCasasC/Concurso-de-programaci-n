import prisma from "../database/prisma.js";
import {
  allocateTripCost,
  calculateSavingsCentavos,
} from "../algorithms/costs.js";
import { groupRequests } from "../algorithms/grouping.js";
import { proveedorRepository } from "../repositories/proveedor.repository.js";
import { grupoRepository } from "../repositories/grupo.repository.js";
import { HttpError } from "../utils/http-error.js";
import { serializeGroup } from "../utils/serializers.js";
import {
  canTransitionGroupState,
  requestStateForGroup,
} from "../algorithms/group-status.js";

// Serializa agrupamientos concurrentes dentro de este proceso Node.
let groupingQueue = Promise.resolve();
function serializeGrouping(task) {
  const result = groupingQueue.then(task, task);
  groupingQueue = result.catch(() => {});
  return result;
}

function groupScope(auth) {
  if (auth?.demo) return {};
  if (auth?.rol === "PROVEEDOR")
    return { proveedor: { usuarioId: auth.userId } };
  if (auth?.rol === "CIUDADANO")
    return { solicitudes: { some: { usuarioId: auth.userId } } };
  throw new HttpError(401, "Autenticación requerida");
}

export const grupoService = {
  async list(auth) {
    const groups = await grupoRepository.findMany(groupScope(auth));
    return groups.map((group) =>
      serializeGroup(
        group,
        auth?.rol === "CIUDADANO"
          ? (request) => request.usuarioId === auth.userId
          : () => true,
      ),
    );
  },

  async get(auth, id) {
    const group = await grupoRepository.findById(id, groupScope(auth));
    if (!group) throw new HttpError(404, "Grupo no encontrado");
    return serializeGroup(
      group,
      auth?.rol === "CIUDADANO"
        ? (request) => request.usuarioId === auth.userId
        : () => true,
    );
  },

  generate(auth, proveedorId) {
    return serializeGrouping(async () =>
      prisma.$transaction(async (tx) => {
        const provider = await tx.proveedor.findUnique({
          where: { id: proveedorId },
        });
        if (!provider) throw new HttpError(404, "Proveedor no encontrado");
        if (!provider.disponible)
          throw new HttpError(409, "El proveedor no está disponible");
        if (!auth?.demo && provider.usuarioId !== auth?.userId) {
          throw new HttpError(
            403,
            "Solo puedes agrupar pedidos para tu propio proveedor",
          );
        }

        const pending = await tx.solicitud.findMany({
          where: { estado: "PENDIENTE", grupoId: null },
          orderBy: [{ litros: "desc" }, { id: "asc" }],
          include: { usuario: { select: { id: true, nombre: true } } },
        });
        const result = groupRequests(pending, provider);
        const createdGroups = [];

        for (const candidate of result.groups) {
          const costShares = allocateTripCost(
            provider.costoPorViajeCentavos,
            candidate.requests,
          );
          const ahorroEstimadoCentavos = calculateSavingsCentavos(
            candidate.requests.length,
            provider.costoPorViajeCentavos,
            provider.costoPorViajeCentavos,
          );
          const group = await tx.grupoAbastecimiento.create({
            data: {
              proveedorId,
              sector: candidate.sector,
              capacidadLitros: provider.capacidadLitros,
              litrosTotales: candidate.litrosTotales,
              costoTotalCentavos: provider.costoPorViajeCentavos,
              costoIndividualReferenciaCentavos: provider.costoPorViajeCentavos,
              ahorroEstimadoCentavos,
            },
          });

          for (const share of costShares) {
            const updated = await tx.solicitud.updateMany({
              where: { id: share.id, estado: "PENDIENTE", grupoId: null },
              data: {
                grupoId: group.id,
                estado: "AGRUPADA",
                costoEstimadoCentavos: share.costoEstimadoCentavos,
              },
            });
            if (updated.count !== 1)
              throw new HttpError(
                409,
                "Una solicitud cambió durante el agrupamiento; inténtalo nuevamente",
              );
          }
          createdGroups.push(
            await tx.grupoAbastecimiento.findUnique({
              where: { id: group.id },
              include: {
                proveedor: { select: { id: true, nombreComercial: true } },
                solicitudes: {
                  include: { usuario: { select: { id: true, nombre: true } } },
                  orderBy: { id: "asc" },
                },
              },
            }),
          );
        }

        const remaining = await tx.solicitud.findMany({
          where: { estado: "PENDIENTE", grupoId: null },
          select: { id: true },
        });
        const pendingReasons = new Map(
          result.pendientes.map((entry) => [entry.id, entry.motivo]),
        );
        return {
          gruposGenerados: createdGroups.map((group) => serializeGroup(group)),
          solicitudesPendientes: remaining.length,
          motivosPendientes: remaining.map((item) => ({
            id: item.id,
            motivo:
              pendingReasons.get(item.id) ||
              "No se encontró un grupo geográfico y de capacidad compatible",
          })),
          litrosAgrupados: createdGroups.reduce(
            (sum, group) => sum + group.litrosTotales,
            0,
          ),
          capacidadUtilizada: createdGroups.map((group) => ({
            grupoId: group.id,
            litros: group.litrosTotales,
            capacidad: group.capacidadLitros,
            porcentaje: (group.litrosTotales / group.capacidadLitros) * 100,
          })),
          costosDistribuidos: createdGroups.flatMap((group) =>
            group.solicitudes.map((request) => ({
              solicitudId: request.id,
              costoEstimado: request.costoEstimadoCentavos / 100,
            })),
          ),
          ahorroEstimado:
            createdGroups.reduce(
              (sum, group) => sum + group.ahorroEstimadoCentavos,
              0,
            ) / 100,
          notaAhorro:
            "Comparación hipotética con un viaje independiente al mismo costo; no es tarifa oficial ni ahorro comprobado.",
        };
      }),
    );
  },

  async updateStatus(auth, id, estado) {
    return prisma.$transaction(async (tx) => {
      const where =
        auth?.rol === "PROVEEDOR"
          ? { id, proveedor: { usuarioId: auth.userId } }
          : { id };
      const group = await tx.grupoAbastecimiento.findFirst({ where });
      if (!group) throw new HttpError(404, "Grupo no encontrado");
      if (!canTransitionGroupState(group.estado, estado))
        throw new HttpError(
          409,
          `Transición inválida: ${group.estado} no puede pasar a ${estado}`,
        );

      await tx.grupoAbastecimiento.update({ where: { id }, data: { estado } });
      await tx.solicitud.updateMany({
        where: { grupoId: id },
        data: { estado: requestStateForGroup(estado) },
      });
      const updated = await tx.grupoAbastecimiento.findUnique({
        where: { id },
        include: {
          proveedor: { select: { id: true, nombreComercial: true } },
          solicitudes: {
            include: { usuario: { select: { id: true, nombre: true } } },
            orderBy: { id: "asc" },
          },
        },
      });
      return serializeGroup(updated);
    });
  },
};
