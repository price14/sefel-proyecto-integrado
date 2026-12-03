'use strict';
// RF-05: validación de RUT chileno con dígito verificador módulo 11.

function limpiarRut(rut) {
  return String(rut ?? '').replace(/[.\s-]/g, '').toUpperCase();
}

function calcularDV(cuerpo) {
  let suma = 0;
  let factor = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

function validarRut(rut) {
  if (rut === null || rut === undefined) return false;
  const limpio = limpiarRut(rut);
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;
  return calcularDV(limpio.slice(0, -1)) === limpio.slice(-1);
}

// Formato canónico 12.345.678-5
function formatearRut(rut) {
  const limpio = limpiarRut(rut);
  const cuerpo = limpio.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cuerpo}-${limpio.slice(-1)}`;
}

module.exports = { validarRut, formatearRut, calcularDV, limpiarRut };
