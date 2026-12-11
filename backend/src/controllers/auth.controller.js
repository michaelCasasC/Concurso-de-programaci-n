import { authService } from "../services/auth.service.js";
import { success } from "../utils/response.js";

export const authController = {
  async register(request, response) {
    return success(
      response,
      await authService.registerCitizen(request.validated.body),
      201,
    );
  },
  async login(request, response) {
    return success(response, await authService.login(request.validated.body));
  },
  async me(request, response) {
    return success(response, await authService.me(request.auth));
  },
};
