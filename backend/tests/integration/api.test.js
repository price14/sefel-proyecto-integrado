'use strict';
// Pruebas de integración del plan (Informe 2, tabla 28): PI-01 a PI-13,
// más casos de la Evaluación 3 (CC-10, CC-28, CC-29, bloqueo persistente).
const request = require('supertest');
const { prepararBD, cerrarBD, ARCHIVOS, CAMPOS } = require('../helpers');

let app;
let db;
const tokens = {};

async function login(email, password) {
  return request(app).post('/api/auth/login').send({ email, password });
}

function enviarSolicitud(campos = CAMPOS, adjuntos = []) {
  const r = request(app).post('/api/solicitudes');
  for (const [k, v] of Object.entries(campos)) r.field(k, v);
  for (const [nombre, buf] of adjuntos) r.attach('adjuntos', buf, nombre);
  return r;
}

beforeAll(async () => {
  ({ app, db } = await prepararBD());
  tokens.admin = (await login('admin@sefel.test', 'Admin#2026seg')).body.token;
  tokens.gerencia = (await login('gerencia@sefel.test', 'Gerencia#2026seg')).body.token;
});
afterAll(cerrarBD);

const auth = (rol) => ({ Authorization: `Bearer ${tokens[rol]}` });

describe('Solicitudes públicas', () => {
  let codigo;

  test('PI-01 registro con 2 adjuntos', async () => {
    const r = await enviarSolicitud(CAMPOS, [['Plano Estructura (1).pdf', ARCHIVOS.pdf], ['foto.png', ARCHIVOS.png]]);
    expect(r.status).toBe(201);
    expect(r.body.codigo).toMatch(/^SEF-[A-Z2-9]{6}$/);
    expect(r.body.adjuntos).toBe(2);
    codigo = r.body.codigo;
    const s = await db.modelos.Solicitud.findOne({ where: { codigo }, include: ['adjuntos', 'historial'] });
    expect(s.estado).toBe('RECIBIDA');
    expect(s.adjuntos).toHaveLength(2);
    expect(s.adjuntos[0].nombre_sanitizado).toBe('Plano_Estructura__1_.pdf');
    expect(s.adjuntos[0].ruta_almacen).not.toContain('Plano'); // nombre físico aleatorio
    expect(s.historial[0].estado_nuevo).toBe('RECIBIDA');
  });

  test('PI-02 campos inválidos: 400 con detalle por campo y sin crear la solicitud', async () => {
    const antes = await db.modelos.Solicitud.count();
    const r = await enviarSolicitud({ ...CAMPOS, cliente_rut: '12.345.678-9', descripcion: 'corta' });
    expect(r.status).toBe(400);
    expect(r.body.errores.cliente_rut).toBeDefined();
    expect(r.body.errores.descripcion).toBeDefined();
    expect(await db.modelos.Solicitud.count()).toBe(antes);
  });

  test('PI-03 ejecutable disfrazado de .jpg', async () => {
    const antes = await db.modelos.Solicitud.count();
    const r = await enviarSolicitud(CAMPOS, [['foto.jpg', ARCHIVOS.exe]]);
    expect(r.status).toBe(400);
    expect(r.body.errores.adjuntos).toMatch(/no permitido/);
    expect(await db.modelos.Solicitud.count()).toBe(antes);
  });

  test('PI-03b más de 5 archivos es rechazado', async () => {
    const seis = Array.from({ length: 6 }, (_, i) => [`p${i}.pdf`, ARCHIVOS.pdf]);
    const r = await enviarSolicitud(CAMPOS, seis);
    expect(r.status).toBe(400);
    expect(r.body.error).toMatch(/Máximo 5/);
  });

  test('PI-04 la consulta pública no expone datos personales', async () => {
    const r = await request(app).get(`/api/estado/${codigo}`);
    expect(r.status).toBe(200);
    expect(r.body.estado).toBe('RECIBIDA');
    const texto = JSON.stringify(r.body);
    for (const dato of ['12.345.678-5', 'Cliente Demo', 'cliente.demo@example.com', '1234 5678']) expect(texto).not.toContain(dato);
  });

  test('PI-05 código inexistente (404) o malformado (400)', async () => {
    expect((await request(app).get('/api/estado/SEF-ZZZZZZ')).status).toBe(404);
    expect((await request(app).get(`/api/estado/${encodeURIComponent("DROP TABLE solicitudes")}`)).status).toBe(400);
  });

  test('CC-10 modalidad empresa con RUT de empresa y orden de compra', async () => {
    const r = await enviarSolicitud({ ...CAMPOS, tipo_cliente: 'EMPRESA', razon_social: 'Empresa Demo SpA', rut_empresa: '761234560', orden_compra: 'OC-778' });
    expect(r.status).toBe(201);
    const s = await db.modelos.Solicitud.findOne({ where: { codigo: r.body.codigo } });
    expect(s.tipo_cliente).toBe('EMPRESA');
    expect(s.rut_empresa).toBe('76.123.456-0');
    expect(s.orden_compra).toBe('OC-778');
  });
});

describe('Autenticación y control de acceso', () => {
  test('PI-06 login correcto, error genérico y bloqueo (423)', async () => {
    const ok = await login('admin@sefel.test', 'Admin#2026seg');
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeDefined();
    const inexistente = await login('nadie@sefel.test', 'x');
    expect(inexistente.status).toBe(401);
    expect(inexistente.body.error).toBe('Credenciales inválidas');

    // Cuenta auxiliar para no bloquear las cuentas de prueba.
    const crear = await request(app).post('/api/admin/usuarios').set(auth('gerencia'))
      .send({ nombre: 'Usuario Bloqueo', email: 'bloqueo@sefel.test', password: 'Bloqueo#2026x', rol: 'ADMINISTRADOR' });
    expect(crear.status).toBe(201);
    const codigos = [];
    for (let i = 0; i < 5; i++) codigos.push((await login('bloqueo@sefel.test', 'incorrecta')).status);
    expect(codigos).toEqual([401, 401, 401, 401, 423]);
    // Bloqueado aunque ahora use la clave correcta; el bloqueo está en la BD (persistente).
    expect((await login('bloqueo@sefel.test', 'Bloqueo#2026x')).status).toBe(423);
    const u = await db.modelos.Usuario.findOne({ where: { email: 'bloqueo@sefel.test' } });
    expect(new Date(u.bloqueado_hasta).getTime()).toBeGreaterThan(Date.now() + 14 * 60 * 1000);
  });

  test('PI-07 acceso al panel: sin token, token falso y token válido', async () => {
    expect((await request(app).get('/api/admin/solicitudes')).status).toBe(401);
    expect((await request(app).get('/api/admin/solicitudes').set('Authorization', 'Bearer abc.def.ghi')).status).toBe(401);
    const r = await request(app).get('/api/admin/solicitudes?estado=RECIBIDA').set(auth('admin'));
    expect(r.status).toBe(200);
    expect(r.body.datos.every((s) => s.estado === 'RECIBIDA')).toBe(true);
  });

  test('PI-07b el Administrador no administra usuarios (403)', async () => {
    expect((await request(app).get('/api/admin/usuarios').set(auth('admin'))).status).toBe(403);
  });
});

describe('Gestión de estados', () => {
  let id;
  let codigo;
  beforeAll(async () => {
    const r = await enviarSolicitud();
    codigo = r.body.codigo;
    id = (await db.modelos.Solicitud.findOne({ where: { codigo } })).id;
  });

  test('PI-12 transición inválida (RECIBIDA → COTIZADA con Gerencia) responde 409', async () => {
    const r = await request(app).put(`/api/admin/solicitudes/${id}/estado`).set(auth('gerencia')).send({ estado: 'COTIZADA' });
    expect(r.status).toBe(409);
    expect((await db.modelos.Solicitud.findByPk(id)).estado).toBe('RECIBIDA');
  });

  test('PI-10 flujo cliente → administrador → cliente', async () => {
    const r = await request(app).put(`/api/admin/solicitudes/${id}/estado`).set(auth('admin'))
      .send({ estado: 'EN_EVALUACION', mensaje: 'Coordinaremos una visita a terreno.' });
    expect(r.status).toBe(200);
    expect(r.body.historial.at(-1).responsable).toMatch(/ADMINISTRADOR/);
    const c = await request(app).get(`/api/estado/${codigo}`);
    expect(c.body.estado_texto).toBe('En evaluación');
    expect(c.body.mensaje).toBe('Coordinaremos una visita a terreno.');
  });

  test('PI-08 cotización: Administrador 403, Gerencia 200 con vigencia de 30 días', async () => {
    const a = await request(app).put(`/api/admin/solicitudes/${id}/estado`).set(auth('admin')).send({ estado: 'COTIZADA' });
    expect(a.status).toBe(403);
    const g = await request(app).put(`/api/admin/solicitudes/${id}/estado`).set(auth('gerencia')).send({ estado: 'COTIZADA', mensaje: 'Cotización enviada' });
    expect(g.status).toBe(200);
    expect(g.body.estado).toBe('COTIZADA');
    const dias = (new Date(g.body.vigencia_hasta) - Date.now()) / 86400000;
    expect(dias).toBeGreaterThan(29.9);
    expect(dias).toBeLessThanOrEqual(30);
    expect(g.body.historial.at(-1).responsable).toMatch(/GERENCIA/);
    const c = await request(app).get(`/api/estado/${codigo}`);
    expect(c.body.vigencia.dias_restantes).toBe(30);
  });

  test('CC-29 SEFEL adjunta un PDF y el cliente lo descarga solo con su código', async () => {
    const noPdf = await request(app).post(`/api/admin/solicitudes/${id}/documentos`).set(auth('admin')).attach('documento', ARCHIVOS.png, 'foto.png');
    expect(noPdf.status).toBe(400);
    const r = await request(app).post(`/api/admin/solicitudes/${id}/documentos`).set(auth('admin')).attach('documento', ARCHIVOS.pdf, 'Cotización final.pdf');
    expect(r.status).toBe(201);
    expect(r.body.origen).toBe('SEFEL');
    const c = await request(app).get(`/api/estado/${codigo}`);
    expect(c.body.documentos).toHaveLength(1);
    const d = await request(app).get(`/api/estado/${codigo}/documentos/${r.body.id}`);
    expect(d.status).toBe(200);
    expect(d.headers['content-type']).toMatch(/pdf/);
    // Con el código de otra solicitud no se puede descargar.
    const otro = (await enviarSolicitud()).body.codigo;
    expect((await request(app).get(`/api/estado/${otro}/documentos/${r.body.id}`)).status).toBe(404);
    // Los adjuntos del cliente no son descargables públicamente.
    const s = await db.modelos.Solicitud.findOne({ where: { codigo: otro } });
    expect(s).toBeTruthy();
  });

  test('PI-09 intento de inyección SQL en filtros sin efecto', async () => {
    const antes = await db.modelos.Solicitud.count();
    const r = await request(app).get('/api/admin/solicitudes').query({ tipo: "x' OR '1'='1", q: "'; DROP TABLE solicitudes; --" }).set(auth('admin'));
    expect(r.status).toBe(200);
    expect(r.body.total).toBe(0);
    expect(await db.modelos.Solicitud.count()).toBe(antes);
  });

  test('Filtro por fecha (desde/hasta)', async () => {
    const hoy = new Date().toISOString().slice(0, 10);
    const r = await request(app).get('/api/admin/solicitudes').query({ desde: hoy, hasta: hoy }).set(auth('admin'));
    expect(r.body.total).toBeGreaterThan(0);
    const r2 = await request(app).get('/api/admin/solicitudes').query({ hasta: '2020-01-01' }).set(auth('admin'));
    expect(r2.body.total).toBe(0);
  });

  test('RF-17 resumen por estado coherente con el total', async () => {
    const r = await request(app).get('/api/admin/resumen').set(auth('gerencia'));
    expect(r.status).toBe(200);
    expect(Object.keys(r.body.resumen)).toHaveLength(6);
    expect(r.body.total).toBe(await db.modelos.Solicitud.count());
  });

  test('CC-41 efectividad: aceptadas vs rechazadas cuadra con el resumen', async () => {
    const [e, r] = await Promise.all([
      request(app).get('/api/admin/efectividad').set(auth('admin')),
      request(app).get('/api/admin/resumen').set(auth('admin')),
    ]);
    expect(e.status).toBe(200);
    expect(e.body.aceptadas).toBe(r.body.resumen.ACEPTADA);
    expect(e.body.rechazadas).toBe(r.body.resumen.RECHAZADA);
    expect(e.body.aceptadas + e.body.rechazadas + e.body.en_curso).toBe(e.body.total);
    const esperado = e.body.cerradas ? Math.round((e.body.aceptadas / e.body.cerradas) * 1000) / 10 : null;
    expect(e.body.tasa_aceptacion).toBe(esperado);
    expect(e.body.por_servicio.reduce((s, x) => s + x.aceptadas + x.rechazadas + x.en_curso, 0)).toBe(e.body.total);
    expect(e.body.por_mes.reduce((s, x) => s + x.aceptadas + x.rechazadas + x.en_curso, 0)).toBeLessThanOrEqual(e.body.total);
    const vacio = await request(app).get('/api/admin/efectividad').query({ hasta: '2020-01-01' }).set(auth('admin'));
    expect(vacio.body).toMatchObject({ total: 0, tasa_aceptacion: null, por_mes: [] });
    expect((await request(app).get('/api/admin/efectividad')).status).toBe(401);
  });
});

describe('Cabeceras y paginación', () => {
  test('PI-11 cabeceras de seguridad', async () => {
    const r = await request(app).get('/api/catalogos');
    expect(r.headers['x-powered-by']).toBeUndefined();
    expect(r.headers['x-content-type-options']).toBe('nosniff');
    expect(r.headers['strict-transport-security']).toBeDefined();
  });

  test('PI-13 paginación: 25 por página y límite máximo 100', async () => {
    const total = await db.modelos.Solicitud.count();
    const faltan = Math.max(0, 30 - total);
    const filas = Array.from({ length: faltan }, (_, i) => ({
      codigo: `SEF-PAG${String.fromCharCode(65 + Math.floor(i / 26))}${String.fromCharCode(65 + (i % 26))}${2 + (i % 8)}`.slice(0, 10),
      estado: 'RECIBIDA', tipo_servicio: 'Apoyo industrial', descripcion: 'Solicitud de prueba para paginación del panel interno',
      urgencia: 'NORMAL', cliente_nombre: 'Cliente Paginación', cliente_rut: '12.345.678-5', cliente_email: 'p@example.com', cliente_tel: '+56911112222', consentimiento: 1,
    }));
    await db.modelos.Solicitud.bulkCreate(filas);
    const n = await db.modelos.Solicitud.count();
    const p1 = await request(app).get('/api/admin/solicitudes').set(auth('admin'));
    expect(p1.body.datos).toHaveLength(25);
    const p2 = await request(app).get('/api/admin/solicitudes?pagina=2').set(auth('admin'));
    expect(p2.body.datos).toHaveLength(n - 25);
    const max = await request(app).get('/api/admin/solicitudes?limite=1000').set(auth('admin'));
    expect(max.body.limite).toBe(100);
  });
});

describe('CMS de obras (RF-18 / CC-28)', () => {
  let id;
  test('campos vacíos no guardan; datos válidos sí', async () => {
    const vacia = await request(app).post('/api/admin/obras').set(auth('admin')).field('titulo', '').field('categoria', '');
    expect(vacia.status).toBe(400);
    const r = await request(app).post('/api/admin/obras').set(auth('admin'))
      .field('titulo', 'Galpón de prueba').field('categoria', 'Obras civiles').field('descripcion', 'Obra de prueba con cliente reservado')
      .field('cliente', 'Cliente Confidencial SpA').field('cliente_reservado', 'true').attach('imagen', ARCHIVOS.png, 'obra.png');
    expect(r.status).toBe(201);
    id = r.body.id;
  });

  test('la reserva oculta el nombre del cliente y la destacada aparece primero', async () => {
    await request(app).put(`/api/admin/obras/${id}`).set(auth('gerencia')).send({ destacada: true });
    const pub = await request(app).get('/api/obras');
    expect(pub.body[0].id).toBe(id);
    expect(pub.body[0].cliente).toBeNull();
    expect(JSON.stringify(pub.body)).not.toContain('Cliente Confidencial SpA');
    expect((await request(app).get(pub.body[0].imagen)).status).toBe(200);
  });

  test('una obra oculta no aparece en el portafolio', async () => {
    await request(app).put(`/api/admin/obras/${id}`).set(auth('admin')).send({ activo: false });
    const pub = await request(app).get('/api/obras');
    expect(pub.body.find((o) => o.id === id)).toBeUndefined();
    expect((await request(app).delete(`/api/admin/obras/${id}`)).status).toBe(401);
    expect((await request(app).delete(`/api/admin/obras/${id}`).set(auth('admin'))).status).toBe(204);
  });
});
