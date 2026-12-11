import prisma from '../database/prisma.js';

export const solicitudRepository = {
  create: (data) => prisma.solicitud.create({ data, include: { usuario: true } }),
  findById: (id, where = {}) => prisma.solicitud.findFirst({ where: { id, ...where }, include: { usuario: true } }),
  findMany: (where) => prisma.solicitud.findMany({
    where,
    include: { usuario: { select: { id: true, nombre: true } } },
    orderBy: { createdAt: 'desc' },
  }),
  findPending: () => prisma.solicitud.findMany({
    where: { estado: 'PENDIENTE', grupoId: null },
    orderBy: [{ litros: 'desc' }, { id: 'asc' }],
    include: { usuario: { select: { id: true, nombre: true } } },
  }),
};
