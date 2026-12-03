'use strict';
// RF-14: vigencia de la cotización (30 días por defecto, configurable).
const DIA_MS = 24 * 60 * 60 * 1000;

function diasVigencia() {
  const n = Number(process.env.VIGENCIA_DIAS || 30);
  return Number.isInteger(n) && n > 0 ? n : 30;
}

function calcularVigencia(fechaEmision = new Date(), dias = diasVigencia()) {
  return new Date(new Date(fechaEmision).getTime() + dias * DIA_MS);
}

function estaVigente(vigenciaHasta, ahora = new Date()) {
  if (!vigenciaHasta) return false;
  return new Date(vigenciaHasta).getTime() >= new Date(ahora).getTime();
}

function diasRestantes(vigenciaHasta, ahora = new Date()) {
  if (!vigenciaHasta) return 0;
  const diff = new Date(vigenciaHasta).getTime() - new Date(ahora).getTime();
  return Math.max(0, Math.ceil(diff / DIA_MS));
}

module.exports = { calcularVigencia, estaVigente, diasRestantes, diasVigencia };
