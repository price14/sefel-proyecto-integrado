'use strict';
// Datos de demostración (ficticios). Se cargan solo si las tablas están vacías.
const { modelos } = require('./db');
const { hashPassword, validarPolitica } = require('./lib/auth');
const { calcularDV, formatearRut } = require('./lib/rut');
const { guardar } = require('./almacen');

const rut = (cuerpo) => formatearRut(`${cuerpo}${calcularDV(String(cuerpo))}`);
const hace = (dias, horas = 0) => new Date(Date.now() - dias * 86400000 - horas * 3600000);
const en = (dias) => new Date(Date.now() + dias * 86400000);

// PDF mínimo válido para el documento de cotización de demostración.
function pdfDemo(texto) {
  const contenido = `BT /F1 14 Tf 60 760 Td (${texto}) Tj ET`;
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((o, i) => { offsets.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

async function sembrarUsuarios() {
  if ((await modelos.Usuario.count()) > 0) return;
  const cuentas = [
    { nombre: 'Administrador SEFEL', email: process.env.ADMIN_EMAIL || 'admin@sefel.test', password: process.env.ADMIN_PASSWORD || 'Admin#2026seg', rol: 'ADMINISTRADOR' },
    { nombre: 'Gerencia SEFEL', email: process.env.GERENCIA_EMAIL || 'gerencia@sefel.test', password: process.env.GERENCIA_PASSWORD || 'Gerencia#2026seg', rol: 'GERENCIA' },
  ];
  for (const c of cuentas) {
    if (!validarPolitica(c.password).ok) throw new Error(`La contraseña inicial de ${c.email} no cumple la política`);
    await modelos.Usuario.create({ nombre: c.nombre, email: c.email.toLowerCase(), rol: c.rol, password_hash: await hashPassword(c.password), activo: true, intentos_fallidos: 0 });
  }
  console.log('[seed] usuarios iniciales creados');
}

async function sembrarDemo() {
  if (process.env.SEED_DEMO === '0') return;
  if ((await modelos.Solicitud.count()) > 0) return;
  const admin = await modelos.Usuario.findOne({ where: { rol: 'ADMINISTRADOR' } });
  const ger = await modelos.Usuario.findOne({ where: { rol: 'GERENCIA' } });
  const demo = [
    { codigo: 'SEF-EVAL22', estado: 'EN_EVALUACION', tipo_servicio: 'Estructuras metálicas', urgencia: 'URGENTE', tipo_cliente: 'EMPRESA',
      cliente_nombre: 'Carla Demo Rivas', cliente_rut: rut(15111222), razon_social: 'Minera Ejemplo Ltda.', rut_empresa: rut(76123456), orden_compra: 'OC-4512',
      cliente_email: 'compras@example.com', cliente_tel: '+56 9 8765 4321', ubicacion: 'Coelemu', creado: hace(6),
      descripcion: 'Fabricación y montaje de pasarela metálica de 12 metros para acceso peatonal a planta de proceso.',
      datos_extra: { metraje_m2: 36, normativa: ['NCh 427', 'NCh 2369'] },
      hist: [['RECIBIDA', null, 6, 'Solicitud registrada'], ['EN_EVALUACION', admin, 5, 'Coordinaremos una visita a terreno esta semana.']] },
    { codigo: 'SEF-CTZA25', estado: 'COTIZADA', tipo_servicio: 'Construcción y obras civiles', urgencia: 'NORMAL', tipo_cliente: 'EMPRESA',
      cliente_nombre: 'Pedro Demo Soto', cliente_rut: rut(13444555), razon_social: 'Constructora Ejemplo SpA', rut_empresa: rut(77234567), orden_compra: null,
      cliente_email: 'contacto@example.com', cliente_tel: '+56 9 1111 2222', ubicacion: 'Chillán', creado: hace(25), vigencia: en(10),
      descripcion: 'Ampliación de galpón de 200 m2 con radier y cubierta metálica en terreno industrial.',
      datos_extra: { metraje_m2: 200, notas: 'Terreno con pendiente leve' }, documento: true,
      hist: [['RECIBIDA', null, 25, 'Solicitud registrada'], ['EN_EVALUACION', admin, 23, 'Revisamos los planos enviados.'], ['COTIZADA', ger, 20, 'Cotización enviada. Puede descargarla en esta página.']] },
    { codigo: 'SEF-RCBD34', estado: 'RECIBIDA', tipo_servicio: 'Mantenimiento mecánico', urgencia: 'MUY_URGENTE', tipo_cliente: 'EMPRESA',
      cliente_nombre: 'Luis Demo Pérez', cliente_rut: rut(16777888), razon_social: 'Pesquera Ejemplo S.A.', rut_empresa: rut(96555100), orden_compra: 'CC-PLANTA-02',
      cliente_email: 'mantencion@example.com', cliente_tel: '+56 9 5555 0000', ubicacion: 'Coronel', creado: hace(1),
      descripcion: 'Falla en transportador de planta de proceso, requiere reparación correctiva urgente en terreno.',
      hist: [['RECIBIDA', null, 1, 'Solicitud registrada']] },
    { codigo: 'SEF-NF4X7K', estado: 'REQUIERE_INFO', tipo_servicio: 'Fabricación especial', urgencia: 'NORMAL', tipo_cliente: 'PERSONA',
      cliente_nombre: 'Juan Demo Fuentes', cliente_rut: rut(12345678), cliente_email: 'juan.demo@example.com', cliente_tel: '+56 9 3333 4444', ubicacion: 'Quillón', creado: hace(9),
      descripcion: 'Carro de arrastre para transporte de materiales, capacidad 1,5 toneladas, ejes reforzados.',
      hist: [['RECIBIDA', null, 9, 'Solicitud registrada'], ['REQUIERE_INFO', admin, 7, 'Necesitamos las medidas de la caja y el tipo de enganche.']] },
    { codigo: 'SEF-ACPT56', estado: 'ACEPTADA', tipo_servicio: 'Mantenimiento eléctrico', urgencia: 'NORMAL', tipo_cliente: 'EMPRESA',
      cliente_nombre: 'Ana Demo Muñoz', cliente_rut: rut(14222333), razon_social: 'Colegio Ejemplo', rut_empresa: rut(65432100), orden_compra: null,
      cliente_email: 'administracion@example.com', cliente_tel: '+56 9 7777 8888', ubicacion: 'Coelemu', creado: hace(40), vigencia: hace(5),
      descripcion: 'Revisión y mantenimiento del tablero eléctrico general y circuitos de iluminación del gimnasio.',
      hist: [['RECIBIDA', null, 40, 'Solicitud registrada'], ['EN_EVALUACION', admin, 38, null], ['COTIZADA', ger, 35, 'Cotización enviada.'], ['ACEPTADA', ger, 30, 'Gracias por confiar en SEFEL.']] },
    { codigo: 'SEF-RCHZ78', estado: 'RECHAZADA', tipo_servicio: 'Apoyo industrial', urgencia: 'NORMAL', tipo_cliente: 'PERSONA',
      cliente_nombre: 'Marta Demo Lagos', cliente_rut: rut(17888999), cliente_email: 'marta.demo@example.com', cliente_tel: '+56 9 9999 1212', ubicacion: 'Punta Arenas', creado: hace(15),
      descripcion: 'Solicitud de apoyo en terreno fuera de la zona de cobertura, requiere traslado a otra región.',
      hist: [['RECIBIDA', null, 15, 'Solicitud registrada'], ['RECHAZADA', admin, 13, 'Por cobertura geográfica no podemos atender esta solicitud.']] },
  ];
  for (const s of demo) {
    const { hist, creado, vigencia, documento, ...campos } = s;
    const sol = await modelos.Solicitud.create({ ...campos, consentimiento: 1, vigencia_hasta: vigencia || null, creado_en: creado, actualizado_en: creado, usuario_asignado: hist.length > 1 ? admin.id : null });
    let anterior = null;
    for (const [estado, usuario, dias, mensaje] of hist) {
      await modelos.Historial.create({ solicitud_id: sol.id, usuario_id: usuario ? usuario.id : null, estado_anterior: anterior, estado_nuevo: estado, mensaje_cliente: mensaje, creado_en: hace(dias) });
      anterior = estado;
    }
    if (documento) {
      const buf = pdfDemo(`Cotizacion ${sol.codigo} - documento de demostracion`);
      const ruta = await guardar(buf, `solicitudes/${sol.id}`, 'application/pdf');
      await modelos.Adjunto.create({ solicitud_id: sol.id, origen: 'SEFEL', nombre_original: `Cotizacion_${sol.codigo}.pdf`, nombre_sanitizado: `Cotizacion_${sol.codigo}.pdf`, mime_type: 'application/pdf', tamano_bytes: buf.length, ruta_almacen: ruta, subido_por: ger.id });
    }
  }
  const obras = [
    ['Pasarela metálica industrial', 'Estructuras metálicas', 'Pasarela peatonal de 18 m con barandas y piso de rejilla galvanizada.', 2024, 'Minera Ejemplo Ltda.', false, true],
    ['Galpón de almacenamiento', 'Obras civiles', 'Galpón de 400 m2 con radier armado y cubierta liviana.', 2023, 'Cliente con contrato de confidencialidad', true, false],
    ['Mantención de línea de transporte', 'Mantenimiento', 'Mantención correctiva de transportadores en planta de proceso.', 2025, 'Pesquera Ejemplo S.A.', false, false],
    ['Carro de arrastre reforzado', 'Fabricación especial', 'Carro para 2 toneladas de carga con ejes reforzados.', 2025, null, false, false],
  ];
  for (const [titulo, categoria, descripcion, anio, cliente, reservado, destacada] of obras) {
    await modelos.Obra.create({ titulo, categoria, descripcion, anio, cliente, cliente_reservado: reservado, destacada, activo: true, creado_por: ger.id });
  }
  console.log('[seed] datos de demostración cargados');
}

async function sembrar() {
  await sembrarUsuarios();
  await sembrarDemo();
}

module.exports = { sembrar, pdfDemo };
