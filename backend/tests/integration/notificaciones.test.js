'use strict';
// RF-07 / RF-16 / CC-33: notificaciones por webhook a n8n, WhatsApp simulado
// y registro cuando n8n no responde (la solicitud se guarda igual).
const http = require('node:http');
const request = require('supertest');
const { prepararBD, cerrarBD, CAMPOS } = require('../helpers');
const { textoCorreo, construirPayload } = require('../../src/notificador');

let app;
let db;
let servidor;
const recibidos = [];

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
async function esperarNotificaciones(solicitudId, minimo) {
  for (let i = 0; i < 50; i++) {
    const filas = await db.modelos.Notificacion.findAll({ where: { solicitud_id: solicitudId }, order: [['id', 'ASC']] });
    if (filas.length >= minimo) return filas;
    await esperar(100);
  }
  throw new Error('No se registraron las notificaciones esperadas');
}

function crear(campos = CAMPOS) {
  const r = request(app).post('/api/solicitudes');
  for (const [k, v] of Object.entries(campos)) r.field(k, v);
  return r;
}

beforeAll(async () => {
  ({ app, db } = await prepararBD());
  process.env.NOTIFICACIONES_DESACTIVADAS = '0';
  servidor = http.createServer((req, res) => {
    let cuerpo = '';
    req.on('data', (c) => { cuerpo += c; });
    req.on('end', () => {
      recibidos.push(JSON.parse(cuerpo));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end('{"ok":true}');
    });
  });
  await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
});

afterAll(async () => {
  await new Promise((r) => servidor.close(r));
  await esperar(300);
  await cerrarBD();
});

test('RF-07 al registrar: webhook a n8n con código, estado y contacto; WhatsApp simulado', async () => {
  process.env.N8N_WEBHOOK_URL = `http://127.0.0.1:${servidor.address().port}/webhook/sefel-notificaciones`;
  const r = await crear();
  expect(r.status).toBe(201);
  const s = await db.modelos.Solicitud.findOne({ where: { codigo: r.body.codigo } });
  const filas = await esperarNotificaciones(s.id, 2);
  expect(filas.map((f) => `${f.canal}:${f.resultado}`)).toEqual(['N8N:ENVIADO', 'WHATSAPP:SIMULADO']);
  const p = recibidos.find((x) => x.codigo === r.body.codigo);
  expect(p).toMatchObject({ evento: 'REGISTRO', estado: 'RECIBIDA', cliente_email: CAMPOS.cliente_email });
  expect(p.url_consulta).toContain(`/estado?codigo=${r.body.codigo}`);
});

test('RF-16 en cada cambio de estado se notifica con el mensaje de SEFEL', async () => {
  const token = (await request(app).post('/api/auth/login').send({ email: 'admin@sefel.test', password: 'Admin#2026seg' })).body.token;
  const r = await crear();
  const s = await db.modelos.Solicitud.findOne({ where: { codigo: r.body.codigo } });
  await esperarNotificaciones(s.id, 2);
  await request(app).put(`/api/admin/solicitudes/${s.id}/estado`).set('Authorization', `Bearer ${token}`).send({ estado: 'EN_EVALUACION', mensaje: 'Visita el lunes' });
  await esperarNotificaciones(s.id, 4);
  const p = recibidos.find((x) => x.codigo === r.body.codigo && x.evento === 'CAMBIO_ESTADO');
  expect(p).toMatchObject({ estado: 'EN_EVALUACION', estado_texto: 'En evaluación', mensaje: 'Visita el lunes' });
});

test('CC-16 si n8n y el correo fallan, la solicitud queda registrada y la falla se registra', async () => {
  process.env.N8N_WEBHOOK_URL = 'http://127.0.0.1:9/webhook/caido';
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = '9';
  const r = await crear();
  expect(r.status).toBe(201);
  const s = await db.modelos.Solicitud.findOne({ where: { codigo: r.body.codigo } });
  expect(s.estado).toBe('RECIBIDA');
  const filas = await esperarNotificaciones(s.id, 3);
  expect(filas.map((f) => `${f.canal}:${f.resultado}`)).toEqual(['N8N:FALLIDO', 'EMAIL:FALLIDO', 'WHATSAPP:SIMULADO']);
});

test('el texto del correo incluye código, estado, mensaje y enlace de consulta', () => {
  const p = construirPayload({ codigo: 'SEF-A2B3C4', estado: 'COTIZADA', tipo_servicio: 'Apoyo industrial', urgencia: 'NORMAL', cliente_nombre: 'Cliente Demo', cliente_email: 'c@example.com', cliente_tel: '+56911112222' }, 'CAMBIO_ESTADO', 'Cotización enviada');
  const t = textoCorreo(p);
  for (const x of ['SEF-A2B3C4', 'Cotizada', 'Cotización enviada', '/estado?codigo=SEF-A2B3C4']) expect(t).toContain(x);
});
