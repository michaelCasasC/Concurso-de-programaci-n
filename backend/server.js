import 'dotenv/config';
import app from './src/app.js';
import prisma from './src/database/prisma.js';

const port = Number(process.env.PORT) || 3000;

const host = process.env.HOST || '0.0.0.0';
const server = app.listen(port, host, () => {
  console.log(`AquaLink SD API escuchando en http://${host}:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}

server.on('error', (error) => {
  console.error('No se pudo iniciar el servidor:', error.message);
  process.exitCode = 1;
});
