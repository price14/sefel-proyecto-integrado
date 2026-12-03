'use strict';
// RF-06 / RNF-07: adjuntos validados por firma binaria (no por extensión),
// máximo 5 archivos de 10 MB, nombre saneado y nombre físico aleatorio.
const crypto = require('node:crypto');
const path = require('node:path');

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_ARCHIVOS = 5;

const TIPOS = {
  'application/pdf': { ext: ['.pdf'], fisica: '.pdf' },
  'image/jpeg': { ext: ['.jpg', '.jpeg'], fisica: '.jpg' },
  'image/png': { ext: ['.png'], fisica: '.png' },
  'image/vnd.dwg': { ext: ['.dwg'], fisica: '.dwg' },
};

function detectarTipo(buffer) {
  if (!buffer || buffer.length < 4) return null;
  const b = Buffer.from(buffer);
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (/^AC10\d\d$/.test(b.subarray(0, 6).toString('latin1'))) return 'image/vnd.dwg';
  return null;
}

function sanitizarNombre(nombre) {
  const base = String(nombre ?? '').split(/[\\/]/).pop();
  const limpio = base.replace(/[^A-Za-z0-9._-]/g, '_').replace(/^\.+/, '');
  return (limpio || 'archivo').slice(0, 200);
}

function nombreFisico(mime) {
  return crypto.randomUUID() + (TIPOS[mime]?.fisica || '');
}

/**
 * Valida un archivo. `permitidos` restringe los tipos (por ejemplo, solo PDF
 * para los documentos de SEFEL). Devuelve { ok, mime } o { ok:false, error }.
 */
function validarArchivo({ nombre, buffer, tamano }, permitidos = Object.keys(TIPOS)) {
  const bytes = tamano ?? buffer?.length ?? 0;
  if (!bytes) return { ok: false, error: `"${nombre}" está vacío` };
  if (bytes > MAX_BYTES) return { ok: false, error: `"${nombre}" supera los 10 MB permitidos` };
  const mime = detectarTipo(buffer);
  if (!mime || !permitidos.includes(mime)) {
    return { ok: false, error: `"${nombre}": tipo de archivo no permitido` };
  }
  const ext = path.extname(String(nombre)).toLowerCase();
  if (!TIPOS[mime].ext.includes(ext)) {
    return { ok: false, error: `"${nombre}": la extensión no corresponde al contenido del archivo` };
  }
  return { ok: true, mime };
}

function validarCantidad(n) {
  return n <= MAX_ARCHIVOS;
}

module.exports = {
  detectarTipo, sanitizarNombre, nombreFisico, validarArchivo, validarCantidad,
  MAX_BYTES, MAX_ARCHIVOS, TIPOS,
};
