'use strict';
// Pruebas unitarias del plan (Informe 2, tabla 27): PU-27 a PU-34.
const jwt = require('jsonwebtoken');
const auth = require('../../src/lib/auth');
const { tienePermiso } = require('../../src/lib/permisos');

const SECRETO = 'secreto-de-pruebas-con-mas-de-32-caracteres';

describe('auth.js · RNF-04', () => {
  test('PU-27 hash bcrypt costo 12, distinto en cada llamada', async () => {
    const [a, b] = await Promise.all([auth.hashPassword('Admin#2026seg'), auth.hashPassword('Admin#2026seg')]);
    expect(a).toMatch(/^\$2[ab]\$12\$/);
    expect(a).not.toBe(b);
  });
  test('PU-28 verificación de contraseña', async () => {
    const h = await auth.hashPassword('Admin#2026seg');
    expect(await auth.verificarPassword('Admin#2026seg', h)).toBe(true);
    expect(await auth.verificarPassword('otra', h)).toBe(false);
  });
  test('PU-29 política de contraseñas', () => {
    expect(auth.validarPolitica('Admin#2026seg').ok).toBe(true);
    const corta = auth.validarPolitica('corta1A!');
    expect(corta.ok).toBe(false);
    expect(corta.motivos).toContain('al menos 10 caracteres');
    expect(auth.validarPolitica('sinmayusculas#123').motivos).toContain('una mayúscula');
  });
  test('PU-30 contenido y vigencia del JWT (8 h)', () => {
    const t = auth.firmarToken({ id: 7, rol: 'GERENCIA', nombre: 'G' }, SECRETO);
    const c = auth.verificarToken(t, SECRETO);
    expect(c.sub).toBe(7);
    expect(c.rol).toBe('GERENCIA');
    expect(c.exp - c.iat).toBe(8 * 3600);
  });
  test('PU-31 token expirado, manipulado o sin firma', () => {
    const vencido = jwt.sign({ sub: 1, rol: 'GERENCIA' }, SECRETO, { algorithm: 'HS256', expiresIn: -10 });
    expect(() => auth.verificarToken(vencido, SECRETO)).toThrow();
    const otro = jwt.sign({ sub: 1, rol: 'GERENCIA' }, 'otro-secreto-distinto-de-mas-de-32-caracteres');
    expect(() => auth.verificarToken(otro, SECRETO)).toThrow();
    const sinFirma = jwt.sign({ sub: 1, rol: 'GERENCIA' }, null, { algorithm: 'none' });
    expect(() => auth.verificarToken(sinFirma, SECRETO)).toThrow();
  });
  test('PU-32 bloqueo al quinto intento y desbloqueo a los 15 min (reloj simulado)', () => {
    const t0 = Date.UTC(2026, 9, 1, 12, 0, 0);
    let e = { intentos: 0, bloqueadoHasta: null };
    for (let i = 0; i < 4; i++) e = auth.registrarFallo(e, t0);
    expect(e.intentos).toBe(4);
    expect(auth.estaBloqueado(e.bloqueadoHasta, t0)).toBe(false);
    e = auth.registrarFallo(e, t0);
    expect(auth.estaBloqueado(e.bloqueadoHasta, t0)).toBe(true);
    expect(auth.estaBloqueado(e.bloqueadoHasta, t0 + 15 * 60 * 1000 - 1)).toBe(true);
    expect(auth.estaBloqueado(e.bloqueadoHasta, t0 + 15 * 60 * 1000 + 1)).toBe(false);
    // Tras expirar el bloqueo, el conteo vuelve a empezar.
    expect(auth.registrarFallo(e, t0 + 15 * 60 * 1000 + 1).intentos).toBe(1);
  });
  test('PU-32b la API no acepta un secreto corto', () => {
    const prev = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'corto';
    expect(() => auth.obtenerSecreto()).toThrow(/32 caracteres/);
    process.env.JWT_SECRET = prev;
  });
});

describe('permisos.js · RBAC', () => {
  test('PU-33 denegar por defecto', () => {
    expect(tienePermiso('GERENCIA', 'permiso:inexistente')).toBe(false);
    expect(tienePermiso('INVITADO', 'panel:listar')).toBe(false);
  });
  test('PU-34 solo Gerencia cotiza; el anónimo no accede al panel', () => {
    expect(tienePermiso('GERENCIA', 'panel:cotizar')).toBe(true);
    expect(tienePermiso('ADMINISTRADOR', 'panel:cotizar')).toBe(false);
    expect(tienePermiso('PUBLICO', 'panel:listar')).toBe(false);
    expect(tienePermiso('PUBLICO', 'solicitud:crear')).toBe(true);
  });
});
