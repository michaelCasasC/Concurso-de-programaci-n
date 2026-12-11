import { Router } from "express";
import { solicitudController } from "../controllers/solicitud.controller.js";
import { optionalAuth, requireRole } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  idParamSchema,
  solicitudQuerySchema,
  solicitudSchema,
} from "../validators/schemas.js";

const router = Router();
router.use(optionalAuth);

router.get(
  "/",
  requireRole("CIUDADANO", "PROVEEDOR"),
  validate(solicitudQuerySchema, "query"),
  solicitudController.list,
);
router.post(
  "/",
  requireRole("CIUDADANO"),
  validate(solicitudSchema),
  solicitudController.create,
);
router.get(
  "/:id",
  requireRole("CIUDADANO", "PROVEEDOR"),
  validate(idParamSchema, "params"),
  solicitudController.get,
);

export default router;
