import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Cuenta pública ficticia para pruebas; nunca usar esta contraseña en producción.
const demoPasswordHash = await bcrypt.hash("AquaDemo123!", 10);

const ciudadanos = [
  [
    "Ciudadano demo 01",
    "ciudadano01@example.com",
    "Los Rosales",
    "Calle Demo 1",
    -0.253,
    -79.1754,
    1000,
  ],
  [
    "Ciudadano demo 02",
    "ciudadano02@example.com",
    "Los Rosales",
    "Calle Demo 2",
    -0.2535,
    -79.175,
    1500,
  ],
  [
    "Ciudadano demo 03",
    "ciudadano03@example.com",
    "Los Rosales",
    "Calle Demo 3",
    -0.2528,
    -79.1747,
    2000,
  ],
  [
    "Ciudadano demo 04",
    "ciudadano04@example.com",
    "Los Rosales",
    "Calle Demo 4",
    -0.2525,
    -79.1756,
    2500,
  ],
  [
    "Ciudadano demo 05",
    "ciudadano05@example.com",
    "Los Rosales",
    "Calle Demo 5",
    -0.2532,
    -79.176,
    1000,
  ],
  [
    "Ciudadano demo 06",
    "ciudadano06@example.com",
    "Centro",
    "Calle Demo 6",
    -0.251,
    -79.175,
    1200,
  ],
  [
    "Ciudadano demo 07",
    "ciudadano07@example.com",
    "Centro",
    "Calle Demo 7",
    -0.2515,
    -79.1745,
    800,
  ],
  [
    "Ciudadano demo 08",
    "ciudadano08@example.com",
    "Centro",
    "Calle Demo 8",
    -0.2505,
    -79.1742,
    1600,
  ],
  [
    "Ciudadano demo 09",
    "ciudadano09@example.com",
    "Centro",
    "Calle Demo 9",
    -0.2495,
    -79.1738,
    2400,
  ],
  [
    "Ciudadano demo 10",
    "ciudadano10@example.com",
    "Centro",
    "Calle Demo 10",
    -0.2485,
    -79.173,
    10000,
  ],
  [
    "Ciudadano demo 11",
    "ciudadano11@example.com",
    "Urb. Demo Norte",
    "Calle Demo 11",
    -0.24,
    -79.17,
    900,
  ],
  [
    "Ciudadano demo 12",
    "ciudadano12@example.com",
    "Urb. Demo Norte",
    "Calle Demo 12",
    -0.2405,
    -79.1705,
    1100,
  ],
  [
    "Ciudadano demo 13",
    "ciudadano13@example.com",
    "Urb. Demo Norte",
    "Calle Demo 13",
    -0.241,
    -79.171,
    1700,
  ],
  [
    "Ciudadano demo 14",
    "ciudadano14@example.com",
    "Urb. Demo Norte",
    "Calle Demo 14",
    -0.242,
    -79.172,
    2600,
  ],
  [
    "Ciudadano demo 15",
    "ciudadano15@example.com",
    "Urb. Demo Norte",
    "Calle Demo 15",
    -0.243,
    -79.173,
    700,
  ],
];

const proveedores = [
  {
    correo: "proveedor1@example.com",
    nombre: "Proveedor demo 1",
    nombreComercial: "Aqua Demo 1",
    capacidadLitros: 10000,
    costoPorViajeCentavos: 3000,
  },
  {
    correo: "proveedor2@example.com",
    nombre: "Proveedor demo 2",
    nombreComercial: "Aqua Demo 2",
    capacidadLitros: 6000,
    costoPorViajeCentavos: 2200,
  },
  {
    correo: "proveedor3@example.com",
    nombre: "Proveedor demo 3",
    nombreComercial: "Aqua Demo 3",
    capacidadLitros: 12000,
    costoPorViajeCentavos: 3500,
  },
];

async function main() {
  await prisma.$transaction(async (tx) => {
    await tx.solicitud.deleteMany();
    await tx.grupoAbastecimiento.deleteMany();
    await tx.proveedor.deleteMany();
    await tx.usuario.deleteMany();

    for (const [
      nombre,
      correo,
      sector,
      direccion,
      latitud,
      longitud,
      litros,
    ] of ciudadanos) {
      const usuario = await tx.usuario.create({
        data: {
          nombre,
          correo,
          passwordHash: demoPasswordHash,
          rol: "CIUDADANO",
          solicitudes: {
            create: { sector, direccion, latitud, longitud, litros },
          },
        },
      });
      if (!usuario.id)
        throw new Error(
          `No se pudo crear el usuario de demostración ${correo}`,
        );
    }

    for (const proveedor of proveedores) {
      await tx.usuario.create({
        data: {
          nombre: proveedor.nombre,
          correo: proveedor.correo,
          passwordHash: demoPasswordHash,
          rol: "PROVEEDOR",
          proveedor: {
            create: {
              nombreComercial: proveedor.nombreComercial,
              capacidadLitros: proveedor.capacidadLitros,
              costoPorViajeCentavos: proveedor.costoPorViajeCentavos,
            },
          },
        },
      });
    }
  });

  console.log(
    `Seed completado: ${ciudadanos.length} ciudadanos, ${proveedores.length} proveedores y ${ciudadanos.length} solicitudes ficticias.`,
  );
}

main()
  .catch((error) => {
    console.error("No se pudo cargar el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
