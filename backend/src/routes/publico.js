'use strict';
const express = require('express');
const { modelos, getSequelize } = require('../db');
const { limitador } = require('../middleware/seguridad');
const { subida, guardar, eliminar, resolver } = require('../almacen');
const { validarSolicitud } = require('../lib/validaciones');
const { validarArchivo, sanitizarNombre, MAX_ARCHIVOS } = require('../lib/adjuntos');
const { generarCodigo, validarFormatoCodigo, normalizarCodigo } = require('../lib/codigo');
const { diasRestantes, estaVigente, diasVigencia } = require('../lib/vigencia');
const { formatearRut } = require('../lib/rut');
const { SERVICIOS, CATEGORIAS_OBRA, URGENCIAS, ESTADOS } = require('../lib/catalogos');
const { notificar } = require('../notificador');

const router = express.Router();
const limiteFormulario = limitador(30);
const limiteConsulta = limitador(10, 'Demasiadas consultas. Intente nuevamente en un minuto.');

router.get('/catalogos', (req, res) => {
  res.json({ servicios: SERVICIOS, categorias_obra: CATEGORIAS_OBRA, urgencias: URGENCIAS, estados: ESTADOS, vigencia_dias: diasVigencia() });
});

// UC-03 / UC-04 / UC-05: registrar solicitud con adjuntos.
router.post('/solicitudes', limiteFormulario, subida({ campo: 'adjuntos', maxArchivos: MAX_ARCHIVOS }), async (req, res, next) => {
  const v = validarSolicitud(req.body);
  const archivos = req.files || [];
  const erroresArchivos = [];
  const validados = archivos.map((f) => {
    const r = validarArchivo({ nombre: f.originalname, buffer: f.buffer, tamano: f.size });
    if (!r.ok) erroresArchivos.push(r.error);
    return { ...f, mime: r.mime };
  });
  if (!v.ok || erroresArchivos.length) {
    const errores = { ...(v.errores || {}) };
    if (erroresArchivos.length) errores.adjuntos = erroresArchivos.join('; ');
    return res.status(400).json({ error: 'Revise los datos del formulario', errores });
  }

  const d = v.datos;
  d.cliente_rut = formatearRut(d.cliente_rut);
  if (d.rut_empresa) d.rut_empresa = formatearRut(d.rut_empresa);
  const guardados = [];
  try {
    const solicitud = await getSequelize().transaction(async (t) => {
      let creada;
      for (let intento = 0; intento < 5 && !creada; intento++) {
        try {
          creada = await modelos.Solicitud.create({ ...d, codigo: generarCodigo(), estado: 'RECIBIDA' }, { transaction: t });
        } catch (e) {
          if (e.name !== 'SequelizeUniqueConstraintError') throw e; // código repetido: se genera otro
        }
      }
      if (!creada) throw new Error('No fue posible generar un código único');
      for (const f of validados) {
        const ruta = await guardar(f.buffer, `solicitudes/${creada.id}`, f.mime);
        guardados.push(ruta);
        await modelos.Adjunto.create({
          solicitud_id: creada.id, origen: 'CLIENTE', nombre_original: String(f.originalname).slice(0, 255),
          nombre_sanitizado: sanitizarNombre(f.originalname), mime_type: f.mime, tamano_bytes: f.size, ruta_almacen: ruta,
        }, { transaction: t });
      }
      await modelos.Historial.create({ solicitud_id: creada.id, estado_anterior: null, estado_nuevo: 'RECIBIDA', mensaje_cliente: 'Solicitud registrada' }, { transaction: t });
      return creada;
    });
    notificar(solicitud, 'REGISTRO', 'Solicitud registrada').catch(() => {});
    return res.status(201).json({ codigo: solicitud.codigo, estado: solicitud.estado, adjuntos: guardados.length });
  } catch (e) {
    await Promise.all(guardados.map(eliminar));
    return next(e);
  }
});

async function buscarPorCodigo(req, res) {
  const codigo = normalizarCodigo(req.params.codigo);
  if (!validarFormatoCodigo(codigo)) {
    res.status(400).json({ error: 'Formato de código inválido. Ejemplo: SEF-A2B3C4' });
    return null;
  }
  const s = await modelos.Solicitud.findOne({ where: { codigo } });
  if (!s) {
    res.status(404).json({ error: 'Código no encontrado. Verifique el código e intente nuevamente.' });
    return null;
  }
  return s;
}

// UC-06: consulta pública. Nunca devuelve RUT, nombre, correo ni teléfono.
router.get('/estado/:codigo', limiteConsulta, async (req, res, next) => {
  try {
    const s = await buscarPorCodigo(req, res);
    if (!s) return undefined;
    const [historial, documentos] = await Promise.all([
      modelos.Historial.findAll({ where: { solicitud_id: s.id }, order: [['creado_en', 'ASC'], ['id', 'ASC']] }),
      modelos.Adjunto.findAll({ where: { solicitud_id: s.id, origen: 'SEFEL' }, order: [['id', 'ASC']] }),
    ]);
    const conMensaje = historial.filter((h) => h.mensaje_cliente);
    const cotizada = s.estado === 'COTIZADA';
    return res.json({
      codigo: s.codigo,
      estado: s.estado,
      estado_texto: ESTADOS[s.estado],
      tipo_servicio: s.tipo_servicio,
      creado_en: s.creado_en,
      actualizado_en: historial.length ? historial[historial.length - 1].creado_en : s.creado_en,
      mensaje: conMensaje.length ? conMensaje[conMensaje.length - 1].mensaje_cliente : null,
      historial: historial.map((h) => ({ estado: h.estado_nuevo, estado_texto: ESTADOS[h.estado_nuevo], fecha: h.creado_en, mensaje: h.mensaje_cliente })),
      vigencia: cotizada && s.vigencia_hasta
        ? { hasta: s.vigencia_hasta, vigente: estaVigente(s.vigencia_hasta), dias_restantes: diasRestantes(s.vigencia_hasta), dias_totales: diasVigencia() }
        : null,
      documentos: documentos.map((a) => ({ id: a.id, nombre: a.nombre_sanitizado, tamano_bytes: a.tamano_bytes, fecha: a.creado_en })),
    });
  } catch (e) {
    return next(e);
  }
});

// CC-29: el cliente descarga los documentos que SEFEL adjuntó a SU solicitud.
router.get('/estado/:codigo/documentos/:id', limiteConsulta, async (req, res, next) => {
  try {
    const s = await buscarPorCodigo(req, res);
    if (!s) return undefined;
    const a = await modelos.Adjunto.findOne({ where: { id: Number(req.params.id) || 0, solicitud_id: s.id, origen: 'SEFEL' } });
    const abs = a && resolver(a.ruta_almacen);
    if (!abs) return res.status(404).json({ error: 'Documento no encontrado' });
    res.type(a.mime_type);
    return res.download(abs, a.nombre_sanitizado);
  } catch (e) {
    return next(e);
  }
});

function obraPublica(o) {
  return {
    id: o.id, titulo: o.titulo, categoria: o.categoria, descripcion: o.descripcion, anio: o.anio,
    cliente: o.cliente_reservado ? null : (o.cliente || null),
    cliente_reservado: !!o.cliente_reservado,
    destacada: !!o.destacada,
    imagen: o.imagen_url ? `/api/obras/${o.id}/imagen` : null,
  };
}

// UC-02: portafolio público (solo obras activas; destacadas primero).
router.get('/obras', async (req, res, next) => {
  try {
    const where = { activo: true };
    if (req.query.categoria && CATEGORIAS_OBRA.includes(String(req.query.categoria))) where.categoria = String(req.query.categoria);
    const obras = await modelos.Obra.findAll({ where, order: [['destacada', 'DESC'], ['creado_en', 'DESC'], ['id', 'DESC']] });
    res.json(obras.map(obraPublica));
  } catch (e) {
    next(e);
  }
});

router.get('/obras/:id/imagen', async (req, res, next) => {
  try {
    const o = await modelos.Obra.findOne({ where: { id: Number(req.params.id) || 0, activo: true } });
    const abs = o && o.imagen_url && resolver(o.imagen_url);
    if (!abs) return res.status(404).json({ error: 'Imagen no encontrada' });
    res.set('Cache-Control', 'public, max-age=300');
    return res.sendFile(abs);
  } catch (e) {
    return next(e);
  }
});

module.exports = { router, obraPublica };
