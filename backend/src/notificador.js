'use strict';
// RF-07 / RF-16 / CC-33: notificaciones asíncronas. La API envía un webhook a
// n8n, que manda el correo (buzón de pruebas Mailpit) y simula el WhatsApp.
// Si n8n no responde, la API envía el correo directamente por SMTP para no
// perder el aviso. Una falla nunca impide registrar la solicitud.
const nodemailer = require('nodemailer');
const { modelos } = require('./db');
const { ESTADOS } = require('./lib/catalogos');

const desactivado = () => process.env.NOTIFICACIONES_DESACTIVADAS === '1';

async function registrar(fila) {
  try {
    await modelos.Notificacion.create(fila);
  } catch (e) {
    console.error('[notificaciones] no se pudo registrar:', e.message);
  }
}

function urlConsulta(codigo) {
  const base = (process.env.SITIO_URL || 'http://localhost:8080').replace(/\/$/, '');
  return `${base}/estado?codigo=${encodeURIComponent(codigo)}`;
}

function construirPayload(solicitud, evento, mensaje) {
  return {
    evento, // REGISTRO | CAMBIO_ESTADO
    codigo: solicitud.codigo,
    estado: solicitud.estado,
    estado_texto: ESTADOS[solicitud.estado] || solicitud.estado,
    mensaje: mensaje || '',
    tipo_servicio: solicitud.tipo_servicio,
    urgencia: solicitud.urgencia,
    // Datos de contacto necesarios para avisar al cliente (viajan solo por la red interna).
    cliente_nombre: solicitud.cliente_nombre,
    cliente_email: solicitud.cliente_email,
    cliente_tel: solicitud.cliente_tel,
    url_consulta: urlConsulta(solicitud.codigo),
    alerta_email: process.env.ALERTA_EMAIL || 'alertas@sefel.test',
  };
}

async function enviarWebhook(payload) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url) throw new Error('N8N_WEBHOOK_URL no configurado');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    if (!r.ok) throw new Error(`n8n respondió ${r.status}`);
  } finally {
    clearTimeout(t);
  }
}

function textoCorreo(p) {
  const lineas = [
    `Hola ${p.cliente_nombre},`,
    '',
    p.evento === 'REGISTRO'
      ? `Recibimos su solicitud de evaluación (${p.tipo_servicio}).`
      : 'El estado de su solicitud cambió.',
    '',
    `Código de seguimiento: ${p.codigo}`,
    `Estado actual: ${p.estado_texto}`,
  ];
  if (p.mensaje) lineas.push(`Mensaje de SEFEL: ${p.mensaje}`);
  lineas.push('', `Consulte el avance en: ${p.url_consulta}`, '', 'SEFEL Ingeniería & Construcción');
  return lineas.join('\n');
}

async function enviarCorreoDirecto(p) {
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: Number(process.env.SMTP_PORT || 1025),
    secure: false,
    ignoreTLS: true,
  });
  const remitente = process.env.SMTP_FROM || 'SEFEL <notificaciones@sefel.test>';
  await transporte.sendMail({
    from: remitente,
    to: p.cliente_email,
    subject: `SEFEL · Solicitud ${p.codigo}: ${p.estado_texto}`,
    text: textoCorreo(p),
  });
  if (p.evento === 'REGISTRO') {
    await transporte.sendMail({
      from: remitente,
      to: p.alerta_email,
      subject: `[Alerta interna] Nueva solicitud ${p.codigo} (${p.urgencia})`,
      text: `Nueva solicitud ${p.codigo}\nServicio: ${p.tipo_servicio}\nUrgencia: ${p.urgencia}\nRevise el panel interno.`,
    });
  }
}

async function notificar(solicitud, evento, mensaje) {
  if (desactivado()) return;
  const p = construirPayload(solicitud, evento, mensaje);
  const base = { solicitud_id: solicitud.id, evento };
  try {
    await enviarWebhook(p);
    await registrar({ ...base, canal: 'N8N', destino: p.cliente_email, resultado: 'ENVIADO', detalle: 'Webhook recibido por n8n (correo al cliente y alerta interna)' });
  } catch (e) {
    await registrar({ ...base, canal: 'N8N', destino: null, resultado: 'FALLIDO', detalle: String(e.message).slice(0, 480) });
    try {
      await enviarCorreoDirecto(p);
      await registrar({ ...base, canal: 'EMAIL', destino: p.cliente_email, resultado: 'ENVIADO', detalle: 'Correo enviado directamente por SMTP (respaldo)' });
    } catch (e2) {
      await registrar({ ...base, canal: 'EMAIL', destino: p.cliente_email, resultado: 'FALLIDO', detalle: String(e2.message).slice(0, 480) });
    }
  }
  // WhatsApp Business API requiere cuenta de Meta: el aviso se simula y se registra (CC-33).
  if (p.cliente_tel) {
    const texto = `SEFEL: su solicitud ${p.codigo} está ${p.estado_texto}.${p.mensaje ? ' ' + p.mensaje : ''}`;
    await registrar({ ...base, canal: 'WHATSAPP', destino: p.cliente_tel, resultado: 'SIMULADO', detalle: texto.slice(0, 480) });
  }
}

module.exports = { notificar, construirPayload, textoCorreo };
