'use strict';
const express = require('express');
const { Op } = require('sequelize');
const { modelos, getSequelize } = require('../db');
const { autenticar, requiere, limitador } = require('../middleware/seguridad');
const { subida, guardar, eliminar, resolver } = require('../almacen');
const { validarArchivo, sanitizarNombre } = require('../lib/adjuntos');
const { evaluarTransicion, siguientes } = require('../lib/estados');
const { calcularVigencia, diasRestantes, estaVigente } = require('../lib/vigencia');
const { ESTADOS, SERVICIOS, CATEGORIAS_OBRA, ROLES } = require('../lib/catalogos');
const { hashPassword, validarPolitica } = require('../lib/auth');
const { validarEmail } = require('../lib/validaciones');
const { notificar } = require('../notificador');

const router = express.Router();
router.use(limitador(300), autenticar);

const idParam = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};
const fechaValida = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

// ---------------------------------------------------------------- Solicitudes
// UC-08 / RF-09: listado con filtros por estado, tipo, fecha y texto; paginado.
router.get('/solicitudes', requiere('panel:listar'), async (req, res, next) => {
  try {
    const where = {};
    const { estado, tipo, desde, hasta, q } = req.query;
    if (estado) where.estado = String(estado);
    if (tipo) where.tipo_servicio = String(tipo);
    if (fechaValida(desde) || fechaValida(hasta)) {
      where.creado_en = {};
      if (fechaValida(desde)) where.creado_en[Op.gte] = new Date(`${desde}T00:00:00Z`);
      if (fechaValida(hasta)) where.creado_en[Op.lt] = new Date(new Date(`${hasta}T00:00:00Z`).getTime() + 86400000);
    }
    if (q && String(q).trim()) {
      const t = `%${String(q).trim().slice(0, 60)}%`;
      where[Op.or] = [{ codigo: { [Op.like]: t } }, { cliente_nombre: { [Op.like]: t } }, { razon_social: { [Op.like]: t } }];
    }
    const limite = Math.min(100, Math.max(1, Number.parseInt(req.query.limite, 10) || 25));
    const pagina = Math.max(1, Number.parseInt(req.query.pagina, 10) || 1);
    const { rows, count } = await modelos.Solicitud.findAndCountAll({
      where,
      attributes: ['id', 'codigo', 'estado', 'tipo_servicio', 'urgencia', 'tipo_cliente', 'cliente_nombre', 'razon_social', 'ubicacion', 'creado_en'],
      order: [['creado_en', 'DESC'], ['id', 'DESC']],
      limit: limite,
      offset: (pagina - 1) * limite,
    });
    res.json({ datos: rows, total: count, pagina, limite, paginas: Math.max(1, Math.ceil(count / limite)) });
  } catch (e) {
    next(e);
  }
});

// RF-17: resumen ejecutivo por estado.
router.get('/resumen', requiere('panel:resumen'), async (req, res, next) => {
  try {
    const filas = await modelos.Solicitud.findAll({
      attributes: ['estado', [getSequelize().fn('COUNT', getSequelize().col('id')), 'total']],
      group: ['estado'],
      raw: true,
    });
    const resumen = Object.fromEntries(Object.keys(ESTADOS).map((k) => [k, 0]));
    for (const f of filas) resumen[f.estado] = Number(f.total);
    res.json({ resumen, total: Object.values(resumen).reduce((a, b) => a + b, 0) });
  } catch (e) {
    next(e);
  }
});

// CC-41: efectividad del sitio, comparando solicitudes aceptadas y rechazadas.
// La tasa de aceptación considera solo las solicitudes cerradas (aceptadas + rechazadas).
const tasa = (a, r) => (a + r > 0 ? Math.round((a / (a + r)) * 1000) / 10 : null);
const mesDe = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

router.get('/efectividad', requiere('panel:resumen'), async (req, res, next) => {
  try {
    const { desde, hasta } = req.query;
    const where = {};
    if (fechaValida(desde) || fechaValida(hasta)) {
      where.creado_en = {};
      if (fechaValida(desde)) where.creado_en[Op.gte] = new Date(`${desde}T00:00:00Z`);
      if (fechaValida(hasta)) where.creado_en[Op.lt] = new Date(new Date(`${hasta}T00:00:00Z`).getTime() + 86400000);
    }
    const filas = await modelos.Solicitud.findAll({ where, attributes: ['estado', 'tipo_servicio', 'creado_en'], raw: true });

    const vacio = () => ({ aceptadas: 0, rechazadas: 0, en_curso: 0 });
    const sumar = (acc, estado) => {
      if (estado === 'ACEPTADA') acc.aceptadas += 1;
      else if (estado === 'RECHAZADA') acc.rechazadas += 1;
      else acc.en_curso += 1;
    };
    const global = vacio();
    const servicios = new Map(SERVICIOS.map((s) => [s, vacio()]));
    const meses = new Map();
    for (const f of filas) {
      sumar(global, f.estado);
      if (!servicios.has(f.tipo_servicio)) servicios.set(f.tipo_servicio, vacio());
      sumar(servicios.get(f.tipo_servicio), f.estado);
      const m = mesDe(new Date(f.creado_en));
      if (!meses.has(m)) meses.set(m, vacio());
      sumar(meses.get(m), f.estado);
    }

    // Meses consecutivos (sin huecos) entre el primero y el último con datos; máximo los 12 más recientes.
    const claves = [...meses.keys()].sort();
    const por_mes = [];
    if (claves.length) {
      const [a0, m0] = claves[0].split('-').map(Number);
      const [a1, m1] = claves[claves.length - 1].split('-').map(Number);
      for (let a = a0, m = m0; a < a1 || (a === a1 && m <= m1); m === 12 ? (a += 1, m = 1) : (m += 1)) {
        const k = `${a}-${String(m).padStart(2, '0')}`;
        const v = meses.get(k) || vacio();
        por_mes.push({ mes: k, ...v, tasa: tasa(v.aceptadas, v.rechazadas) });
      }
    }

    res.json({
      total: filas.length,
      ...global,
      cerradas: global.aceptadas + global.rechazadas,
      tasa_aceptacion: tasa(global.aceptadas, global.rechazadas),
      por_servicio: [...servicios].map(([servicio, v]) => ({ servicio, ...v, tasa: tasa(v.aceptadas, v.rechazadas) })),
      por_mes: por_mes.slice(-12),
    });
  } catch (e) {
    next(e);
  }
});

async function cargarDetalle(id) {
  const s = await modelos.Solicitud.findByPk(id, {
    include: [
      { model: modelos.Adjunto, as: 'adjuntos', attributes: ['id', 'origen', 'nombre_sanitizado', 'mime_type', 'tamano_bytes', 'creado_en'] },
      { model: modelos.Historial, as: 'historial', include: [{ model: modelos.Usuario, as: 'usuario', attributes: ['nombre', 'rol'] }] },
      { model: modelos.Notificacion, as: 'notificaciones' },
    ],
    order: [
      [{ model: modelos.Historial, as: 'historial' }, 'creado_en', 'ASC'],
      [{ model: modelos.Historial, as: 'historial' }, 'id', 'ASC'],
      [{ model: modelos.Adjunto, as: 'adjuntos' }, 'id', 'ASC'],
      [{ model: modelos.Notificacion, as: 'notificaciones' }, 'id', 'ASC'],
    ],
  });
  if (!s) return null;
  const j = s.toJSON();
  j.historial = j.historial.map((h) => ({
    id: h.id, estado_anterior: h.estado_anterior, estado_nuevo: h.estado_nuevo, mensaje_cliente: h.mensaje_cliente,
    creado_en: h.creado_en, responsable: h.usuario ? `${h.usuario.nombre} (${h.usuario.rol})` : 'Sistema',
  }));
  j.vigencia = s.estado === 'COTIZADA' && s.vigencia_hasta
    ? { hasta: s.vigencia_hasta, vigente: estaVigente(s.vigencia_hasta), dias_restantes: diasRestantes(s.vigencia_hasta) }
    : null;
  return j;
}

// UC-08 / RF-10: detalle con adjuntos, historial y notificaciones.
router.get('/solicitudes/:id', requiere('panel:detalle'), async (req, res, next) => {
  try {
    const id = idParam(req.params.id);
    const d = id && (await cargarDetalle(id));
    if (!d) return res.status(404).json({ error: 'Solicitud no encontrada' });
    d.siguientes = siguientes(d.estado);
    return res.json(d);
  } catch (e) {
    return next(e);
  }
});

// UC-09 / UC-13: cambio de estado con historial; solo Gerencia cotiza.
router.put('/solicitudes/:id/estado', requiere('panel:actualizar_estado'), async (req, res, next) => {
  try {
    const id = idParam(req.params.id);
    const nuevo = String(req.body?.estado ?? '').toUpperCase();
    const mensaje = String(req.body?.mensaje ?? '').trim();
    if (mensaje.length > 1000) return res.status(400).json({ error: 'El mensaje admite máximo 1000 caracteres' });
    if (!id) return res.status(404).json({ error: 'Solicitud no encontrada' });

    let resultado;
    await getSequelize().transaction(async (t) => {
      const s = await modelos.Solicitud.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!s) { resultado = { status: 404, error: 'Solicitud no encontrada' }; return; }
      const ev = evaluarTransicion(s.estado, nuevo, req.usuario.rol);
      if (!ev.ok) { resultado = ev; return; }
      const anterior = s.estado;
      const cambios = { estado: nuevo, actualizado_en: new Date() };
      if (nuevo === 'COTIZADA') cambios.vigencia_hasta = calcularVigencia(new Date());
      if (!s.usuario_asignado) cambios.usuario_asignado = req.usuario.id;
      await s.update(cambios, { transaction: t });
      await modelos.Historial.create({
        solicitud_id: s.id, usuario_id: req.usuario.id, estado_anterior: anterior, estado_nuevo: nuevo, mensaje_cliente: mensaje || null,
      }, { transaction: t });
      resultado = { ok: true, solicitud: s };
    });
    if (!resultado.ok) return res.status(resultado.status).json({ error: resultado.error });
    notificar(resultado.solicitud, 'CAMBIO_ESTADO', mensaje).catch(() => {});
    const d = await cargarDetalle(id);
    d.siguientes = siguientes(d.estado);
    return res.json(d);
  } catch (e) {
    return next(e);
  }
});

// CC-29: SEFEL adjunta un PDF (cotización, informe o plano) visible para el cliente.
router.post('/solicitudes/:id/documentos', requiere('panel:documentos'), subida({ campo: 'documento', maxArchivos: 1 }), async (req, res, next) => {
  let ruta;
  try {
    const id = idParam(req.params.id);
    const s = id && (await modelos.Solicitud.findByPk(id));
    if (!s) return res.status(404).json({ error: 'Solicitud no encontrada' });
    const f = req.file;
    if (!f) return res.status(400).json({ error: 'Adjunte un archivo PDF' });
    const v = validarArchivo({ nombre: f.originalname, buffer: f.buffer, tamano: f.size }, ['application/pdf']);
    if (!v.ok) return res.status(400).json({ error: `${v.error}. Solo se permite un PDF de hasta 10 MB.` });
    ruta = await guardar(f.buffer, `solicitudes/${s.id}`, v.mime);
    const a = await modelos.Adjunto.create({
      solicitud_id: s.id, origen: 'SEFEL', nombre_original: String(f.originalname).slice(0, 255), nombre_sanitizado: sanitizarNombre(f.originalname),
      mime_type: v.mime, tamano_bytes: f.size, ruta_almacen: ruta, subido_por: req.usuario.id,
    });
    return res.status(201).json({ id: a.id, nombre: a.nombre_sanitizado, tamano_bytes: a.tamano_bytes, origen: a.origen });
  } catch (e) {
    if (ruta) await eliminar(ruta);
    return next(e);
  }
});

// Descarga autenticada de cualquier adjunto (cliente o SEFEL).
router.get('/adjuntos/:id/descarga', requiere('panel:detalle'), async (req, res, next) => {
  try {
    const a = await modelos.Adjunto.findByPk(idParam(req.params.id) || 0);
    const abs = a && resolver(a.ruta_almacen);
    if (!abs) return res.status(404).json({ error: 'Archivo no encontrado' });
    res.type(a.mime_type);
    return res.download(abs, a.nombre_sanitizado);
  } catch (e) {
    return next(e);
  }
});

// ---------------------------------------------------------------- Obras (CMS)
function datosObra(body, parcial = false) {
  const errores = {};
  const d = {};
  const t = (v) => (v === undefined || v === null ? undefined : String(v).trim());
  const b = (v) => v === true || v === 'true' || v === '1' || v === 1 || v === 'on';
  if (!parcial || body.titulo !== undefined) {
    d.titulo = t(body.titulo) || '';
    if (d.titulo.length < 3 || d.titulo.length > 200) errores.titulo = 'Ingrese un título (3 a 200 caracteres)';
  }
  if (!parcial || body.categoria !== undefined) {
    d.categoria = t(body.categoria) || '';
    if (!CATEGORIAS_OBRA.includes(d.categoria)) errores.categoria = 'Seleccione una categoría válida';
  }
  if (!parcial || body.descripcion !== undefined) {
    d.descripcion = t(body.descripcion) || '';
    if (d.descripcion.length < 10 || d.descripcion.length > 2000) errores.descripcion = 'Ingrese una descripción (10 a 2000 caracteres)';
  }
  if (body.anio !== undefined && t(body.anio) !== '') {
    const a = Number(body.anio);
    if (!Number.isInteger(a) || a < 2000 || a > 2100) errores.anio = 'Año inválido';
    else d.anio = a;
  } else if (!parcial) d.anio = null;
  if (body.cliente !== undefined) {
    d.cliente = t(body.cliente) || null;
    if (d.cliente && d.cliente.length > 150) errores.cliente = 'Máximo 150 caracteres';
  }
  for (const k of ['cliente_reservado', 'destacada', 'activo']) if (body[k] !== undefined) d[k] = b(body[k]);
  return { errores, d };
}

router.get('/obras', requiere('obra:publicar'), async (req, res, next) => {
  try {
    const obras = await modelos.Obra.findAll({ order: [['destacada', 'DESC'], ['creado_en', 'DESC'], ['id', 'DESC']] });
    res.json(obras.map((o) => ({ ...o.toJSON(), imagen: o.imagen_url ? `/api/obras/${o.id}/imagen` : null })));
  } catch (e) {
    next(e);
  }
});

async function imagenObra(file) {
  if (!file) return { ok: true };
  const v = validarArchivo({ nombre: file.originalname, buffer: file.buffer, tamano: file.size }, ['image/jpeg', 'image/png']);
  if (!v.ok) return { ok: false, error: `${v.error}. La imagen debe ser JPG o PNG de hasta 10 MB.` };
  return { ok: true, ruta: await guardar(file.buffer, 'obras', v.mime) };
}

router.post('/obras', requiere('obra:publicar'), subida({ campo: 'imagen', maxArchivos: 1 }), async (req, res, next) => {
  try {
    const { errores, d } = datosObra(req.body || {});
    if (Object.keys(errores).length) return res.status(400).json({ error: 'Revise los datos de la obra', errores });
    const img = await imagenObra(req.file);
    if (!img.ok) return res.status(400).json({ error: img.error, errores: { imagen: img.error } });
    const o = await modelos.Obra.create({ ...d, imagen_url: img.ruta || '', creado_por: req.usuario.id });
    return res.status(201).json(o);
  } catch (e) {
    return next(e);
  }
});

router.put('/obras/:id', requiere('obra:publicar'), subida({ campo: 'imagen', maxArchivos: 1 }), async (req, res, next) => {
  try {
    const o = await modelos.Obra.findByPk(idParam(req.params.id) || 0);
    if (!o) return res.status(404).json({ error: 'Obra no encontrada' });
    const { errores, d } = datosObra(req.body || {}, true);
    if (Object.keys(errores).length) return res.status(400).json({ error: 'Revise los datos de la obra', errores });
    const img = await imagenObra(req.file);
    if (!img.ok) return res.status(400).json({ error: img.error, errores: { imagen: img.error } });
    const anterior = o.imagen_url;
    if (img.ruta) d.imagen_url = img.ruta;
    await o.update(d);
    if (img.ruta && anterior) await eliminar(anterior);
    return res.json(o);
  } catch (e) {
    return next(e);
  }
});

router.delete('/obras/:id', requiere('obra:publicar'), async (req, res, next) => {
  try {
    const o = await modelos.Obra.findByPk(idParam(req.params.id) || 0);
    if (!o) return res.status(404).json({ error: 'Obra no encontrada' });
    const img = o.imagen_url;
    await o.destroy();
    if (img) await eliminar(img);
    return res.status(204).end();
  } catch (e) {
    return next(e);
  }
});

// ---------------------------------------------------------------- Usuarios (Gerencia)
const usuarioPublico = (u) => ({ id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, activo: !!u.activo, bloqueado_hasta: u.bloqueado_hasta, creado_en: u.creado_en });

router.get('/usuarios', requiere('usuario:administrar'), async (req, res, next) => {
  try {
    res.json((await modelos.Usuario.findAll({ order: [['id', 'ASC']] })).map(usuarioPublico));
  } catch (e) {
    next(e);
  }
});

router.post('/usuarios', requiere('usuario:administrar'), async (req, res, next) => {
  try {
    const nombre = String(req.body?.nombre ?? '').trim();
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const rol = String(req.body?.rol ?? '').toUpperCase();
    const password = String(req.body?.password ?? '');
    const errores = {};
    if (nombre.length < 3 || nombre.length > 150) errores.nombre = 'Ingrese el nombre (3 a 150 caracteres)';
    if (!validarEmail(email)) errores.email = 'Correo electrónico inválido';
    if (!ROLES.includes(rol)) errores.rol = 'Rol inválido';
    const pol = validarPolitica(password);
    if (!pol.ok) errores.password = `La contraseña requiere ${pol.motivos.join(', ')}`;
    if (Object.keys(errores).length) return res.status(400).json({ error: 'Revise los datos del usuario', errores });
    if (await modelos.Usuario.findOne({ where: { email } })) return res.status(409).json({ error: 'Ya existe un usuario con ese correo', errores: { email: 'Correo ya registrado' } });
    const u = await modelos.Usuario.create({ nombre, email, rol, password_hash: await hashPassword(password), activo: true, intentos_fallidos: 0 });
    return res.status(201).json(usuarioPublico(u));
  } catch (e) {
    return next(e);
  }
});

router.patch('/usuarios/:id', requiere('usuario:administrar'), async (req, res, next) => {
  try {
    const u = await modelos.Usuario.findByPk(idParam(req.params.id) || 0);
    if (!u) return res.status(404).json({ error: 'Usuario no encontrado' });
    const cambios = {};
    if (req.body?.activo !== undefined) {
      if (u.id === req.usuario.id && !req.body.activo) return res.status(400).json({ error: 'No puede desactivar su propia cuenta' });
      cambios.activo = !!req.body.activo;
    }
    if (req.body?.desbloquear) Object.assign(cambios, { intentos_fallidos: 0, bloqueado_hasta: null });
    await u.update(cambios);
    return res.json(usuarioPublico(u));
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
