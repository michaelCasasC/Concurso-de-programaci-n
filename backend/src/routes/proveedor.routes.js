import { Router } from "express";
import { proveedorController } from "../controllers/proveedor.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { idParamSchema } from "../validators/schemas.js";

const router = Router();
router.get("/", proveedorController.list);
router.get("/:id", validate(idParamSchema, "params"), proveedorController.get);

export default router;
