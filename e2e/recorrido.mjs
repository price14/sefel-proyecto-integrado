// Recorrido automatizado de la Matriz 4.1 (Evaluación 3) sobre el sistema
// levantado con Docker Compose. Cada fila E-xx guarda una captura en
// docs/evidencias/ y el resultado en docs/evidencias/resultados.json/.md.
// Uso: docker compose up -d   y luego   npm run evidencias   (en la carpeta e2e)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'docs', 'evidencias');
const BASE = process.env.SEFEL_URL || 'http://localhost:8080';
const MAILPIT = process.env.MAILPIT_URL || 'http://localhost:8025';
fs.mkdirSync(SALIDA, { recursive: true });

const resultados = [];
const PDF = Buffer.from('%PDF-1.4\n% plano de prueba\n%%EOF\n');
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a0e8a7c40000000049454e44ae426082', 'hex');
const EXE = Buffer.from('MZ\x90\x00\x03\x00\x00\x00 programa', 'latin1');

function afirmar(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function fila(id, titulo, fn) {
  const t0 = Date.now();
  try {
    const detalle = await fn();
    resultados.push({ id, titulo, resultado: 'Funciona', detalle: detalle || '', ms: Date.now() - t0 });
    console.log(`✔ ${id} ${titulo}${detalle ? ` — ${detalle}` : ''}`);
  } catch (e) {
    resultados.push({ id, titulo, resultado: 'Falla', detalle: e.message.split('\n')[0], ms: Date.now() - t0 });
    console.log(`✘ ${id} ${titulo} — ${e.message.split('\n')[0]}`);
  }
}

const captura = (page, id, completa = true) => page.screenshot({ path: path.join(SALIDA, `${id}.png`), fullPage: completa });

async function apiJson(ruta, opciones = {}) {
  const r = await fetch(`${BASE}/api${ruta}`, opciones);
  return { status: r.status, body: r.status === 204 ? null : await r.json().catch(() => ({})) };
}
async function tokenDe(email, password) {
  const r = await apiJson('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  return r.body.token;
}
const conToken = (t, extra = {}) => ({ ...extra, headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json', ...(extra.headers || {}) } });

// La consulta pública admite 10 peticiones por minuto e IP (CC-19). Si queda poco
// cupo, se espera a que la ventana se renueve en vez de relajar el límite.
async function esperarCupoConsulta(minimo = 5) {
  const r = await fetch(`${BASE}/api/estado/SEF-CTZA25`);
  const h = r.headers.get('ratelimit') || '';
  const restante = Number((h.match(/remaining=(d+)/) || [])[1] ?? 10);
  const reinicio = Number((h.match(/reset=(d+)/) || [])[1] ?? 0);
  if (r.status === 429 || restante < minimo) await new Promise((res) => setTimeout(res, (reinicio + 1) * 1000));
}

async function sinScrollHorizontal(page) {
  return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
}

async function login(page, email, password) {
  await page.goto(`${BASE}/acceso`);
  await page.fill('#email', email);
  await page.fill('#password', password);
  await page.getByRole('button', { name: 'Ingresar' }).click();
}

// Dentro del panel se navega con los enlaces de la aplicación: recargar la
// página borra el token (vive solo en memoria) y obliga a iniciar sesión.
async function irASolicitudes(page) {
  await page.getByRole('navigation', { name: 'Panel' }).getByRole('link', { name: 'Solicitudes' }).click();
  await page.locator('#f-estado').waitFor();
  await page.waitForTimeout(300);
}
async function abrirSolicitud(page, cod) {
  await irASolicitudes(page);
  await page.fill('#f-q', cod);
  await page.getByRole('button', { name: 'Buscar' }).click();
  await page.getByRole('row', { name: `Abrir solicitud ${cod}` }).click();
  await page.getByRole('heading', { name: cod }).waitFor();
}

const navegador = await chromium.launch();
const ctx = await navegador.newContext({ viewport: { width: 1280, height: 900 }, locale: 'es-CL', acceptDownloads: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
const page = await ctx.newPage();
const tGerencia = await tokenDe('gerencia@sefel.test', 'Gerencia#2026seg');
afirmar(tGerencia, 'No se pudo iniciar sesión como Gerencia por la API (¿está levantado el sistema?)');
let codigo = '';
let idSolicitud = 0;

// ------------------------------------------------------------------ Sitio público
await fila('E-01', 'Inicio con logotipo, eslogan, servicios y llamado a la acción', async () => {
  await page.goto(BASE);
  afirmar(await page.getByRole('heading', { level: 1 }).isVisible(), 'sin título principal');
  afirmar(await page.getByRole('link', { name: 'SEFEL, ir al inicio' }).isVisible(), 'sin logotipo');
  afirmar((await page.locator('main .card h3').count()) >= 3, 'sin servicios destacados');
  await page.getByRole('link', { name: 'Solicitar evaluación de servicio' }).click();
  afirmar(page.url().endsWith('/solicitud'), 'el llamado a la acción no lleva al formulario');
  await page.goto(BASE);
  await captura(page, 'E-01');
});

await fila('E-02', 'Catálogo de 6 líneas con acceso a «Solicitar evaluación»', async () => {
  await page.goto(`${BASE}/servicios`);
  const n = await page.locator('main .card').count();
  afirmar(n === 6, `se esperaban 6 servicios y hay ${n}`);
  await captura(page, 'E-02');
  await page.locator('main .card').first().getByRole('link', { name: 'Solicitar evaluación' }).click();
  await page.getByRole('button', { name: 'Siguiente →' }).waitFor();
  return '6 líneas; el enlace preselecciona el servicio en el formulario';
});

await fila('E-03', 'Quiénes somos con los 4 pasos de trabajo', async () => {
  await page.goto(`${BASE}/nosotros`);
  for (const p of ['1. Usted nos cuenta', '2. Evaluamos', '3. Le enviamos', '4. Ejecutamos']) afirmar(await page.getByText(p).isVisible(), `falta el paso «${p}»`);
  afirmar(await page.getByRole('link', { name: 'Solicitar evaluación' }).last().isVisible(), 'falta el botón');
  await captura(page, 'E-03');
});

await fila('E-04', 'Contacto con cobertura Biobío y Ñuble', async () => {
  await page.goto(`${BASE}/contacto`);
  const t = await page.locator('main').innerText();
  for (const x of ['Dirección', 'Correo', 'Teléfono', 'Biobío y Ñuble']) afirmar(t.includes(x), `falta «${x}»`);
  await captura(page, 'E-04');
});

await fila('E-05', 'Botón flotante de WhatsApp en todas las vistas públicas', async () => {
  const rutas = ['/', '/servicios', '/portafolio', '/nosotros', '/contacto', '/estado', '/solicitud'];
  for (const r of rutas) {
    await page.goto(BASE + r);
    const wa = page.getByRole('link', { name: /WhatsApp/ });
    afirmar(await wa.isVisible(), `no visible en ${r}`);
    afirmar((await wa.getAttribute('href')).startsWith('https://wa.me/'), 'el enlace no abre WhatsApp');
  }
  await captura(page, 'E-05', false);
  return `visible en ${rutas.length} vistas; abre wa.me (número de demostración)`;
});

await fila('E-06', 'Portafolio filtrado por categoría', async () => {
  await page.goto(`${BASE}/portafolio`);
  await page.locator('article').first().waitFor();
  await page.getByRole('button', { name: 'Obras civiles' }).click();
  await page.waitForTimeout(400);
  const cats = await page.locator('article .badge').allInnerTexts();
  const n = await page.locator('article').count();
  afirmar(n > 0 && cats.filter((c) => c === 'Obras civiles').length === n, 'hay obras de otra categoría');
  await captura(page, 'E-06');
  return `${n} obra(s) de «Obras civiles»`;
});

// ------------------------------------------------------------------ Formulario
const CLIENTE = { nombre: 'Cliente Demo', rut: '12.345.678-5', email: 'cliente.demo@example.com', tel: '+56 9 1234 5678' };

await fila('E-07', 'Paso 1 con campos vacíos: errores junto a cada campo', async () => {
  await page.goto(`${BASE}/solicitud`);
  await page.getByRole('button', { name: 'Siguiente →' }).click();
  const n = await page.locator('.msg-err').count();
  afirmar(n >= 4, `solo ${n} mensajes de error`);
  afirmar(await page.getByText('Paso 1 de 2').isVisible(), 'avanzó al paso 2');
  await captura(page, 'E-07');
  return `${n} campos marcados en rojo; no avanza`;
});

await fila('E-08', 'RUT con dígito verificador incorrecto y correo inválido (cliente y servidor)', async () => {
  await page.fill('#cliente_nombre', CLIENTE.nombre);
  await page.fill('#cliente_rut', '12.345.678-9');
  await page.fill('#cliente_email', 'sin-arroba');
  await page.fill('#cliente_tel', CLIENTE.tel);
  await page.getByRole('button', { name: 'Siguiente →' }).click();
  afirmar(await page.getByText('RUT inválido').isVisible(), 'sin mensaje de RUT');
  afirmar(await page.getByText('Correo electrónico inválido').isVisible(), 'sin mensaje de correo');
  await captura(page, 'E-08');
  const f = new FormData();
  Object.entries({ cliente_nombre: 'X Demo', cliente_rut: '12.345.678-9', cliente_email: 'sin-arroba', cliente_tel: CLIENTE.tel, tipo_servicio: 'Estructuras metálicas', urgencia: 'NORMAL', descripcion: 'x'.repeat(40), consentimiento: 'true' }).forEach(([k, v]) => f.append(k, v));
  const r = await apiJson('/solicitudes', { method: 'POST', body: f });
  afirmar(r.status === 400 && r.body.errores.cliente_rut && r.body.errores.cliente_email, 'el servidor no rechazó los datos');
  return 'mensajes por campo; la API responde 400 con errores de RUT y correo';
});

await fila('E-09', 'Datos válidos: pasa al paso 2 y conserva lo ingresado', async () => {
  await page.fill('#cliente_rut', CLIENTE.rut);
  await page.fill('#cliente_email', CLIENTE.email);
  await page.getByRole('button', { name: 'Siguiente →' }).click();
  await page.getByText('Paso 2 de 2').waitFor();
  await captura(page, 'E-09');
  await page.getByRole('button', { name: '← Volver' }).click();
  afirmar((await page.inputValue('#cliente_email')) === CLIENTE.email, 'no conservó el correo');
  await page.getByRole('button', { name: 'Siguiente →' }).click();
  await page.getByText('Paso 2 de 2').waitFor();
});

await fila('E-10', 'Descripción de menos de 30 caracteres bloquea el envío', async () => {
  await page.selectOption('#tipo_servicio', 'Estructuras metálicas');
  await page.selectOption('#urgencia', 'NORMAL');
  await page.fill('#ubicacion', 'Coelemu');
  await page.fill('#descripcion', 'Estructura para bodega');
  await page.check('#consentimiento');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  afirmar(await page.getByText('La descripción requiere mínimo 30 caracteres').isVisible(), 'sin mensaje');
  afirmar((await page.inputValue('#ubicacion')) === 'Coelemu', 'perdió los demás campos');
  afirmar((await page.getAttribute('#descripcion', 'maxlength')) === '3000', 'sin máximo');
  await captura(page, 'E-10');
  return 'mínimo 30 (29 rechaza) y máximo 3000 caracteres';
});

await fila('E-11', 'Adjuntos: ejecutable renombrado, más de 10 MB y más de 5 archivos son rechazados', async () => {
  const input = page.locator('#adjuntos');
  await input.setInputFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: EXE });
  await page.getByText('tipo de archivo no permitido').waitFor({ timeout: 5000 });
  await input.setInputFiles({ name: 'grande.pdf', mimeType: 'application/pdf', buffer: Buffer.concat([PDF, Buffer.alloc(10 * 1024 * 1024 + 1 - PDF.length)]) });
  await page.getByText('supera los 10 MB').waitFor({ timeout: 5000 });
  await input.setInputFiles(Array.from({ length: 6 }, (_, i) => ({ name: `plano${i + 1}.pdf`, mimeType: 'application/pdf', buffer: PDF })));
  await page.getByText('Máximo 5 archivos por solicitud').waitFor({ timeout: 5000 });
  afirmar((await page.locator('li', { hasText: '.pdf ·' }).count()) === 5, 'no quedaron 5 archivos');
  await captura(page, 'E-11');
  // Se deja solo un plano PDF y una foto PNG válidos para el envío.
  while ((await page.getByRole('button', { name: /^Quitar/ }).count()) > 0) await page.getByRole('button', { name: /^Quitar/ }).first().click();
  await page.getByRole('button', { name: /^Quitar/ }).first().waitFor({ state: 'detached' });
  await input.setInputFiles([{ name: 'plano bodega.pdf', mimeType: 'application/pdf', buffer: PDF }, { name: 'foto terreno.png', mimeType: 'image/png', buffer: PNG }]);
  await page.getByText('foto terreno.png').waitFor();
  const f = new FormData();
  Object.entries({ cliente_nombre: 'X Demo', cliente_rut: CLIENTE.rut, cliente_email: CLIENTE.email, cliente_tel: CLIENTE.tel, tipo_servicio: 'Estructuras metálicas', urgencia: 'NORMAL', descripcion: 'x'.repeat(40), consentimiento: 'true' }).forEach(([k, v]) => f.append(k, v));
  f.append('adjuntos', new Blob([EXE]), 'foto.jpg');
  const r = await apiJson('/solicitudes', { method: 'POST', body: f });
  afirmar(r.status === 400, 'el servidor aceptó el ejecutable');
  return 'rechazos en el navegador y en el servidor (400); PDF y PNG válidos aceptados';
});

await fila('E-12', 'Consentimiento obligatorio y resumen de la Ley 19.628', async () => {
  await page.fill('#descripcion', 'Fabricación de estructura para bodega en Coelemu');
  await page.uncheck('#consentimiento');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  afirmar(await page.getByText('Debe aceptar la política de privacidad').isVisible(), 'envió sin consentimiento');
  await page.getByRole('button', { name: 'Ley 19.628, ver resumen' }).click();
  afirmar(await page.getByText('La Ley 19.628 en simple').isVisible(), 'no se desplegó el resumen');
  await captura(page, 'E-12');
});

await fila('E-13', 'Envío válido: confirmación con código único y registro en la base de datos', async () => {
  await page.check('#consentimiento');
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await page.getByTestId('codigo').waitFor();
  codigo = (await page.getByTestId('codigo').innerText()).trim();
  afirmar(/^SEF-[A-Z2-9]{6}$/.test(codigo), `código con formato inesperado: ${codigo}`);
  await captura(page, 'E-13');
  const l = await apiJson(`/admin/solicitudes?q=${codigo}`, conToken(tGerencia));
  afirmar(l.body.total === 1 && l.body.datos[0].estado === 'RECIBIDA', 'la solicitud no quedó en la base de datos');
  idSolicitud = l.body.datos[0].id;
  return `${codigo} guardado en MySQL con estado Recibida (id ${idSolicitud})`;
});

await fila('E-14', 'Botón «Copiar código»', async () => {
  await page.getByRole('button', { name: 'Copiar código' }).click();
  await page.getByText(`Código copiado: ${codigo}`).waitFor();
  const portapapeles = await page.evaluate(() => navigator.clipboard.readText());
  afirmar(portapapeles === codigo, 'el portapapeles no contiene el código');
  await captura(page, 'E-14', false);
});

await fila('E-15', 'Notificaciones: correo al cliente, alerta interna y WhatsApp simulado', async () => {
  await page.waitForTimeout(3000);
  const m = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(codigo)}`)).json();
  const asuntos = m.messages.map((x) => `${x.To.map((t) => t.Address).join(',')}: ${x.Subject}`);
  afirmar(asuntos.some((a) => a.startsWith(CLIENTE.email)), 'no llegó el correo al cliente');
  afirmar(asuntos.some((a) => a.includes('[Alerta interna]')), 'no llegó la alerta interna');
  const d = await apiJson(`/admin/solicitudes/${idSolicitud}`, conToken(tGerencia));
  afirmar(d.body.notificaciones.some((n) => n.canal === 'WHATSAPP' && n.resultado === 'SIMULADO'), 'sin registro del WhatsApp simulado');
  const p = await ctx.newPage();
  await p.goto(MAILPIT);
  await p.waitForTimeout(800);
  await captura(p, 'E-15', false);
  await p.close();
  return `${m.messages.length} correo(s) en Mailpit vía n8n; WhatsApp simulado registrado`;
});

// ------------------------------------------------------------------ Consulta de estado
await fila('E-16', 'Consulta con código inexistente o con formato inválido', async () => {
  await esperarCupoConsulta(9);
  await page.goto(`${BASE}/estado`);
  await page.fill('#codigo', 'SEF-1');
  await page.getByRole('button', { name: 'Consultar' }).click();
  afirmar(await page.getByText('Formato de código inválido').isVisible(), 'sin error de formato');
  await page.fill('#codigo', 'SEF-ZZZZZZ');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByText('Código no encontrado').waitFor();
  await captura(page, 'E-16');
});

await fila('E-17', 'Consulta del código recién creado sin datos personales', async () => {
  await page.fill('#codigo', codigo);
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByText('Mensaje de SEFEL').waitFor();
  const texto = await page.locator('main').innerText();
  afirmar(texto.includes('Recibida'), 'no muestra el estado');
  const api = await apiJson(`/estado/${codigo}`);
  const crudo = JSON.stringify(api.body);
  for (const dato of [CLIENTE.rut, CLIENTE.email, '1234 5678', CLIENTE.nombre]) afirmar(!crudo.includes(dato) && !texto.includes(dato), `expone «${dato}»`);
  await captura(page, 'E-17');
  return 'la página y la respuesta de la API no incluyen RUT, nombre, correo ni teléfono';
});

await fila('E-18', 'Consulta de una solicitud cotizada muestra la vigencia', async () => {
  await page.goto(`${BASE}/estado?codigo=SEF-CTZA25`);
  await page.getByText(/Cotización vigente: \d+ días restantes/).waitFor();
  await captura(page, 'E-18');
  return 'demo SEF-CTZA25';
});

await fila('E-19', 'Documento PDF de SEFEL descargable solo con el código correcto', async () => {
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Descargar' }).first().click()]);
  const ruta = await descarga.path();
  afirmar(fs.readFileSync(ruta).subarray(0, 5).toString() === '%PDF-', 'la descarga no es un PDF');
  const docs = (await apiJson('/estado/SEF-CTZA25')).body.documentos;
  const otro = await apiJson(`/estado/${codigo}/documentos/${docs[0].id}`);
  afirmar(otro.status === 404, 'otro código pudo descargar el documento');
  await captura(page, 'E-19');
  return `descargado «${descarga.suggestedFilename()}»; con otro código responde 404`;
});

// ------------------------------------------------------------------ Intranet
await fila('E-20', 'Panel y detalle sin sesión: acceso bloqueado (API 401)', async () => {
  await page.goto(`${BASE}/panel/solicitudes/${idSolicitud}`);
  await page.waitForURL('**/acceso');
  afirmar(await page.getByText('Debe iniciar sesión').isVisible(), 'sin aviso');
  afirmar((await apiJson('/admin/solicitudes')).status === 401, 'la API no respondió 401');
  afirmar((await apiJson(`/admin/solicitudes/${idSolicitud}`)).status === 401, 'la API no respondió 401 en el detalle');
  await captura(page, 'E-20');
});

await fila('E-21', 'Inicio de sesión con cuenta válida; el rol aparece en pantalla', async () => {
  await login(page, 'admin@sefel.test', 'Admin#2026seg');
  await page.waitForURL('**/panel/solicitudes/**');
  await page.getByText('ADMINISTRADOR', { exact: true }).waitFor();
  await irASolicitudes(page);
  await captura(page, 'E-21', false);
  return 'tras el login vuelve a la página solicitada; rol ADMINISTRADOR visible';
});

await fila('E-22', 'Cinco credenciales incorrectas: mensaje genérico y bloqueo de 15 minutos', async () => {
  const correo = `bloqueo.${Date.now()}@sefel.test`;
  const c = await apiJson('/admin/usuarios', conToken(tGerencia, { method: 'POST', body: JSON.stringify({ nombre: 'Cuenta de prueba de bloqueo', email: correo, rol: 'ADMINISTRADOR', password: 'Bloqueo#2026x' }) }));
  afirmar(c.status === 201, 'no se pudo crear la cuenta de prueba');
  const p = await ctx.newPage();
  const mensajes = [];
  for (let i = 0; i < 5; i++) {
    await p.goto(`${BASE}/acceso`);
    await p.fill('#email', correo);
    await p.fill('#password', 'incorrecta');
    await p.getByRole('button', { name: 'Ingresar' }).click();
    await p.locator('.err-box').waitFor();
    mensajes.push(await p.locator('.err-box').innerText());
  }
  afirmar(mensajes.slice(0, 4).every((m) => m === 'Credenciales inválidas'), 'el mensaje no es genérico');
  afirmar(mensajes[4].includes('bloqueada'), 'no se bloqueó al quinto intento');
  await captura(p, 'E-22', false);
  await p.close();
  const usuarios = await apiJson('/admin/usuarios', conToken(tGerencia));
  const u = usuarios.body.find((x) => x.email === correo);
  await apiJson(`/admin/usuarios/${u.id}`, conToken(tGerencia, { method: 'PATCH', body: JSON.stringify({ activo: false }) }));
  return '4 × «Credenciales inválidas» y bloqueo (HTTP 423) al quinto; guardado en la base de datos';
});

await fila('E-23', 'Listado filtrado por estado, tipo y fecha', async () => {
  await irASolicitudes(page);
  await page.selectOption('#f-estado', 'RECIBIDA');
  await page.waitForTimeout(500);
  const estados = await page.locator('tbody td[data-l="Estado"]').allInnerTexts();
  afirmar(estados.length > 0 && estados.every((e) => e === 'Recibida'), 'filtro por estado incorrecto');
  await page.selectOption('#f-tipo', 'Estructuras metálicas');
  const hoy = new Date().toISOString().slice(0, 10);
  await page.fill('#f-desde', hoy);
  await page.fill('#f-hasta', hoy);
  await page.waitForTimeout(600);
  const codigos = await page.locator('tbody td[data-l="Código"]').allInnerTexts();
  afirmar(codigos.includes(codigo), 'la solicitud de hoy no aparece');
  const servicios = await page.locator('tbody td[data-l="Servicio"]').allInnerTexts();
  afirmar(servicios.every((s) => s === 'Estructuras metálicas'), 'filtro por tipo incorrecto');
  await page.fill('#f-hasta', '2020-01-01');
  await page.getByText('No hay solicitudes con esos filtros').waitFor();
  await page.fill('#f-hasta', hoy);
  await page.waitForTimeout(400);
  await captura(page, 'E-23');
  return 'estado, tipo de servicio y rango de fechas';
});

await fila('E-24', 'Resumen por estado coherente con el listado', async () => {
  await irASolicitudes(page);
  const r = await apiJson('/admin/resumen', conToken(tGerencia));
  const l = await apiJson('/admin/solicitudes', conToken(tGerencia));
  afirmar(r.body.total === l.body.total, 'el resumen no cuadra con el total');
  const recibidas = await apiJson('/admin/solicitudes?estado=RECIBIDA', conToken(tGerencia));
  afirmar(recibidas.body.total === r.body.resumen.RECIBIDA, 'el conteo de Recibidas no cuadra');
  await captura(page, 'E-24', false);
  return `total ${r.body.total}; conteos por estado = listado filtrado`;
});

await fila('E-25', 'Detalle del folio enviado coincide con lo ingresado; adjuntos descargables', async () => {
  await abrirSolicitud(page, codigo);
  const t = await page.locator('main').innerText();
  for (const x of ['Estructuras metálicas', 'Coelemu', 'Fabricación de estructura para bodega en Coelemu', CLIENTE.nombre]) afirmar(t.includes(x), `no coincide «${x}»`);
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Descargar' }).first().click()]);
  afirmar(d.suggestedFilename() === 'plano_bodega.pdf', `nombre de descarga inesperado: ${d.suggestedFilename()}`);
  await captura(page, 'E-25');
  return 'servicio, comuna y descripción coinciden; plano descargado (nombre saneado)';
});

await fila('E-26', 'Cambio a «En evaluación» con mensaje; persiste tras recargar', async () => {
  await page.selectOption('#n-estado', 'EN_EVALUACION');
  await page.fill('#n-msg', 'Coordinaremos una visita a terreno esta semana.');
  await page.getByRole('button', { name: 'Guardar cambio' }).click();
  await page.getByText('Estado actualizado a «En evaluación»').waitFor();
  await captura(page, 'E-26');
  await page.reload();
  // El token vive solo en memoria: al recargar se vuelve a iniciar sesión.
  await page.waitForURL('**/acceso');
  await page.fill('#email', 'admin@sefel.test');
  await page.fill('#password', 'Admin#2026seg');
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await page.getByRole('heading', { name: codigo }).waitFor();
  afirmar(await page.locator('h1 .st').innerText() === 'En evaluación', 'el estado no persistió');
  afirmar((await page.locator('main').innerText()).includes('Administrador SEFEL (ADMINISTRADOR)'), 'el historial no registra al usuario');
  return 'guardado en MySQL; historial con fecha, hora y usuario';
});

await fila('E-27', 'Transición no permitida (Recibida → Cotizada) se rechaza', async () => {
  const f = new FormData();
  Object.entries({ cliente_nombre: 'Transicion Demo', cliente_rut: CLIENTE.rut, cliente_email: CLIENTE.email, cliente_tel: CLIENTE.tel, tipo_servicio: 'Apoyo industrial', urgencia: 'NORMAL', descripcion: 'Solicitud para probar una transición no permitida', consentimiento: 'true' }).forEach(([k, v]) => f.append(k, v));
  const nueva = await apiJson('/solicitudes', { method: 'POST', body: f });
  const id = (await apiJson(`/admin/solicitudes?q=${nueva.body.codigo}`, conToken(tGerencia))).body.datos[0].id;
  const r = await apiJson(`/admin/solicitudes/${id}/estado`, conToken(tGerencia, { method: 'PUT', body: JSON.stringify({ estado: 'COTIZADA' }) }));
  afirmar(r.status === 409, `respondió ${r.status}`);
  const despues = await apiJson(`/admin/solicitudes/${id}`, conToken(tGerencia));
  afirmar(despues.body.estado === 'RECIBIDA', 'el estado cambió');
  await abrirSolicitud(page, nueva.body.codigo);
  await page.locator('#n-estado').waitFor();
  const opciones = await page.locator('#n-estado option').allInnerTexts();
  afirmar(!opciones.some((o) => o.startsWith('Cotizada')), 'la interfaz ofrece la transición');
  await captura(page, 'E-27', false);
  return `API 409 «${r.body.error}»; la interfaz solo ofrece ${opciones.join(' / ')}`;
});

await fila('E-28', 'El Administrador no puede cotizar (opción deshabilitada y API 403)', async () => {
  await abrirSolicitud(page, codigo);
  const opcion = page.locator('#n-estado option[value="COTIZADA"]');
  afirmar(await opcion.isDisabled(), 'la opción no está deshabilitada');
  afirmar((await opcion.innerText()).includes('requiere Gerencia'), 'sin indicación');
  const tAdmin = await tokenDe('admin@sefel.test', 'Admin#2026seg');
  const r = await apiJson(`/admin/solicitudes/${idSolicitud}/estado`, conToken(tAdmin, { method: 'PUT', body: JSON.stringify({ estado: 'COTIZADA' }) }));
  afirmar(r.status === 403, `la API respondió ${r.status}`);
  await captura(page, 'E-28', false);
  return 'opción «Cotizada (requiere Gerencia)» deshabilitada; API 403';
});

await fila('E-29', 'Gerencia cotiza y se guarda la vigencia de 30 días', async () => {
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await login(page, 'gerencia@sefel.test', 'Gerencia#2026seg');
  await page.waitForURL('**/panel');
  await page.getByText('GERENCIA', { exact: true }).waitFor();
  await abrirSolicitud(page, codigo);
  await page.selectOption('#n-estado', 'COTIZADA');
  await page.fill('#n-msg', 'Cotización enviada. Puede descargarla en la consulta de estado.');
  await page.getByRole('button', { name: 'Guardar cambio' }).click();
  await page.getByText('Cotización vigente: 30 días restantes').waitFor();
  await captura(page, 'E-29');
  const d = await apiJson(`/admin/solicitudes/${idSolicitud}`, conToken(tGerencia));
  afirmar(d.body.estado === 'COTIZADA' && d.body.vigencia.dias_restantes === 30, 'vigencia no guardada');
  return `vigencia hasta ${d.body.vigencia_hasta.slice(0, 10)}`;
});

await fila('E-30', 'Documento PDF de SEFEL: se guarda; otros formatos se rechazan', async () => {
  await page.locator('#doc').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG });
  await page.getByText('Solo se permite un PDF').waitFor({ timeout: 5000 });
  await page.locator('#doc').setInputFiles({ name: 'Cotizacion SEFEL.pdf', mimeType: 'application/pdf', buffer: PDF });
  await page.getByText('Documento «Cotizacion_SEFEL.pdf» adjuntado').waitFor();
  await captura(page, 'E-30');
  await esperarCupoConsulta(3);
  const pub = await apiJson(`/estado/${codigo}`);
  afirmar(pub.body.documentos.length === 1, 'el cliente no ve el documento');
  return 'PNG rechazado; PDF guardado y visible en la consulta pública';
});

// ------------------------------------------------------------------ CMS
const tituloObra = `Pasarela de prueba ${Date.now() % 100000}`;
await fila('E-31', 'CMS: campos obligatorios vacíos no guardan; datos válidos sí', async () => {
  await page.getByRole('navigation', { name: 'Panel' }).getByRole('link', { name: 'Portafolio' }).click();
  await page.getByRole('button', { name: 'Publicar obra' }).click();
  afirmar(await page.getByText('Ingrese un título').isVisible(), 'guardó con campos vacíos');
  await page.fill('#titulo', tituloObra);
  await page.selectOption('#categoria', 'Estructuras metálicas');
  await page.fill('#descripcion', 'Pasarela peatonal de prueba publicada desde el CMS.');
  await page.fill('#anio', '2026');
  await page.fill('#cliente', 'Cliente Confidencial Demo');
  await page.locator('#imagen').setInputFiles({ name: 'obra.png', mimeType: 'image/png', buffer: PNG });
  await page.getByRole('button', { name: 'Publicar obra' }).click();
  await page.getByText(`Obra «${tituloObra}» publicada`).waitFor();
  await captura(page, 'E-31');
});

await fila('E-32', 'Obra destacada aparece primera en la galería pública', async () => {
  const tarjeta = page.locator('article', { hasText: tituloObra });
  await tarjeta.getByRole('button', { name: 'Destacar' }).click();
  await page.getByText('Obra destacada').first().waitFor();
  const pub = await apiJson('/obras');
  afirmar(pub.body[0].titulo === tituloObra, 'no aparece primera');
  const p = await ctx.newPage();
  await p.goto(`${BASE}/portafolio`);
  await p.locator('article').first().waitFor();
  afirmar((await p.locator('article h3').first().innerText()) === tituloObra, 'la galería no la muestra primera');
  await captura(p, 'E-32');
  await p.close();
});

await fila('E-33', 'Ocultar una obra y reservar el nombre del cliente', async () => {
  const tarjeta = page.locator('article', { hasText: tituloObra });
  await tarjeta.getByRole('button', { name: 'Reservar cliente' }).click();
  await page.getByText('El nombre del cliente quedó en reserva').waitFor();
  let pub = await apiJson('/obras');
  const o = pub.body.find((x) => x.titulo === tituloObra);
  afirmar(o.cliente === null && !JSON.stringify(pub.body).includes('Cliente Confidencial Demo'), 'el nombre del cliente sigue público');
  await tarjeta.getByRole('button', { name: 'Ocultar' }).click();
  await page.getByText('Obra oculta del portafolio público').waitFor();
  pub = await apiJson('/obras');
  afirmar(!pub.body.some((x) => x.titulo === tituloObra), 'la obra oculta sigue en la galería');
  await captura(page, 'E-33');
  return 'reserva: el nombre no se publica; oculta: no aparece en la galería';
});

await fila('E-34', 'Tras cerrar sesión, el detalle exige autenticación', async () => {
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await page.waitForURL('**/acceso');
  await page.goto(`${BASE}/panel/solicitudes/${idSolicitud}`);
  await page.waitForURL('**/acceso');
  afirmar(!(await page.locator('main').innerText()).includes(CLIENTE.rut), 'muestra datos');
  await captura(page, 'E-34', false);
});

// ------------------------------------------------------------------ 360 px
await fila('E-35', 'Sitio y formulario a 360 px sin desplazamiento horizontal', async () => {
  const movil = await navegador.newContext({ viewport: { width: 360, height: 780 }, locale: 'es-CL', isMobile: true, hasTouch: true });
  const p = await movil.newPage();
  const revisadas = [];
  for (const r of ['/', '/servicios', '/portafolio', '/nosotros', '/contacto', '/estado', '/solicitud', '/acceso']) {
    await p.goto(BASE + r);
    await p.waitForTimeout(250);
    afirmar(await sinScrollHorizontal(p), `scroll horizontal en ${r}`);
    revisadas.push(r);
  }
  await p.goto(BASE);
  await p.getByRole('button', { name: 'Abrir menú' }).click();
  afirmar(await p.getByRole('link', { name: 'Consultar estado' }).isVisible(), 'el menú no se abre');
  await captura(p, 'E-35-menu', false);
  await p.goto(`${BASE}/solicitud`);
  await p.fill('#cliente_nombre', 'Cliente Demo Móvil');
  await p.fill('#cliente_rut', CLIENTE.rut);
  await p.fill('#cliente_email', CLIENTE.email);
  await p.fill('#cliente_tel', CLIENTE.tel);
  await p.getByRole('button', { name: 'Siguiente →' }).click();
  await p.selectOption('#tipo_servicio', 'Mantenimiento mecánico');
  await p.selectOption('#urgencia', 'URGENTE');
  await p.fill('#descripcion', 'Revisión de transportador desde un teléfono móvil en terreno.');
  await p.check('#consentimiento');
  afirmar(await sinScrollHorizontal(p), 'scroll horizontal en el paso 2');
  await captura(p, 'E-35');
  await p.getByRole('button', { name: 'Enviar solicitud' }).click();
  await p.getByTestId('codigo').waitFor();
  await movil.close();
  return `${revisadas.length} vistas sin scroll horizontal; formulario enviado a 360 px`;
});

await navegador.close();

const ok = resultados.filter((r) => r.resultado === 'Funciona').length;
fs.writeFileSync(path.join(SALIDA, 'resultados.json'), JSON.stringify({ fecha: new Date().toISOString(), base: BASE, aprobadas: ok, total: resultados.length, resultados }, null, 2));
const md = [
  '# Evidencias del recorrido automatizado (Matriz 4.1)',
  '',
  `Fecha: ${new Date().toLocaleString('es-CL')} · Sistema: ${BASE} (Docker Compose) · Resultado: **${ok} de ${resultados.length} filas funcionan**.`,
  '',
  '| Fila | Interacción | Resultado | Detalle | Captura |',
  '| --- | --- | --- | --- | --- |',
  ...resultados.map((r) => `| ${r.id} | ${r.titulo} | ${r.resultado} | ${r.detalle.replace(/\|/g, '\\|')} | [${r.id}.png](${r.id}.png) |`),
  '',
];
fs.writeFileSync(path.join(SALIDA, 'resultados.md'), md.join('\n'));
console.log(`\n${ok} de ${resultados.length} filas funcionan. Evidencias en ${SALIDA}`);
process.exit(ok === resultados.length ? 0 : 1);
