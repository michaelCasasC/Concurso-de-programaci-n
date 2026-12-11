import { Router } from "express";
import { grupoController } from "../controllers/grupo.controller.js";
import { optionalAuth, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  groupStateSchema,
  idParamSchema,
  providerIdSchema,
} from "../validators/schemas.js";

const router = Router();
router.use(optionalAuth);

router.get("/", requireRole("CIUDADANO", "PROVEEDOR"), grupoController.list);
router.post(
  "/generar",
  requireRole("PROVEEDOR"),
  validate(providerIdSchema),
  grupoController.generate,
);
router.get(
  "/:id",
  requireRole("CIUDADANO", "PROVEEDOR"),
  validate(idParamSchema, "params"),
  grupoController.get,
);
router.patch(
  "/:id/estado",
  requireRole("PROVEEDOR"),
  validate(idParamSchema, "params"),
  validate(groupStateSchema),
  grupoController.updateStatus,
);

export default router;
