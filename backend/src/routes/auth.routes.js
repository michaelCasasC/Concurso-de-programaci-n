import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { optionalAuth, requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", optionalAuth, requireAuth, authController.me);

export default router;
