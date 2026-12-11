import { Router } from "express";
import prisma from "../database/prisma.js";

const router = Router();

router.get("/", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return response.status(200).json({
      success: true,
      data: { status: "ok", database: "ok", service: "AquaLink SD API", timestamp: new Date().toISOString() },
    });
  } catch {
    return response.status(503).json({
      success: false,
      message: "El servicio de persistencia no está disponible",
    });
  }
});

export default router;
