import prisma from '../database/prisma.js';

const groupInclude = {
  proveedor: { select: { id: true, nombreComercial: true } },
  solicitudes: { include: { usuario: { select: { id: true, nombre: true } } }, orderBy: { id: 'asc' } },
};

export const grupoRepository = {
  findMany: (where = {}) => prisma.grupoAbastecimiento.findMany({
    where,
    include: groupInclude,
    orderBy: { createdAt: 'desc' },
  }),
  findById: (id, where = {}) => prisma.grupoAbastecimiento.findFirst({
    where: { id, ...where },
    include: groupInclude,
  }),
};
