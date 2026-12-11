import prisma from "../database/prisma.js";

export const usuarioRepository = {
  findById: (id) => prisma.usuario.findUnique({ where: { id } }),
  findByEmail: (correo) => prisma.usuario.findUnique({ where: { correo } }),
  findDemoCitizen: () =>
    prisma.usuario.findFirst({
      where: { rol: "CIUDADANO" },
      orderBy: { id: "asc" },
    }),
  createCitizen: (data) => prisma.usuario.create({ data }),
};
