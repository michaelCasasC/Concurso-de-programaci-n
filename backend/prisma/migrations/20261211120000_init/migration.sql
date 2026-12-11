-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'CIUDADANO',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Proveedor" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuarioId" INTEGER NOT NULL,
    "nombreComercial" TEXT NOT NULL,
    "telefono" TEXT,
    "capacidadLitros" INTEGER NOT NULL,
    "costoPorViajeCentavos" INTEGER NOT NULL,
    "disponible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Proveedor_capacidad_positiva_check" CHECK ("capacidadLitros" > 0),
    CONSTRAINT "Proveedor_costo_positivo_check" CHECK ("costoPorViajeCentavos" > 0),
    CONSTRAINT "Proveedor_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Solicitud" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "usuarioId" INTEGER NOT NULL,
    "grupoId" INTEGER,
    "sector" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "latitud" REAL NOT NULL,
    "longitud" REAL NOT NULL,
    "litros" INTEGER NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "costoEstimadoCentavos" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Solicitud_litros_rango_check" CHECK ("litros" BETWEEN 1 AND 10000),
    CONSTRAINT "Solicitud_latitud_rango_check" CHECK ("latitud" BETWEEN -90 AND 90),
    CONSTRAINT "Solicitud_longitud_rango_check" CHECK ("longitud" BETWEEN -180 AND 180),
    CONSTRAINT "Solicitud_costo_no_negativo_check" CHECK ("costoEstimadoCentavos" IS NULL OR "costoEstimadoCentavos" >= 0),
    CONSTRAINT "Solicitud_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Solicitud_grupoId_fkey" FOREIGN KEY ("grupoId") REFERENCES "GrupoAbastecimiento" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "GrupoAbastecimiento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "proveedorId" INTEGER NOT NULL,
    "sector" TEXT NOT NULL,
    "capacidadLitros" INTEGER NOT NULL,
    "litrosTotales" INTEGER NOT NULL DEFAULT 0,
    "costoTotalCentavos" INTEGER NOT NULL,
    "costoIndividualReferenciaCentavos" INTEGER NOT NULL,
    "ahorroEstimadoCentavos" INTEGER NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'DISPONIBLE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Grupo_capacidad_positiva_check" CHECK ("capacidadLitros" > 0),
    CONSTRAINT "Grupo_litros_dentro_capacidad_check" CHECK ("litrosTotales" BETWEEN 0 AND "capacidadLitros"),
    CONSTRAINT "Grupo_costos_no_negativos_check" CHECK ("costoTotalCentavos" >= 0 AND "costoIndividualReferenciaCentavos" >= 0 AND "ahorroEstimadoCentavos" >= 0),
    CONSTRAINT "GrupoAbastecimiento_proveedorId_fkey" FOREIGN KEY ("proveedorId") REFERENCES "Proveedor" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "Proveedor_usuarioId_key" ON "Proveedor"("usuarioId");

-- CreateIndex
CREATE INDEX "Proveedor_disponible_idx" ON "Proveedor"("disponible");

-- CreateIndex
CREATE INDEX "Solicitud_estado_grupoId_idx" ON "Solicitud"("estado", "grupoId");

-- CreateIndex
CREATE INDEX "Solicitud_sector_estado_idx" ON "Solicitud"("sector", "estado");

-- CreateIndex
CREATE INDEX "Solicitud_usuarioId_createdAt_idx" ON "Solicitud"("usuarioId", "createdAt");

-- CreateIndex
CREATE INDEX "GrupoAbastecimiento_proveedorId_estado_idx" ON "GrupoAbastecimiento"("proveedorId", "estado");

-- CreateIndex
CREATE INDEX "GrupoAbastecimiento_sector_estado_idx" ON "GrupoAbastecimiento"("sector", "estado");

