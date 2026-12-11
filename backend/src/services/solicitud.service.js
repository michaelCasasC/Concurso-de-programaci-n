import prisma from "../database/prisma.js";
import { solicitudRepository } from "../repositories/solicitud.repository.js";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { HttpError } from "../utils/http-error.js";
import { serializeRequest } from "../utils/serializers.js";
import { normalizeSector } from "../algorithms/geo.js";

function requestScope(auth) {
  if (auth?.demo) return {};
  if (auth?.rol === "CIUDADANO") return { usuarioId: auth.userId };
  if (auth?.rol === "PROVEEDOR") {
    return {
      OR: [
        { estado: "PENDIENTE", grupoId: null },
        { grupo: { proveedor: { usuarioId: auth.userId } } },
      ],
    };
  }
  throw new HttpError(401, "Autenticación requerida");
}

export const solicitudService = {
  async list(auth, filters) {
    const scope = requestScope(auth);
    const where = {
      ...scope,
      ...(filters.estado ? { estado: filters.estado } : {}),
    };
    const requests = await solicitudRepository.findMany(where);
    return requests
      .filter(
        (request) =>
          !filters.sector ||
          normalizeSector(request.sector) === normalizeSector(filters.sector),
      )
      .map(serializeRequest);
  },

  async create(auth, data) {
    let usuarioId = auth?.userId;
    if (auth?.demo) {
      const demoCitizen = await usuarioRepository.findDemoCitizen();
      if (!demoCitizen)
        throw new HttpError(
          409,
          "Carga los datos ficticios con npm run db:seed",
        );
      usuarioId = demoCitizen.id;
    } else if (auth?.rol !== "CIUDADANO") {
      throw new HttpError(
        auth?.userId ? 403 : 401,
        auth?.userId
          ? "Solo ciudadanos pueden registrar solicitudes"
          : "Autenticación requerida",
      );
    }

    const created = await solicitudRepository.create({
      usuarioId,
      sector: data.sector,
      direccion: data.direccion,
      latitud: data.latitud,
      longitud: data.longitud,
      litros: data.litros,
    });
    return serializeRequest(created);
  },

  async get(auth, id) {
    const scope = requestScope(auth);
    const request = await solicitudRepository.findById(id, scope);
    if (!request) throw new HttpError(404, "Solicitud no encontrada");
    return serializeRequest(request);
  },
};
