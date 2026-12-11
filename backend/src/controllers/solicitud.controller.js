import { solicitudService } from "../services/solicitud.service.js";
import { success } from "../utils/response.js";

export const solicitudController = {
  async list(request, response) {
    return success(
      response,
      await solicitudService.list(request.auth, request.validated.query),
    );
  },
  async create(request, response) {
    return success(
      response,
      await solicitudService.create(request.auth, request.validated.body),
      201,
    );
  },
  async get(request, response) {
    return success(
      response,
      await solicitudService.get(request.auth, request.validated.params.id),
    );
  },
};
