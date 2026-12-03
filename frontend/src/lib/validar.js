// Validaciones en el navegador: solo ayudan al usuario. La API repite todas.
export function validarRut(rut) {
  const l = String(rut || '').replace(/[.\s-]/g, '').toUpperCase();
  if (!/^\d{7,8}[0-9K]$/.test(l)) return false;
  let s = 0;
  let m = 2;
  for (let i = l.length - 2; i >= 0; i--) {
    s += Number(l[i]) * m;
    m = m === 7 ? 2 : m + 1;
  }
  const x = 11 - (s % 11);
  const dv = x === 11 ? '0' : x === 10 ? 'K' : String(x);
  return dv === l.slice(-1);
}

export const validarEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
export const validarTelefono = (t) => /^\+?\d[\d\s]{7,14}$/.test(String(t || '').trim());

export const MAX_BYTES = 10 * 1024 * 1024;
export const MAX_ARCHIVOS = 5;

const EXTENSIONES = {
  'application/pdf': ['pdf'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/vnd.dwg': ['dwg'],
};

/** Detecta el tipo real del archivo por su firma binaria. */
export async function tipoReal(archivo) {
  const b = new Uint8Array(await archivo.slice(0, 8).arrayBuffer());
  const hex = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  if (hex.startsWith('255044462d')) return 'application/pdf';
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png';
  if (/^AC10\d\d$/.test(new TextDecoder('latin1').decode(b.slice(0, 6)))) return 'image/vnd.dwg';
  return null;
}

/** Devuelve un mensaje de error o null si el archivo es aceptable. */
export async function revisarArchivo(archivo, permitidos = Object.keys(EXTENSIONES)) {
  if (archivo.size === 0) return `"${archivo.name}" está vacío`;
  if (archivo.size > MAX_BYTES) return `"${archivo.name}" supera los 10 MB permitidos`;
  const mime = await tipoReal(archivo);
  const ext = archivo.name.split('.').pop().toLowerCase();
  if (!mime || !permitidos.includes(mime)) return `"${archivo.name}": tipo de archivo no permitido`;
  if (!EXTENSIONES[mime].includes(ext)) return `"${archivo.name}": la extensión no corresponde al contenido`;
  return null;
}
