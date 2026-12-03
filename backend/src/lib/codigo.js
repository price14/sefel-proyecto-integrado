'use strict';
// RF-07 / CC-19: código de seguimiento SEF- + 6 caracteres aleatorios.
// Alfabeto de 32 símbolos sin 0, O, 1 ni I (evita confusiones al dictarlo):
// 32^6 ≈ 1.070 millones de combinaciones.
const crypto = require('node:crypto');

const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const LARGO = 6;
const PATRON = /^SEF-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;

function generarCodigo() {
  const bytes = crypto.randomBytes(LARGO);
  let sufijo = '';
  for (let i = 0; i < LARGO; i++) sufijo += ALFABETO[bytes[i] % ALFABETO.length];
  return `SEF-${sufijo}`;
}

function validarFormatoCodigo(codigo) {
  return typeof codigo === 'string' && PATRON.test(codigo);
}

function normalizarCodigo(codigo) {
  return String(codigo ?? '').trim().toUpperCase();
}

module.exports = { generarCodigo, validarFormatoCodigo, normalizarCodigo, ALFABETO, PATRON };
