import { execFileSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import request from 'supertest';
import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';

const backendDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const databaseFile = path.join(backendDirectory, 'prisma', 'aqualink.test.db');
process.env.DATABASE_URL = 'file:./aqualink.test.db';
process.env.NODE_ENV = 'test';
process.env.DEMO_MODE = 'true';
process.env.JWT_SECRET = 'aqualink-test-secret-with-more-than-32-characters';

const [{ default: app }, { default: prisma }] = await Promise.all([
  import('../../src/app.js'),
  import('../../src/database/prisma.js'),
]);

let citizen;
let otherCitizen;
let providerUser;
let otherProviderUser;
let provider;
let otherProvider;
const demoPassword = 'AquaDemo123!';

async function makeUser(nombre, correo, rol = 'CIUDADANO') {
  return prisma.usuario.create({
    data: {
      nombre,
      correo,
      rol,
      passwordHash: await bcrypt.hash(demoPassword, 4),
    },
  });
}

async function makeRequest({ usuarioId = citizen.id, sector = 'Los Rosales', litros = 1000, latitud = -0.253, longitud = -79.1754 } = {}) {
  return prisma.solicitud.create({
    data: { usuarioId, sector, direccion: 'Referencia de prueba', litros, latitud, longitud },
  });
}

async function login(correo, password = demoPassword) {
  const response = await request(app).post('/api/auth/login').send({ correo, password });
  expect(response.status).toBe(200);
  return response.body.data.token;
}

async function resetDatabase() {
  await prisma.solicitud.deleteMany();
  await prisma.grupoAbastecimiento.deleteMany();
  await prisma.proveedor.deleteMany();
  await prisma.usuario.deleteMany();

  citizen = await makeUser('Ciudadana Uno', 'uno@example.com');
  otherCitizen = await makeUser('Ciudadana Dos', 'dos@example.com');
  providerUser = await makeUser('Proveedor Uno', 'proveedor1@example.com', 'PROVEEDOR');
  otherProviderUser = await makeUser('Proveedor Dos', 'proveedor2@example.com', 'PROVEEDOR');
  provider = await prisma.proveedor.create({
    data: { usuarioId: providerUser.id, nombreComercial: 'Aqua Test 1', capacidadLitros: 10000, costoPorViajeCentavos: 3000 },
  });
  otherProvider = await prisma.proveedor.create({
    data: { usuarioId: otherProviderUser.id, nombreComercial: 'Aqua Test 2', capacidadLitros: 6000, costoPorViajeCentavos: 2200 },
  });
}

beforeAll(async () => {
  const prismaCli = path.join(backendDirectory, 'node_modules', 'prisma', 'build', 'index.js');
  const env = { ...process.env, DATABASE_URL: 'file:./aqualink.test.db' };
  const migrationFile = path.join(backendDirectory, 'prisma', 'migrations', '20261211120000_init', 'migration.sql');
  const schemaFile = path.join(backendDirectory, 'prisma', 'schema.prisma');
  execFileSync(process.execPath, [prismaCli, 'db', 'execute', '--file', migrationFile, '--schema', schemaFile], {
    cwd: backendDirectory,
    env,
    stdio: 'pipe',
  });
  execFileSync(process.execPath, [prismaCli, 'migrate', 'resolve', '--applied', '20261211120000_init'], {
    cwd: backendDirectory,
    env,
    stdio: 'pipe',
  });
  await prisma.$connect();
}, 30000);

beforeEach(resetDatabase);

afterAll(async () => {
  await prisma.$disconnect();
  if (existsSync(databaseFile)) rmSync(databaseFile, { force: true });
  const journal = `${databaseFile}-journal`;
  if (existsSync(journal)) rmSync(journal, { force: true });
});

describe('API y validación', () => {
  it('responde health y verifica SQLite', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.data.database).toBe('ok');
  });

  it('permite CORS del proxy local y evita cachear respuestas', async () => {
    const response = await request(app).get('/api/proveedores').set('Origin', 'http://localhost:5173');
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('publica la especificación OpenAPI y la interfaz Swagger', async () => {
    expect((await request(app).get('/api/docs/openapi.json')).status).toBe(200);
    expect((await request(app).get('/api/docs/')).status).toBe(200);
  });

  it('lista proveedores públicos sin credenciales sensibles', async () => {
    const response = await request(app).get('/api/proveedores');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0]).not.toHaveProperty('telefono');
  });

  it('consulta un proveedor y devuelve 404 para ids inexistentes', async () => {
    expect((await request(app).get(`/api/proveedores/${provider.id}`)).status).toBe(200);
    expect((await request(app).get('/api/proveedores/999')).status).toBe(404);
  });

  it('registra solicitudes ficticias válidas y devuelve su estado persistido', async () => {
    const response = await request(app).post('/api/solicitudes').send({
      nombre: 'Nombre que solo se usa en modo demo', sector: 'Los Rosales',
      direccion: 'Casa del parque', latitud: -0.253, longitud: -79.1754, litros: 1500,
    });
    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({ estado: 'PENDIENTE', grupoId: null, costoEstimado: null });
    expect(await prisma.solicitud.count()).toBe(1);
  });

  it('rechaza litros inválidos, coordenadas fuera de rango y JSON malformado', async () => {
    const base = { sector: 'Centro', direccion: 'Calle de prueba', latitud: -0.25, longitud: -79.17, litros: 500 };
    expect((await request(app).post('/api/solicitudes').send({ ...base, litros: -1 })).status).toBe(400);
    expect((await request(app).post('/api/solicitudes').send({ ...base, longitud: 200 })).status).toBe(400);
    expect((await request(app).post('/api/solicitudes').set('Content-Type', 'application/json').send('{')).status).toBe(400);
    expect(await prisma.solicitud.count()).toBe(0);
  });

  it('filtra solicitudes por sector normalizado y estado', async () => {
    await makeRequest({ sector: '  RÍO   Verde ', litros: 500 });
    await makeRequest({ sector: 'Centro', litros: 800 });
    const response = await request(app).get('/api/solicitudes?sector=rio%20verde&estado=PENDIENTE');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
  });
});

describe('autenticación y autorización', () => {
  it('registra ciudadano, inicia sesión y devuelve /me sin hash', async () => {
    const register = await request(app).post('/api/auth/register').send({
      nombre: 'Nueva Ciudadana', correo: 'nuevo@example.com', password: 'ClaveSegura123',
    });
    expect(register.status).toBe(201);
    expect(register.body.data.usuario).not.toHaveProperty('passwordHash');
    const token = await login('nuevo@example.com', 'ClaveSegura123');
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data.rol).toBe('CIUDADANO');
  });

  it('rechaza correos duplicados y credenciales incorrectas', async () => {
    const duplicate = await request(app).post('/api/auth/register').send({
      nombre: 'Duplicada', correo: citizen.correo, password: 'ClaveSegura123',
    });
    expect(duplicate.status).toBe(409);
    expect((await request(app).post('/api/auth/login').send({ correo: citizen.correo, password: 'incorrecta' })).status).toBe(401);
  });

  it('asocia solicitud con el ciudadano del token e impide consultar la de otro', async () => {
    const own = await request(app).post('/api/solicitudes')
      .set('Authorization', `Bearer ${await login(citizen.correo)}`)
      .send({ sector: 'Centro', direccion: 'Casa', latitud: -0.25, longitud: -79.17, litros: 1000 });
    expect(own.status).toBe(201);
    expect(own.body.data.usuarioId).toBe(citizen.id);
    const other = await makeRequest({ usuarioId: otherCitizen.id });
    const forbidden = await request(app).get(`/api/solicitudes/${other.id}`)
      .set('Authorization', `Bearer ${await login(citizen.correo)}`);
    expect(forbidden.status).toBe(404);
  });

  it('exige token real para /auth/me incluso en modo demo y bloquea roles incorrectos', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const citizenToken = await login(citizen.correo);
    expect((await request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${citizenToken}`).send({ proveedorId: provider.id })).status).toBe(403);
  });

  it('desactiva operaciones de demostración si DEMO_MODE=false', async () => {
    process.env.DEMO_MODE = 'false';
    try {
      expect((await request(app).get('/api/solicitudes')).status).toBe(401);
      expect((await request(app).get('/api/grupos')).status).toBe(401);
    } finally {
      process.env.DEMO_MODE = 'true';
    }
  });
});

describe('agrupamiento y entregas', () => {
  async function makeProviderToken() {
    return login(providerUser.correo);
  }

  it('agrupa cinco solicitudes próximas, limita un kilómetro y reparte $30 exactos', async () => {
    const amounts = [1000, 1500, 2000, 2500, 1000];
    for (const [index, litros] of amounts.entries()) {
      await makeRequest({ litros, latitud: -0.253 + index * 0.0002, longitud: -79.1754 });
    }
    const response = await request(app).post('/api/grupos/generar')
      .set('Authorization', `Bearer ${await makeProviderToken()}`)
      .send({ proveedorId: provider.id });
    expect(response.status).toBe(200);
    const group = response.body.data.gruposGenerados[0];
    expect(group).toMatchObject({ litrosTotales: 8000, capacidad: 10000, costoTotal: 30, costoIndividualReferencia: 150, ahorroEstimado: 120 });
    expect(group.solicitudes.reduce((sum, item) => sum + Math.round(item.costoEstimado * 100), 0)).toBe(3000);
    expect(response.body.data.capacidadUtilizada[0].porcentaje).toBe(80);
  });

  it('separa geografía, sector y capacidad, y deja pedidos sobredimensionados pendientes', async () => {
    await makeRequest({ litros: 4000, sector: 'Centro', latitud: -0.253 });
    await makeRequest({ litros: 3000, sector: 'Centro', latitud: -0.27 });
    await makeRequest({ litros: 2500, sector: 'Los Rosales', latitud: -0.253 });
    await makeRequest({ litros: 7000, sector: 'Centro', latitud: -0.253 });
    const response = await request(app).post('/api/grupos/generar')
      .set('Authorization', `Bearer ${await login(otherProviderUser.correo)}`)
      .send({ proveedorId: otherProvider.id });
    expect(response.status).toBe(200);
    expect(response.body.data.gruposGenerados).toHaveLength(3);
    expect(response.body.data.solicitudesPendientes).toBe(1);
    expect(response.body.data.motivosPendientes[0].motivo).toMatch(/supera la capacidad/);
  });

  it('no genera grupos duplicados cuando se repite la operación', async () => {
    await makeRequest({ litros: 1000 });
    const token = await makeProviderToken();
    const run = () => request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${token}`).send({ proveedorId: provider.id });
    const results = await Promise.all([run(), run()]);
    expect(results.map((result) => result.body.data.gruposGenerados.length).sort()).toEqual([0, 1]);
    expect(await prisma.grupoAbastecimiento.count()).toBe(1);
  });

  it('solo permite al proveedor dueño agrupar o modificar sus grupos', async () => {
    await makeRequest({ litros: 1000 });
    const secondProviderToken = await login(otherProviderUser.correo);
    expect((await request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${secondProviderToken}`).send({ proveedorId: provider.id })).status).toBe(403);
    const token = await makeProviderToken();
    const generated = await request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${token}`).send({ proveedorId: provider.id });
    const groupId = generated.body.data.gruposGenerados[0].id;
    expect((await request(app).patch(`/api/grupos/${groupId}/estado`).set('Authorization', `Bearer ${secondProviderToken}`).send({ estado: 'CONFIRMADO' })).status).toBe(404);
  });

  it('avanza estados de grupo y solicitudes en sincronía; rechaza saltos', async () => {
    const item = await makeRequest({ litros: 1000 });
    const token = await makeProviderToken();
    const generated = await request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${token}`).send({ proveedorId: provider.id });
    const groupId = generated.body.data.gruposGenerados[0].id;
    expect((await request(app).patch(`/api/grupos/${groupId}/estado`).set('Authorization', `Bearer ${token}`).send({ estado: 'ENTREGADO' })).status).toBe(409);
    for (const estado of ['CONFIRMADO', 'EN_CAMINO', 'ENTREGADO']) {
      expect((await request(app).patch(`/api/grupos/${groupId}/estado`).set('Authorization', `Bearer ${token}`).send({ estado })).status).toBe(200);
    }
    expect((await prisma.solicitud.findUnique({ where: { id: item.id } })).estado).toBe('ENTREGADA');
  });

  it('consulta indicadores calculados desde la base persistida', async () => {
    await makeRequest({ litros: 1000 });
    await makeRequest({ litros: 2500 });
    const token = await makeProviderToken();
    await request(app).post('/api/grupos/generar').set('Authorization', `Bearer ${token}`).send({ proveedorId: provider.id }).expect(200);
    const dashboard = await request(app).get('/api/dashboard').set('Authorization', `Bearer ${token}`);
    expect(dashboard.body.data).toMatchObject({
      totalSolicitudes: 2, solicitudesPendientes: 0, pedidosColectivos: 1,
      litrosSolicitados: 3500, costoColectivoTotal: 30, ahorroEstimado: 30,
    });
    expect(dashboard.body.data.demandaPorSector).toEqual([{ sector: 'Los Rosales', solicitudes: 2, litros: 3500 }]);
  });

  it('la base de datos conserva solicitudes tras desconectar y abrir un nuevo cliente', async () => {
    await makeRequest({ litros: 1300 });
    const result = execFileSync(process.execPath, ['-e', "import('@prisma/client').then(async ({PrismaClient}) => { const db = new PrismaClient(); try { console.log(await db.solicitud.count()); } finally { await db.$disconnect(); } })"], {
      cwd: backendDirectory,
      env: { ...process.env, DATABASE_URL: 'file:./aqualink.test.db' },
      encoding: 'utf8',
    }).trim();
    expect(result).toBe('1');
  });
});
