# AquaLink SD Backend

Backend Express con Prisma ORM y SQLite. La fase actual define el modelo relacional y prepara datos ficticios; todavía no implementa endpoints de solicitudes ni autenticación.

## Requisitos

- Node.js 20.19+, 22.12+ o 24.x.
- npm.

## Instalación y base de datos

Desde esta carpeta (`backend/`):

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
```

`DATABASE_URL="file:./aqualink.db"` se resuelve respecto a `prisma/schema.prisma`; el archivo persistente queda en `backend/prisma/aqualink.db`. Las migraciones versionadas están en `prisma/migrations/` y deben conservarse en Git; la base local queda excluida.

Para revisar una base ya creada en otro entorno, usa `npm run db:deploy`. Para abrir Prisma Studio, ejecuta `npm run db:studio`.

> **Aviso:** `npm run db:seed` reemplaza los registros de las cuatro entidades para que la demostración sea reproducible. Úsalo solo en la base de desarrollo o demostración.

## Servidor

```powershell
npm run dev
```

El servidor usa `PORT` (3000 por defecto) y `CORS_ORIGINS` (`http://localhost:5173` por defecto). La única ruta de API implementada por ahora es `GET /api/health`.

## Modelo

- `Usuario` tiene rol `CIUDADANO` o `PROVEEDOR`; puede tener solicitudes y, opcionalmente, un perfil de proveedor.
- `Proveedor` guarda capacidad en litros y costo por viaje en centavos.
- `Solicitud` pertenece a un ciudadano y puede asociarse a un grupo; litros, estado, coordenadas y costo estimado tienen restricciones e índices.
- `GrupoAbastecimiento` representa un viaje y pertenece a un proveedor.

Los costos se almacenan como centavos enteros. La migración agrega restricciones `CHECK` para valores positivos, cantidades y coordenadas dentro de sus rangos. SQLite guarda los enums como texto y Prisma valida los valores permitidos.

## Datos de demostración

El seed crea 15 ciudadanos, 3 proveedores ficticios y 15 solicitudes pendientes en tres sectores. Cinco solicitudes cercanas de Los Rosales suman 8.000 litros; el escenario permite comprobar después la agrupación de un viaje con 80 % de ocupación en el proveedor de 10.000 litros.

Los correos usan `example.com`. Los `passwordHash` son marcadores de seed, no hashes de inicio de sesión; las cuentas no sirven para autenticarse. No se usan datos personales reales.
