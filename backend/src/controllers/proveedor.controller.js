import { proveedorService } from "../services/proveedor.service.js";
import { success } from "../utils/response.js";

export const proveedorController = {
  async list(_request, response) {
    return success(response, await proveedorService.list());
  },
  async get(request, response) {
    return success(response, await proveedorService.get(request.validated.params.id));
  },
};
