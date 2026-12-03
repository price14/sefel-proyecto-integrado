'use strict';
// Pruebas de rendimiento del plan (Informe 2, tabla 29): PR-01 a PR-04.
// Usa la base sefel_test con 500 solicitudes precargadas y autocannon.
// Ejecutar con: npm run perf   (requiere el MySQL de Docker Compose activo)
const fs = require('node:fs');
const path = require('node:path');
const autocannon = require('autocannon');
const { prepararBD, cerrarBD } = require('../helpers');

const correr = (opciones) => new Promise((res, rej) => autocannon(opciones, (e, r) => (e ? rej(e) : res(r))));

async function main() {
  const { app, db } = await prepararBD();
  const { generarCodigo } = require('../../src/lib/codigo');
  const estados = ['RECIBIDA', 'EN_EVALUACION', 'REQUIERE_INFO', 'COTIZADA', 'ACEPTADA', 'RECHAZADA'];
  const filas = Array.from({ length: 500 }, (_, i) => ({
    codigo: generarCodigo(), estado: estados[i % 6], tipo_servicio: 'Estructuras metálicas', urgencia: 'NORMAL',
    descripcion: 'Solicitud precargada para la prueba de rendimiento del sistema', cliente_nombre: `Cliente Carga ${i}`,
    cliente_rut: '12.345.678-5', cliente_email: `carga${i}@example.com`, cliente_tel: '+56911112222', consentimiento: 1,
  }));
  await db.modelos.Solicitud.bulkCreate(filas);
  const codigo = filas[0].codigo;

  const servidor = app.listen(0);
  const base = `http://127.0.0.1:${servidor.address().port}`;
  const login = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'gerencia@sefel.test', password: 'Gerencia#2026seg' }) });
  const { token } = await login.json();
  const authH = { Authorization: `Bearer ${token}` };

  const casos = [
    { id: 'PR-01', nombre: 'Consulta pública de estado', conexiones: 50, umbral: 300, url: `${base}/api/estado/${codigo}` },
    { id: 'PR-02', nombre: 'Registro de solicitud', conexiones: 20, umbral: 800, url: `${base}/api/solicitudes`, method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo_cliente: 'PERSONA', cliente_nombre: 'Cliente Carga', cliente_rut: '12.345.678-5', cliente_email: 'carga@example.com', cliente_tel: '+56 9 1234 5678', tipo_servicio: 'Estructuras metálicas', urgencia: 'NORMAL', descripcion: 'Solicitud generada por la prueba de carga PR-02', consentimiento: true }) },
    { id: 'PR-03', nombre: 'Listado del panel (500+ solicitudes)', conexiones: 20, umbral: 800, url: `${base}/api/admin/solicitudes?pagina=3`, headers: authH },
    { id: 'PR-04', nombre: 'Resumen ejecutivo', conexiones: 20, umbral: 500, url: `${base}/api/admin/resumen`, headers: authH },
  ];

  const resultados = [];
  for (const c of casos) {
    const r = await correr({ url: c.url, method: c.method || 'GET', headers: c.headers, body: c.body, connections: c.conexiones, duration: 10 });
    const errores = r.errors + r.timeouts + r.non2xx;
    const p975 = r.latency.p97_5;
    resultados.push({
      id: c.id, escenario: c.nombre, conexiones: c.conexiones, duracion_s: 10, peticiones: r.requests.total,
      req_por_s: Math.round(r.requests.average), latencia_media_ms: r.latency.average, latencia_p97_5_ms: p975,
      umbral_ms: c.umbral, errores, resultado: p975 <= c.umbral && errores === 0 ? 'Aprobada' : 'Rechazada',
    });
    console.log(`${c.id} ${c.nombre}: p97,5=${p975} ms (umbral ${c.umbral}) · ${Math.round(r.requests.average)} req/s · errores=${errores}`);
  }
  servidor.closeAllConnections();
  await new Promise((r) => servidor.close(r));
  await new Promise((r) => setTimeout(r, 300));
  const salida = path.join(__dirname, 'resultados.json');
  fs.writeFileSync(salida, JSON.stringify({ fecha: new Date().toISOString(), node: process.version, base_datos: 'MySQL 8.4 (Docker)', resultados }, null, 2));
  console.log(`Resultados guardados en ${salida}`);
  await cerrarBD();
  process.exit(resultados.every((r) => r.resultado === 'Aprobada') ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
