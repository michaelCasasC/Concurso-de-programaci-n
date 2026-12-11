import bcrypt from "bcryptjs";
import { usuarioRepository } from "../repositories/usuario.repository.js";
import { HttpError } from "../utils/http-error.js";
import { serializeUser } from "../utils/serializers.js";
import { signAccessToken } from "../middlewares/auth.middleware.js";

export const authService = {
  async registerCitizen(data) {
    const existing = await usuarioRepository.findByEmail(data.correo);
    if (existing)
      throw new HttpError(409, "Ya existe una cuenta con ese correo");
    try {
      const passwordHash = await bcrypt.hash(data.password, 12);
      const user = await usuarioRepository.createCitizen({
        nombre: data.nombre,
        correo: data.correo,
        passwordHash,
        rol: "CIUDADANO",
      });
      return { usuario: serializeUser(user), token: signAccessToken(user) };
    } catch (error) {
      if (error.code === "P2002")
        throw new HttpError(409, "Ya existe una cuenta con ese correo");
      throw error;
    }
  },

  async login(data) {
    const user = await usuarioRepository.findByEmail(data.correo);
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      throw new HttpError(401, "Correo o contraseña incorrectos");
    }
    return { usuario: serializeUser(user), token: signAccessToken(user) };
  },

  async me(auth) {
    const user = await usuarioRepository.findById(auth.userId);
    if (!user)
      throw new HttpError(401, "La cuenta asociada al token ya no existe");
    return serializeUser(user);
  },
};
