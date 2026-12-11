import { proveedorRepository } from "../repositories/proveedor.repository.js";
import { HttpError } from "../utils/http-error.js";
import { serializeProvider } from "../utils/serializers.js";

export const proveedorService = {
  async list() {
    return (await proveedorRepository.findMany({ disponible: true })).map(
      serializeProvider,
    );
  },
  async get(id) {
    const provider = await proveedorRepository.findById(id);
    if (!provider) throw new HttpError(404, "Proveedor no encontrado");
    return serializeProvider(provider);
  },
};
