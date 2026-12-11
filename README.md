# AquaLink SD

AquaLink SD es una aplicación web progresiva (PWA) para coordinar pedidos comunitarios de agua. Las familias registran solicitudes con su sector, dirección, ubicación y cantidad de litros; los proveedores consultan los pedidos pendientes, los agrupan según cercanía y capacidad, y actualizan el estado de las entregas.

## Tecnologías

- **Frontend:** React 19, Vite, React Router, Leaflet y React Leaflet para mapas, Recharts para gráficos, Lucide React para iconos y `vite-plugin-pwa` para la PWA.
- **Backend:** Node.js, Express 5 y API REST.
- **Datos:** Prisma ORM y SQLite.
- **Autenticación:** JWT y bcryptjs; los perfiles tienen rol `CIUDADANO` o `PROVEEDOR`.
- **Pruebas del backend:** Vitest y Supertest.

## Requisitos

Instala Node.js 20.19+ (o 22.12+) y npm. Abre dos terminales en la carpeta del proyecto para mantener el backend y el frontend ejecutándose a la vez.

## Ejecución local

### 1. Preparar la API

En la primera terminal:

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

La API queda disponible en `http://localhost:3000/api`. Comprueba la conexión en `http://localhost:3000/api/health` y consulta la documentación de rutas en `http://localhost:3000/api/docs`.

`npm run db:seed` carga datos ficticios y reinicia los registros de desarrollo. Úsalo solo si no necesitas conservar los datos actuales. Para iniciar la API después de la preparación, basta con `cd backend` y `npm run dev`.

### 2. Iniciar la interfaz

En la segunda terminal:

```powershell
cd front
npm install
Copy-Item .env.example .env
npm run dev
```

Abre la dirección local que muestre Vite, normalmente `http://localhost:5173`. En desarrollo, Vite reenvía las llamadas `/api` al backend en el puerto 3000.

### Cuentas de demostración

Después de cargar el seed, puedes entrar como proveedor con `proveedor1@example.com` y la contraseña `AquaDemo123!`. El seed también crea cuentas ficticias de ciudadanía, por ejemplo `ciudadano01@example.com`, con esa misma contraseña. El formulario público de registro crea cuentas de ciudadano; las cuentas de proveedor de demostración las crea el seed.

## Funciones principales

- Registro e inicio de sesión por rol.
- Creación y consulta de pedidos ciudadanos, incluidos sus estados y ubicación en el mapa.
- Consulta de solicitudes pendientes desde el portal del proveedor; la lista se actualiza al enfocar la página y cada 20 segundos, y también puede actualizarse manualmente.
- Agrupación de pedidos cercanos que caben en la capacidad del proveedor.
- Seguimiento de grupos y estados de entrega.
- Panel de métricas y PWA instalable desde un navegador compatible.

## Comandos útiles

Desde `backend/`:

```powershell
npm test                 # Ejecuta las pruebas de la API
npm run db:studio        # Abre Prisma Studio
```

Desde `front/`:

```powershell
npm run build            # Genera la versión de producción y los recursos PWA
npm run preview          # Sirve localmente la compilación
```

## Configuración

Los archivos `.env.example` de cada carpeta contienen las variables de configuración. El backend usa `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGINS` y `DEMO_MODE`. El frontend usa `VITE_API_URL` y `API_PROXY_TARGET`; para desarrollo local, los valores predeterminados apuntan al backend local. Cambia las claves secretas y desactiva el modo demo antes de desplegar para usuarios reales. No publiques archivos `.env` ni credenciales reales.

Para más detalles de cada componente, consulta [backend/README.md](backend/README.md) y [front/README.md](front/README.md).
