'use strict';
// Pruebas unitarias del plan (Informe 2, tabla 27): PU-01 a PU-26.
const { validarRut } = require('../../src/lib/rut');
const { generarCodigo, validarFormatoCodigo } = require('../../src/lib/codigo');
const { calcularVigencia, estaVigente, diasRestantes } = require('../../src/lib/vigencia');
const { detectarTipo, validarArchivo, validarCantidad, sanitizarNombre, MAX_BYTES } = require('../../src/lib/adjuntos');
const { validarSolicitud } = require('../../src/lib/validaciones');
const { evaluarTransicion } = require('../../src/lib/estados');

const PDF = Buffer.from('%PDF-1.4\n%contenido');
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const DWG = Buffer.from('AC1027\x00\x00\x00\x00', 'latin1');
const EXE = Buffer.from('MZ\x90\x00\x03\x00\x00\x00', 'latin1');

const solicitudValida = () => ({
  tipo_cliente: 'PERSONA', cliente_nombre: 'Cliente Demo', cliente_rut: '12.345.678-5', cliente_email: 'cliente.demo@example.com',
  cliente_tel: '+56 9 1234 5678', tipo_servicio: 'Estructuras metálicas', urgencia: 'NORMAL',
  descripcion: 'Fabricación de estructura para bodega en Coelemu', ubicacion: 'Coelemu', consentimiento: true,
});

describe('rut.js · RF-05', () => {
  test('PU-01 RUT válido', () => expect(validarRut('12.345.678-5')).toBe(true));
  test('PU-02 dígito verificador incorrecto', () => expect(validarRut('12.345.678-9')).toBe(false));
  test('PU-03 dígito verificador K en ambos formatos', () => {
    expect(validarRut('6.000.000-K')).toBe(true);
    expect(validarRut('6000000-k')).toBe(true);
  });
  test('PU-04 formato inválido o vacío', () => {
    for (const r of ['abc', '', null, undefined, '1-9', '123456789012']) expect(validarRut(r)).toBe(false);
  });
});

describe('codigo.js · RF-07 / CC-19', () => {
  test('PU-05 genera un código SEF- con 6 caracteres aleatorios', () => {
    const c = generarCodigo();
    expect(c).toMatch(/^SEF-[A-Z2-9]{6}$/);
    expect(validarFormatoCodigo(c)).toBe(true);
  });
  test('PU-06 unicidad en 1000 códigos', () => {
    const s = new Set(Array.from({ length: 1000 }, generarCodigo));
    expect(s.size).toBe(1000);
  });
  test('PU-07 formato del código', () => {
    expect(validarFormatoCodigo('SEF-A2B3C4')).toBe(true);
    for (const c of ['SEF0042', 'ABC-0001', 'SEF-1', 'DROP TABLE', 'SEF-0042AB', 'sef-a2b3c4', "SEF-A2B3C4' OR 1=1"]) {
      expect(validarFormatoCodigo(c)).toBe(false);
    }
  });
});

describe('vigencia.js · RF-14', () => {
  test('PU-08 vigencia de 30 días', () => {
    expect(calcularVigencia(new Date('2026-10-01T12:00:00Z'), 30).toISOString()).toBe('2026-10-31T12:00:00.000Z');
  });
  test('PU-09 vigente, vencida y no vigente', () => {
    const v = new Date('2026-10-31T12:00:00Z');
    expect(estaVigente(v, new Date('2026-10-30T12:00:00Z'))).toBe(true);
    expect(estaVigente(v, new Date('2026-11-01T12:00:00Z'))).toBe(false);
    expect(estaVigente(null)).toBe(false);
  });
  test('PU-10 días restantes nunca negativos', () => {
    const v = new Date('2026-10-31T12:00:00Z');
    expect(diasRestantes(v, new Date('2026-10-21T12:00:00Z'))).toBe(10);
    expect(diasRestantes(v, new Date('2027-01-01T12:00:00Z'))).toBe(0);
  });
});

describe('adjuntos.js · RF-06 / RNF-07', () => {
  test('PU-11 tipos válidos por firma', () => {
    expect(validarArchivo({ nombre: 'plano.pdf', buffer: PDF })).toEqual({ ok: true, mime: 'application/pdf' });
    expect(validarArchivo({ nombre: 'foto.jpg', buffer: JPG })).toEqual({ ok: true, mime: 'image/jpeg' });
    expect(validarArchivo({ nombre: 'foto.png', buffer: PNG })).toEqual({ ok: true, mime: 'image/png' });
  });
  test('PU-12 ejecutable renombrado como .jpg es rechazado', () => {
    const r = validarArchivo({ nombre: 'foto.jpg', buffer: EXE });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/tipo de archivo no permitido/);
  });
  test('PU-13 extensión distinta del contenido', () => {
    expect(validarArchivo({ nombre: 'informe.pdf', buffer: PNG }).ok).toBe(false);
  });
  test('PU-14 tamaño máximo 10 MB', () => {
    const r = validarArchivo({ nombre: 'grande.pdf', buffer: PDF, tamano: MAX_BYTES + 1 });
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/10 MB/);
    expect(validarArchivo({ nombre: 'limite.pdf', buffer: PDF, tamano: MAX_BYTES }).ok).toBe(true);
  });
  test('PU-15 plano DWG', () => {
    expect(detectarTipo(DWG)).toBe('image/vnd.dwg');
    expect(validarArchivo({ nombre: 'plano.dwg', buffer: DWG }).ok).toBe(true);
  });
  test('PU-16 máximo de archivos', () => {
    expect(validarCantidad(6)).toBe(false);
    expect(validarCantidad(5)).toBe(true);
  });
  test('PU-17 saneamiento de nombres', () => {
    expect(sanitizarNombre('../../etc/passwd')).toBe('passwd');
    expect(sanitizarNombre('..\\..\\boot.ini')).toBe('boot.ini');
    expect(sanitizarNombre('Plano Estructura (1).pdf')).toBe('Plano_Estructura__1_.pdf');
  });
});

describe('validaciones.js · RF-05 / RNF-06', () => {
  test('PU-18 solicitud completa', () => expect(validarSolicitud(solicitudValida()).ok).toBe(true));

  test('PU-18b fecha estimada: no se acepta una fecha anterior a hoy (hora de Chile)', () => {
    // 3-dic-2026 a las 23:30 en Chile (UTC-3) = 4-dic 02:30 UTC: "hoy" sigue siendo el 3.
    const ahora = new Date('2026-12-04T02:30:00Z');
    const con = (fecha_estimada) => validarSolicitud({ ...solicitudValida(), fecha_estimada }, ahora);
    expect(con('2026-12-02').errores.fecha_estimada).toBe('La fecha estimada no puede ser anterior a hoy');
    expect(con('2025-12-31').ok).toBe(false);
    expect(con('2026-12-03').ok).toBe(true);
    expect(con('2027-01-15').ok).toBe(true);
    expect(con('2027-02-30').errores.fecha_estimada).toBe('Fecha inválida');
    expect(con('').ok).toBe(true);
  });
  test('PU-19 descripción de 29 caracteres (límite 30)', () => {
    const r = validarSolicitud({ ...solicitudValida(), descripcion: 'x'.repeat(29) });
    expect(r.errores.descripcion).toMatch(/mínimo 30/);
    expect(validarSolicitud({ ...solicitudValida(), descripcion: 'x'.repeat(30) }).ok).toBe(true);
  });
  test('PU-20 consentimiento obligatorio', () => {
    expect(validarSolicitud({ ...solicitudValida(), consentimiento: false }).errores.consentimiento).toBeDefined();
  });
  test('PU-21 correo inválido', () => {
    expect(validarSolicitud({ ...solicitudValida(), cliente_email: 'sin-arroba' }).errores.cliente_email).toBe('Correo electrónico inválido');
  });
  test('PU-22 servicio fuera de catálogo', () => {
    expect(validarSolicitud({ ...solicitudValida(), tipo_servicio: 'Consultoria' }).ok).toBe(false);
  });
  test('PU-22b modalidad empresa exige razón social y RUT de empresa (CC-10)', () => {
    const r = validarSolicitud({ ...solicitudValida(), tipo_cliente: 'EMPRESA' });
    expect(r.errores.razon_social).toBeDefined();
    expect(r.errores.rut_empresa).toBeDefined();
    const ok = validarSolicitud({ ...solicitudValida(), tipo_cliente: 'EMPRESA', razon_social: 'Empresa Demo SpA', rut_empresa: '76.123.456-0', orden_compra: 'OC-1' });
    expect(ok.ok).toBe(true);
    expect(ok.datos.orden_compra).toBe('OC-1');
  });
});

describe('estados.js · RF-11 / RF-15', () => {
  test('PU-23 transición válida', () => expect(evaluarTransicion('RECIBIDA', 'EN_EVALUACION', 'ADMINISTRADOR').ok).toBe(true));
  test('PU-24 Administrador no cotiza', () => expect(evaluarTransicion('EN_EVALUACION', 'COTIZADA', 'ADMINISTRADOR')).toMatchObject({ ok: false, status: 403 }));
  test('PU-25 Gerencia cotiza', () => expect(evaluarTransicion('EN_EVALUACION', 'COTIZADA', 'GERENCIA').ok).toBe(true));
  test('PU-26 estados terminales y saltos', () => {
    expect(evaluarTransicion('ACEPTADA', 'EN_EVALUACION', 'GERENCIA')).toMatchObject({ ok: false, status: 409 });
    expect(evaluarTransicion('RECIBIDA', 'COTIZADA', 'GERENCIA')).toMatchObject({ ok: false, status: 409 });
  });
});
