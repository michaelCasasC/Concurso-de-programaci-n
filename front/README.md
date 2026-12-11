# AquaLink SD · Frontend

Interfaz PWA para el portal ciudadano y el portal proveedor de AquaLink SD.

## Desarrollo local

1. Copia `.env.example` como `.env` si necesitas cambiar la URL de la API.
2. Ejecuta `npm install`.
3. Ejecuta `npm run dev`.

El servidor de Vite reenvía `/api` a `http://localhost:3000`. La URL de producción se configura con `VITE_API_URL`; para una API servida en el mismo origen, conserva `/api`.

## Compilación y PWA

Ejecuta `npm run build` y luego `npm run preview` para revisar la compilación de producción. El manifiesto y el service worker se generan con `vite-plugin-pwa`. La instalación y el service worker requieren HTTPS, excepto en `localhost`.

Las rutas de `/ciudadano` y `/proveedor` son experiencias de demostración. Los puntos de mapa y los pedidos de respaldo se muestran como ficticios. Los envíos y cambios de estado se realizan exclusivamente a la API y solo se reportan como exitosos cuando el servidor responde.

## API

La capa `src/services/api.js` centraliza las llamadas acordadas: health, registro e inicio de sesión, usuario actual, solicitudes, proveedores, grupos y dashboard. El token Bearer se conserva en `sessionStorage` y se elimina al cerrar sesión o cuando vence. La interfaz no guarda respuestas personales de API en caché. La precarga del service worker cubre únicamente los recursos estáticos de la aplicación.

El frontend usa `GET /health`, `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `GET/POST /solicitudes`, `GET /solicitudes/:id`, `GET /proveedores`, `GET /grupos`, `GET /grupos/:id`, `POST /grupos/generar`, `PATCH /grupos/:id/estado` y `GET /dashboard`. Las pantallas muestran ejemplos claramente rotulados si la API falla; los botones de escritura no simulan confirmaciones.
