import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import swaggerUi from 'swagger-ui-express';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import solicitudRoutes from './routes/solicitud.routes.js';
import proveedorRoutes from './routes/proveedor.routes.js';
import grupoRoutes from './routes/grupo.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import { openApiDocument } from './docs/openapi.js';
import { notFoundHandler, errorHandler } from './middlewares/error.middleware.js';

const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', (_request, response, next) => {
  response.setHeader('Cache-Control', 'no-store');
  return next();
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/solicitudes', solicitudRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/grupos', grupoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.get('/api/docs/openapi.json', (_request, response) => response.json(openApiDocument));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

if (process.env.NODE_ENV === 'production') {
  const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));
  const frontendDist = path.resolve(sourceDirectory, '..', '..', 'front', 'dist');
  const indexFile = path.join(frontendDist, 'index.html');
  if (existsSync(indexFile)) {
    app.use(express.static(frontendDist, {
      index: false,
      maxAge: '1h',
      setHeaders(response, filename) {
        if (/[\\/](?:service-worker\.js|manifest\.webmanifest|manifest\.json)$/i.test(filename)) {
          response.setHeader('Cache-Control', 'no-cache');
        }
      },
    }));
    app.use((request, response, next) => {
      if (request.method !== 'GET' || request.path === '/api' || request.path.startsWith('/api/')) return next();
      return response.sendFile(indexFile);
    });
  }
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
