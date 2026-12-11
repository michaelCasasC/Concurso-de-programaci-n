import { grupoService } from "../services/grupo.service.js";
import { success } from "../utils/response.js";

export const grupoController = {
  async list(request, response) {
    return success(response, await grupoService.list(request.auth));
  },
  async get(request, response) {
    return success(
      response,
      await grupoService.get(request.auth, request.validated.params.id),
    );
  },
  async generate(request, response) {
    return success(
      response,
      await grupoService.generate(request.auth, request.validated.body.proveedorId),
    );
  },
  async updateStatus(request, response) {
    return success(
      response,
      await grupoService.updateStatus(
        request.auth,
        request.validated.params.id,
        request.validated.body.estado,
      ),
    );
  },
};
