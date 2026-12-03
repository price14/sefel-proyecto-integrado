'use strict';
// RF-05 / RNF-06: validación en servidor de la solicitud (lista permitida).
const { validarRut } = require('./rut');
const { SERVICIOS, URGENCIAS } = require('./catalogos');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEFONO = /^\+?\d[\d\s]{7,14}$/;
const DESC_MIN = 30;
const DESC_MAX = 3000;

// Fecha de hoy (AAAA-MM-DD) en la zona horaria de Chile, independiente de la del servidor.
const hoyChile = (ahora = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(ahora);
// Fecha de calendario real (rechaza, por ejemplo, 2026-02-30).
const fechaReal = (s) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());
const verdadero = (v) => v === true || v === 'true' || v === '1' || v === 1 || v === 'on';

function validarEmail(email) {
  const e = txt(email);
  return e.length <= 160 && EMAIL.test(e);
}

/**
 * Valida y normaliza los datos del formulario público.
 * Devuelve { ok, datos } o { ok:false, errores: {campo: mensaje} }.
 */
function validarSolicitud(entrada = {}, ahora = new Date()) {
  const errores = {};
  const tipoCliente = txt(entrada.tipo_cliente || 'PERSONA').toUpperCase();
  const d = {
    tipo_cliente: tipoCliente,
    cliente_nombre: txt(entrada.cliente_nombre),
    cliente_rut: txt(entrada.cliente_rut),
    cliente_email: txt(entrada.cliente_email).toLowerCase(),
    cliente_tel: txt(entrada.cliente_tel),
    razon_social: txt(entrada.razon_social) || null,
    rut_empresa: txt(entrada.rut_empresa) || null,
    orden_compra: txt(entrada.orden_compra) || null,
    tipo_servicio: txt(entrada.tipo_servicio),
    urgencia: txt(entrada.urgencia).toUpperCase(),
    descripcion: txt(entrada.descripcion),
    ubicacion: txt(entrada.ubicacion) || null,
    fecha_estimada: txt(entrada.fecha_estimada) || null,
    consentimiento: verdadero(entrada.consentimiento),
  };

  if (!['PERSONA', 'EMPRESA'].includes(d.tipo_cliente)) errores.tipo_cliente = 'Tipo de cliente inválido';
  if (d.cliente_nombre.length < 3 || d.cliente_nombre.length > 120) errores.cliente_nombre = 'Ingrese su nombre (entre 3 y 120 caracteres)';
  if (!validarRut(d.cliente_rut)) errores.cliente_rut = 'RUT inválido, verifique el dígito verificador';
  if (!validarEmail(d.cliente_email)) errores.cliente_email = 'Correo electrónico inválido';
  if (!TELEFONO.test(d.cliente_tel)) errores.cliente_tel = 'Teléfono inválido (ejemplo: +56 9 1234 5678)';

  if (d.tipo_cliente === 'EMPRESA') {
    if (!d.razon_social || d.razon_social.length < 3 || d.razon_social.length > 120) errores.razon_social = 'Ingrese la razón social de la empresa';
    if (!validarRut(d.rut_empresa)) errores.rut_empresa = 'RUT de empresa inválido';
    if (d.orden_compra && d.orden_compra.length > 60) errores.orden_compra = 'Máximo 60 caracteres';
  } else {
    d.razon_social = null;
    d.rut_empresa = null;
    d.orden_compra = null;
  }

  if (!SERVICIOS.includes(d.tipo_servicio)) errores.tipo_servicio = 'Seleccione un tipo de servicio válido';
  if (!URGENCIAS.includes(d.urgencia)) errores.urgencia = 'Seleccione la urgencia';
  if (d.descripcion.length < DESC_MIN) errores.descripcion = `La descripción requiere mínimo ${DESC_MIN} caracteres`;
  else if (d.descripcion.length > DESC_MAX) errores.descripcion = `La descripción admite máximo ${DESC_MAX} caracteres`;
  if (d.ubicacion && d.ubicacion.length > 160) errores.ubicacion = 'Máximo 160 caracteres';
  if (d.fecha_estimada) {
    if (!fechaReal(d.fecha_estimada)) errores.fecha_estimada = 'Fecha inválida';
    else if (d.fecha_estimada < hoyChile(ahora)) errores.fecha_estimada = 'La fecha estimada no puede ser anterior a hoy';
  }
  if (!d.consentimiento) errores.consentimiento = 'Debe aceptar la política de privacidad';

  // Datos semiestructurados opcionales (columna JSON datos_extra)
  const extra = {};
  if (txt(entrada.metraje_m2)) {
    const m = Number(entrada.metraje_m2);
    if (!Number.isFinite(m) || m <= 0 || m > 1e6) errores.metraje_m2 = 'Metraje inválido';
    else extra.metraje_m2 = m;
  }
  if (txt(entrada.normativa)) extra.normativa = txt(entrada.normativa).split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10);
  d.datos_extra = Object.keys(extra).length ? extra : null;

  if (Object.keys(errores).length) return { ok: false, errores };
  d.consentimiento = 1;
  return { ok: true, datos: d };
}

module.exports = { validarSolicitud, validarEmail, hoyChile, DESC_MIN };
