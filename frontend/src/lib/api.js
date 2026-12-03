// Cliente HTTP de la API. El token JWT vive solo en memoria (no en localStorage).
let token = null;
let alExpirar = () => {};

export function fijarToken(t) {
  token = t;
}
export function alExpirarSesion(fn) {
  alExpirar = fn;
}

export async function api(ruta, { method = 'GET', body, form, autenticado = false } = {}) {
  const headers = {};
  if (autenticado && token) headers.Authorization = `Bearer ${token}`;
  let cuerpo;
  if (form) cuerpo = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    cuerpo = JSON.stringify(body);
  }
  let r;
  try {
    r = await fetch(`/api${ruta}`, { method, headers, body: cuerpo });
  } catch {
    return { ok: false, status: 0, data: { error: 'No fue posible conectar con el servidor. Revise su conexión.' } };
  }
  let data = null;
  if (r.status !== 204) {
    try {
      data = await r.json();
    } catch {
      data = {};
    }
  }
  if (autenticado && r.status === 401) alExpirar();
  if (r.status === 429) data = { error: data?.error || 'Demasiadas solicitudes. Intente nuevamente en un minuto.' };
  return { ok: r.ok, status: r.status, data: data || {} };
}

/** Descarga un archivo protegido usando el token y lo entrega al navegador. */
export async function descargar(ruta, nombre) {
  const r = await fetch(`/api${ruta}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  if (r.status === 401) {
    alExpirar();
    return false;
  }
  if (!r.ok) return false;
  const url = URL.createObjectURL(await r.blob());
  const a = document.createElement('a');
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
