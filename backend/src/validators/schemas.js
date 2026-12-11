import { z } from "zod";

export const solicitudEstados = [
  "PENDIENTE",
  "AGRUPADA",
  "CONFIRMADA",
  "EN_CAMINO",
  "ENTREGADA",
];
export const grupoEstados = [
  "DISPONIBLE",
  "CONFIRMADO",
  "EN_CAMINO",
  "ENTREGADO",
];

export const registerSchema = z
  .object({
    nombre: z.string().trim().min(2).max(80),
    correo: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(128),
  })
  .strict();

export const loginSchema = z
  .object({
    correo: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(1).max(128),
  })
  .strict();

export const solicitudSchema = z
  .object({
    nombre: z.string().trim().min(2).max(80).optional(),
    sector: z.string().trim().min(2).max(100),
    direccion: z.string().trim().min(3).max(160),
    latitud: z.coerce.number().finite().min(-90).max(90),
    longitud: z.coerce.number().finite().min(-180).max(180),
    litros: z.coerce.number().int().min(1).max(10000),
  })
  .strict();

export const solicitudQuerySchema = z
  .object({
    sector: z.string().trim().min(1).max(100).optional(),
    estado: z.enum(solicitudEstados).optional(),
  })
  .strict();

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const providerIdSchema = z
  .object({
    proveedorId: z.coerce.number().int().positive(),
  })
  .strict();

export const groupStateSchema = z
  .object({
    estado: z.enum(grupoEstados),
  })
  .strict();
