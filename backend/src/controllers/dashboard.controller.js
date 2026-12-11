import { dashboardService } from "../services/dashboard.service.js";
import { success } from "../utils/response.js";

export const dashboardController = {
  async get(request, response) {
    return success(response, await dashboardService.get(request.auth));
  },
};
