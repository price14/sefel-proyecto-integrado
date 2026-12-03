'use strict';
// Conexión a MySQL con Sequelize. Todas las consultas son parametrizadas (RNF-08).
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const { Sequelize, DataTypes } = require('sequelize');

const cfg = () => ({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME || 'sefel_db',
  user: process.env.DB_USER || 'sefel_app',
  password: process.env.DB_PASSWORD || '',
});

let sequelize;
const modelos = {};

function definirModelos(sq) {
  const base = { timestamps: false, freezeTableName: true };
  const Usuario = sq.define('usuarios', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    nombre: DataTypes.STRING(150),
    email: DataTypes.STRING(255),
    password_hash: DataTypes.STRING(255),
    rol: DataTypes.ENUM('ADMINISTRADOR', 'GERENCIA'),
    activo: DataTypes.BOOLEAN,
    intentos_fallidos: DataTypes.INTEGER,
    bloqueado_hasta: DataTypes.DATE,
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  const Solicitud = sq.define('solicitudes', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    codigo: DataTypes.STRING(12),
    estado: { type: DataTypes.STRING(20), defaultValue: 'RECIBIDA' },
    tipo_servicio: DataTypes.STRING(100),
    descripcion: DataTypes.TEXT,
    urgencia: DataTypes.STRING(20),
    tipo_cliente: { type: DataTypes.STRING(10), defaultValue: 'PERSONA' },
    cliente_nombre: DataTypes.STRING(120),
    cliente_rut: DataTypes.STRING(12),
    razon_social: DataTypes.STRING(120),
    rut_empresa: DataTypes.STRING(12),
    orden_compra: DataTypes.STRING(60),
    cliente_email: DataTypes.STRING(160),
    cliente_tel: DataTypes.STRING(20),
    ubicacion: DataTypes.STRING(160),
    fecha_estimada: DataTypes.DATEONLY,
    consentimiento: DataTypes.BOOLEAN,
    vigencia_hasta: DataTypes.DATE,
    datos_extra: DataTypes.JSON,
    usuario_asignado: DataTypes.INTEGER.UNSIGNED,
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    actualizado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  const Adjunto = sq.define('adjuntos', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    solicitud_id: DataTypes.INTEGER.UNSIGNED,
    origen: { type: DataTypes.STRING(10), defaultValue: 'CLIENTE' },
    nombre_original: DataTypes.STRING(255),
    nombre_sanitizado: DataTypes.STRING(255),
    mime_type: DataTypes.STRING(100),
    tamano_bytes: DataTypes.INTEGER.UNSIGNED,
    ruta_almacen: DataTypes.STRING(500),
    subido_por: DataTypes.INTEGER.UNSIGNED,
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  const Historial = sq.define('historial_estados', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    solicitud_id: DataTypes.INTEGER.UNSIGNED,
    usuario_id: DataTypes.INTEGER.UNSIGNED,
    estado_anterior: DataTypes.STRING(30),
    estado_nuevo: DataTypes.STRING(30),
    mensaje_cliente: DataTypes.TEXT,
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  const Obra = sq.define('obras', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    titulo: DataTypes.STRING(200),
    categoria: DataTypes.STRING(100),
    descripcion: DataTypes.TEXT,
    anio: DataTypes.INTEGER,
    cliente: DataTypes.STRING(150),
    cliente_reservado: { type: DataTypes.BOOLEAN, defaultValue: false },
    imagen_url: { type: DataTypes.STRING(500), defaultValue: '' },
    destacada: { type: DataTypes.BOOLEAN, defaultValue: false },
    activo: { type: DataTypes.BOOLEAN, defaultValue: true },
    creado_por: DataTypes.INTEGER.UNSIGNED,
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  const Notificacion = sq.define('notificaciones', {
    id: { type: DataTypes.INTEGER.UNSIGNED, primaryKey: true, autoIncrement: true },
    solicitud_id: DataTypes.INTEGER.UNSIGNED,
    evento: DataTypes.STRING(30),
    canal: DataTypes.STRING(10),
    destino: DataTypes.STRING(160),
    resultado: DataTypes.STRING(10),
    detalle: DataTypes.STRING(500),
    creado_en: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  }, base);

  Solicitud.hasMany(Adjunto, { foreignKey: 'solicitud_id', as: 'adjuntos' });
  Solicitud.hasMany(Historial, { foreignKey: 'solicitud_id', as: 'historial' });
  Solicitud.hasMany(Notificacion, { foreignKey: 'solicitud_id', as: 'notificaciones' });
  Historial.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });

  Object.assign(modelos, { Usuario, Solicitud, Adjunto, Historial, Obra, Notificacion });
}

function conectar() {
  const c = cfg();
  sequelize = new Sequelize(c.database, c.user, c.password, {
    host: c.host,
    port: c.port,
    dialect: 'mysql',
    logging: false,
    timezone: '+00:00',
    // Red privada de Docker: se permite obtener la clave pública RSA de MySQL 8.4.
    dialectOptions: { allowPublicKeyRetrieval: true },
    pool: { max: 10, min: 0, idle: 10000 },
  });
  definirModelos(sequelize);
  return sequelize;
}

/** Espera a que MySQL acepte conexiones (útil al iniciar con Docker Compose). */
async function esperarBD(intentos = 30, esperaMs = 2000) {
  for (let i = 1; i <= intentos; i++) {
    try {
      await sequelize.authenticate();
      return;
    } catch (e) {
      if (i === intentos) throw e;
      console.log(`[bd] esperando a MySQL (${i}/${intentos})…`);
      await new Promise((r) => setTimeout(r, esperaMs));
    }
  }
}

/** Ejecuta sql/schema.sql (CREATE TABLE IF NOT EXISTS). */
async function aplicarEsquema() {
  const c = cfg();
  const sql = fs.readFileSync(path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');
  const con = await mysql.createConnection({ ...c, multipleStatements: true, allowPublicKeyRetrieval: true });
  try {
    await con.query(sql);
  } finally {
    await con.end();
  }
}

const getSequelize = () => sequelize;

module.exports = { conectar, esperarBD, aplicarEsquema, modelos, getSequelize, cfg };
