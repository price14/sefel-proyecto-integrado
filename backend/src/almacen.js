'use strict';
// Almacén de archivos en un volumen privado (fuera del directorio público).
const fs = require('node:fs/promises');
const fss = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const { nombreFisico, MAX_BYTES } = require('./lib/adjuntos');

const raiz = () => path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'));

async function guardar(buffer, subdir, mime) {
  const dir = path.join(raiz(), subdir);
  await fs.mkdir(dir, { recursive: true });
  const nombre = nombreFisico(mime);
  await fs.writeFile(path.join(dir, nombre), buffer, { flag: 'wx' });
  return `${subdir}/${nombre}`;
}

/** Resuelve una ruta relativa guardada en la BD, sin permitir salir del almacén. */
function resolver(rutaRelativa) {
  const r = raiz();
  const abs = path.resolve(r, String(rutaRelativa));
  if (!abs.startsWith(r + path.sep)) return null;
  return fss.existsSync(abs) ? abs : null;
}

async function eliminar(rutaRelativa) {
  const abs = resolver(rutaRelativa);
  if (abs) await fs.unlink(abs).catch(() => {});
}

/** multer en memoria: el archivo se valida por contenido antes de escribirlo. */
function subida({ campo, maxArchivos }) {
  const m = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BYTES, files: maxArchivos, fields: 40, fieldSize: 20 * 1024 },
  });
  return maxArchivos === 1 ? m.single(campo) : m.array(campo, maxArchivos);
}

module.exports = { guardar, resolver, eliminar, subida, raiz };
