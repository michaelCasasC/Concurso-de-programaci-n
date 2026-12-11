import prisma from '../database/prisma.js';

export const proveedorRepository = {
  findMany: (where = {}) => prisma.proveedor.findMany({
    where,
    include: { usuario: { select: { nombre: true } } },
    orderBy: { id: 'asc' },
  }),
  findById: (id) => prisma.proveedor.findUnique({
    where: { id },
    include: { usuario: { select: { nombre: true } } },
  }),
  findByUserId: (usuarioId) => prisma.proveedor.findUnique({ where: { usuarioId } }),
};
