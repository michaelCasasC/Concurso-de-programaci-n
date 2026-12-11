# AquaLink SD Backend

API REST modular con Express 5, Prisma 6 y SQLite. El frontend está en `../front/` y consume la API mediante `/api`.

## Requisitos e inicio

Requiere Node.js 24.x (también compatible con Node 20.19+ o 22.12+) y npm.

Desde `backend/`:

```powershell
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

La base persiste en `prisma/aqualink.db`; `file:./aqualink.db` se resuelve junto a `prisma/schema.prisma`. La migración versionada está en `prisma/migrations/`. Ejecuta `npm run db:deploy` en un entorno que ya tenga migraciones. `npm run db:studio` abre Prisma Studio y `npm test` corre pruebas unitarias y de integración.

El seed reinicia los registros de desarrollo para dejar una demostración reproducible. No ejecutes `npm run db:seed` contra una base con datos que deban conservarse.

## Entidades y reglas

- `Usuario`: correo único, hash de contraseña y rol `CIUDADANO` o `PROVEEDOR`.
- `Proveedor`: perfil de usuario, capacidad en litros, costo de viaje en centavos y disponibilidad.
- `Solicitud`: usuario, dirección, coordenadas, litros, estado y costo compartido.
- `GrupoAbastecimiento`: viaje del proveedor con solicitudes, ocupación, costos y ahorro estimado.

Los importes se guardan en centavos enteros. La migración añade restricciones SQLite para litros, coordenadas, capacidades y costos. Las relaciones e índices cubren filtros por estado, sector, propietario y proveedor.

El algoritmo aplica Haversine (radio terrestre 6.371 km) y una heurística voraz: ordena por litros descendentes e ID ascendente y coloca cada solicitud en el primer viaje del mismo sector normalizado donde cabe y está a no más de 1 km de cada integrante. Su tiempo es O(n²) en el peor caso y no garantiza el óptimo global. Las solicitudes mayores a la capacidad elegida quedan pendientes con su motivo. La distribución en centavos usa mayores residuos y desempata por ID, de modo que las partes suman exactamente el costo del viaje.

El ahorro es una comparación hipotética con un viaje individual por hogar al precio de referencia configurado; no es tarifa oficial ni ahorro comprobado.

## API

Todas las rutas devuelven `{ "success": true, "data": ... }` o `{ "success": false, "message": ... }`. Los importes de respuesta están expresados en dólares; SQLite los conserva como centavos. Las respuestas API llevan `Cache-Control: no-store`.

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/health` | Público; comprueba SQLite |
| POST | `/api/auth/register` | Público; registra ciudadanos |
| POST | `/api/auth/login` | Público; devuelve `usuario` y token Bearer JWT |
| GET | `/api/auth/me` | JWT |
| GET, POST | `/api/solicitudes` | Ciudadano: propias; proveedor: pendientes y asignadas. POST crea una solicitud |
| GET | `/api/solicitudes/:id` | Propietario o proveedor asignado |
| GET | `/api/proveedores`, `/api/proveedores/:id` | Público; datos no sensibles |
| GET | `/api/grupos`, `/api/grupos/:id` | Grupos dentro del alcance del usuario |
| POST | `/api/grupos/generar` | Proveedor dueño del perfil; en demo acepta `proveedorId` |
| PATCH | `/api/grupos/:id/estado` | Proveedor dueño; avanza CONFIRMADO → EN_CAMINO → ENTREGADO |
| GET | `/api/dashboard` | Indicadores calculados desde SQLite |
| GET | `/api/docs` | Swagger UI / OpenAPI |

Registro: `{ "nombre": "Ciudadana de prueba", "correo": "persona@example.com", "password": "ClaveSegura123" }`. Solicitud: `{ "sector": "Los Rosales", "direccion": "Referencia", "latitud": -0.253, "longitud": -79.1754, "litros": 1500 }`. El usuario se toma del JWT y no del cuerpo.

### Autenticación y modo demostración

Las cuentas se validan con bcryptjs y los JWT se firman con `JWT_SECRET` (`JWT_EXPIRES_IN`, 8 h por defecto). El registro público solo crea ciudadanos; los proveedores se cargan con el seed. No se devuelven hashes.

`DEMO_MODE=true` está pensado solo para desarrollo y permite probar la PWA sin login. Sin token, las operaciones se atribuyen al primer ciudadano ficticio; los datos del seed son ficticios. El modo demo queda desactivado siempre que `NODE_ENV=production`. En producción, define un `JWT_SECRET` aleatorio de al menos 32 caracteres y `DEMO_MODE=false`. Las credenciales seed son `proveedor1@example.com` (también `ciudadano01@example.com`) con contraseña ficticia `AquaDemo123!`; cámbialas o elimina las cuentas de demostración antes de un despliegue real.

## PWA y producción

En desarrollo el proxy Vite ya dirige `/api` a `http://localhost:3000`. El backend escucha en `0.0.0.0:3000` por defecto; `PORT`, `HOST` y la lista separada por comas `CORS_ORIGINS` son configurables. Para probar en una red local, inicia Vite con `npm run dev -- --host 0.0.0.0` y permite el origen del dispositivo en `CORS_ORIGINS`.

Con `NODE_ENV=production`, Express sirve `../front/dist/` si existe y aplica fallback de React Router a `index.html`; las rutas `/api` mantienen su respuesta JSON. El manifiesto y Service Worker tienen política `no-cache` para permitir actualizaciones de la PWA. En alojamiento separado, frontend y API deben usar HTTPS. En un mismo origen, el proveedor de alojamiento debe terminar TLS delante de Express.

SQLite requiere almacenamiento persistente. En servicios gratuitos con disco efímero, la base puede desaparecer al reiniciar o desplegar; usa almacenamiento persistente o conserva esos datos fuera del servicio.

## Seed y pruebas

**Hospedaje gratuito:** Render ofrece servicios web HTTPS, pero el disco del plan gratuito es efímero y no admite discos persistentes. Sirve para una demostración con datos desechables; no conserva esta base SQLite tras suspenderse o desplegar. Para persistencia se requiere un volumen duradero o una base administrada. [Filesystem de Render Free](https://render.com/docs/free), [servicios web de Render](https://render.com/docs/web-services).

La PWA actual puede usar el modo demo. El frontend aún no tiene formulario de acceso ni envía JWT; antes de poner `DEMO_MODE=false` en un despliegue de usuarios, la interfaz debe integrar `POST /api/auth/login` y enviar el token en `Authorization: Bearer <token>`.

El seed produce 15 hogares, 3 proveedores ficticios y 15 solicitudes en tres sectores. Las cinco solicitudes cercanas de Los Rosales suman 8.000 L; con el proveedor de 10.000 L y viaje de $30, el escenario da 80 % de ocupación, referencia hipotética de $150 y ahorro hipotético de $120.

`npm test` cubre Haversine, normalización, agrupamiento, límites de capacidad, reparto exacto de centavos, registro e inicio de sesión, control de acceso, estados, dashboard y persistencia con una base SQLite separada. Las pruebas eliminan su propia base temporal al terminar.
