# AquaLink SD · Frontend

Interfaz PWA para el portal ciudadano y el portal proveedor de AquaLink SD.

## Desarrollo local

1. Copia `.env.example` como `.env` si necesitas cambiar la URL de la API.
2. Ejecuta `npm install`.
3. Ejecuta `npm run dev`.

El servidor de Vite reenvía `/api` a `http://localhost:3000`. La URL de producción se configura con `VITE_API_URL`; para una API servida en el mismo origen, conserva `/api`.

## Compilación y PWA

Ejecuta `npm run build` y luego `npm run preview` para revisar la compilación de producción. El manifiesto y el service worker se generan con `vite-plugin-pwa`. La instalación y el service worker requieren HTTPS, excepto en `localhost`.

## Distribución web y Android

La página `/descargar` muestra las dos opciones para las familias y un QR que abre esa misma página. El QR se genera localmente en el navegador. Comparte el QR únicamente después de publicar AquaLink con el dominio HTTPS definitivo; un QR creado desde localhost solo abre localhost.

La PWA se instala desde ese dominio en Android o iOS con el menú del navegador. El APK se muestra como descarga cuando `VITE_ANDROID_APK_URL` apunta al archivo oficial publicado en HTTPS. El proyecto incluye `capacitor.config.json` para empaquetar la interfaz de Android. El backend también debe permitir por CORS el origen `https://localhost` usado por la app Android para que sus solicitudes funcionen.

Para publicar la web con las dos opciones, copia `.env.production.example` a `.env.production` y configura ambas URL con direcciones HTTPS reales. `VITE_ANDROID_APK_URL` debe apuntar al APK firmado una vez publicado.

Para compilar el APK, instala Android Studio con Android SDK y Java compatibles, copia `.env.android.example` a `.env.android` y configura `VITE_API_URL` con la URL HTTPS de la API. Después ejecuta:

```powershell
npm install
npm run android:build
```

El proyecto nativo ya está creado en `android/`. `npm run android:init` solo se necesita si se elimina esa carpeta y se quiere regenerar.

El APK de depuración se genera en `android/app/build/outputs/apk/debug/app-debug.apk`. Antes de distribuirlo ampliamente, genera un APK firmado de publicación desde Android Studio y publica el archivo en la URL configurada. El APK y la PWA consultan el mismo backend; un APK creado sin una URL pública de API no podrá enviar solicitudes desde los teléfonos de las familias.

Las rutas de `/ciudadano` y `/proveedor` son experiencias de demostración. Los puntos de mapa y los pedidos de respaldo se muestran como ficticios. Los envíos y cambios de estado se realizan exclusivamente a la API y solo se reportan como exitosos cuando el servidor responde.

## API

La capa `src/services/api.js` centraliza las llamadas acordadas: health, registro e inicio de sesión, usuario actual, solicitudes, proveedores, grupos y dashboard. El token Bearer se conserva en `sessionStorage` y se elimina al cerrar sesión o cuando vence. La interfaz no guarda respuestas personales de API en caché. La precarga del service worker cubre únicamente los recursos estáticos de la aplicación.

El frontend usa `GET /health`, `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `GET/POST /solicitudes`, `GET /solicitudes/:id`, `GET /proveedores`, `GET /grupos`, `GET /grupos/:id`, `POST /grupos/generar`, `PATCH /grupos/:id/estado` y `GET /dashboard`. Las pantallas muestran ejemplos claramente rotulados si la API falla; los botones de escritura no simulan confirmaciones.
