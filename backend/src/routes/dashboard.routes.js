import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller.js";
import { optionalAuth, requireRole } from "../middlewares/auth.middleware.js";

const router = Router();
router.get(
  "/",
  optionalAuth,
  requireRole("CIUDADANO", "PROVEEDOR"),
  dashboardController.get,
);

export default router;
