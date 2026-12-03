'use strict';
// RNF-04: contraseñas bcrypt costo 12, JWT HS256 de 8 h y bloqueo 5/15 min.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const COSTO_BCRYPT = 12;
const MAX_INTENTOS = 5;
const BLOQUEO_MS = 15 * 60 * 1000;
const DURACION_TOKEN = '8h';

function hashPassword(plano) {
  return bcrypt.hash(String(plano), COSTO_BCRYPT);
}

function verificarPassword(plano, hash) {
  return bcrypt.compare(String(plano ?? ''), String(hash ?? ''));
}

/** Política: ≥ 10 caracteres con mayúscula, minúscula, número y símbolo. */
function validarPolitica(password) {
  const p = String(password ?? '');
  const motivos = [];
  if (p.length < 10) motivos.push('al menos 10 caracteres');
  if (!/[A-Z]/.test(p)) motivos.push('una mayúscula');
  if (!/[a-z]/.test(p)) motivos.push('una minúscula');
  if (!/\d/.test(p)) motivos.push('un número');
  if (!/[^A-Za-z0-9]/.test(p)) motivos.push('un símbolo');
  return { ok: motivos.length === 0, motivos };
}

function obtenerSecreto() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  return s;
}

function firmarToken(usuario, secreto = obtenerSecreto()) {
  return jwt.sign({ sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, secreto, {
    algorithm: 'HS256',
    expiresIn: DURACION_TOKEN,
  });
}

function verificarToken(token, secreto = obtenerSecreto()) {
  // El algoritmo se fija para impedir tokens sin firma (alg: none).
  return jwt.verify(token, secreto, { algorithms: ['HS256'] });
}

// --- Bloqueo por intentos (lógica pura; el estado se persiste en usuarios) ---
function estaBloqueado(bloqueadoHasta, ahora = Date.now()) {
  return !!bloqueadoHasta && new Date(bloqueadoHasta).getTime() > ahora;
}

/** Devuelve el nuevo estado tras un intento fallido. */
function registrarFallo({ intentos = 0, bloqueadoHasta = null } = {}, ahora = Date.now()) {
  // Si el bloqueo anterior ya expiró, el conteo parte de cero.
  const base = bloqueadoHasta && new Date(bloqueadoHasta).getTime() <= ahora ? 0 : intentos;
  const n = base + 1;
  if (n >= MAX_INTENTOS) return { intentos: n, bloqueadoHasta: new Date(ahora + BLOQUEO_MS) };
  return { intentos: n, bloqueadoHasta: null };
}

module.exports = {
  hashPassword, verificarPassword, validarPolitica, firmarToken, verificarToken, obtenerSecreto,
  estaBloqueado, registrarFallo, COSTO_BCRYPT, MAX_INTENTOS, BLOQUEO_MS,
};
