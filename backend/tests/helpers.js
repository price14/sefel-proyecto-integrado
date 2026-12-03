'use strict';
// Prepara una base de pruebas `sefel_test` en el MySQL de Docker Compose
// (127.0.0.1:3307) usando la clave root del archivo .env del proyecto.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const mysql = require('mysql2/promise');

function leerEnv() {
  const archivo = path.join(__dirname, '..', '..', '.env');
  if (!fs.existsSync(archivo)) return {};
  return Object.fromEntries(
    fs.readFileSync(archivo, 'utf8').split(/\r?\n/).filter((l) => /^\w+=/.test(l)).map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i), l.slice(i + 1)];
    }),
  );
}

function configurarEntorno() {
  const env = leerEnv();
  Object.assign(process.env, {
    DB_HOST: process.env.TEST_DB_HOST || '127.0.0.1',
    DB_PORT: process.env.TEST_DB_PORT || '3307',
    DB_USER: process.env.TEST_DB_USER || 'root',
    DB_PASSWORD: process.env.TEST_DB_PASSWORD || env.MYSQL_ROOT_PASSWORD || '',
    DB_NAME: process.env.TEST_DB_NAME || 'sefel_test',
    JWT_SECRET: 'secreto-de-pruebas-de-integracion-con-mas-de-32-caracteres',
    NOTIFICACIONES_DESACTIVADAS: '1',
    RATE_LIMIT_DESACTIVADO: '1',
    SEED_DEMO: '0',
    UPLOAD_DIR: fs.mkdtempSync(path.join(os.tmpdir(), 'sefel-uploads-')),
  });
}

async function prepararBD() {
  configurarEntorno();
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const con = await mysql.createConnection({ host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD });
  await con.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`);
  await con.query(`USE \`${DB_NAME}\``);
  for (const t of ['notificaciones', 'historial_estados', 'adjuntos', 'obras', 'solicitudes', 'usuarios']) await con.query(`DROP TABLE IF EXISTS ${t}`);
  await con.end();

  const db = require('../src/db');
  db.conectar();
  await db.esperarBD(3, 500);
  await db.aplicarEsquema();
  await require('../src/seed').sembrar();
  const { crearApp } = require('../src/app');
  return { app: crearApp(), db };
}

async function cerrarBD() {
  const db = require('../src/db');
  await db.getSequelize()?.close();
  fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true });
}

const ARCHIVOS = {
  pdf: Buffer.from('%PDF-1.4\n%prueba de plano\n%%EOF'),
  png: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]),
  exe: Buffer.from('MZ\x90\x00\x03\x00\x00\x00', 'latin1'),
};

const CAMPOS = {
  tipo_cliente: 'PERSONA',
  cliente_nombre: 'Cliente Demo',
  cliente_rut: '12.345.678-5',
  cliente_email: 'cliente.demo@example.com',
  cliente_tel: '+56 9 1234 5678',
  tipo_servicio: 'Estructuras metálicas',
  urgencia: 'NORMAL',
  descripcion: 'Fabricación de estructura para bodega en Coelemu',
  ubicacion: 'Coelemu',
  consentimiento: 'true',
};

module.exports = { prepararBD, cerrarBD, ARCHIVOS, CAMPOS, leerEnv, configurarEntorno };
