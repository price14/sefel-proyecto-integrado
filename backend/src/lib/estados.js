'use strict';
// RF-11 / RF-15: máquina de estados de la solicitud.
const TRANSICIONES = {
  RECIBIDA: ['EN_EVALUACION', 'RECHAZADA'],
  EN_EVALUACION: ['REQUIERE_INFO', 'COTIZADA', 'RECHAZADA'],
  REQUIERE_INFO: ['EN_EVALUACION', 'RECHAZADA'],
  COTIZADA: ['ACEPTADA', 'RECHAZADA', 'EN_EVALUACION'],
  ACEPTADA: [],
  RECHAZADA: [],
};

/**
 * Evalúa un cambio de estado. El permiso se revisa primero (403) y luego la
 * transición (409), igual que en el diagrama de secuencia del Informe 2.
 */
function evaluarTransicion(actual, nuevo, rol) {
  if (!Object.prototype.hasOwnProperty.call(TRANSICIONES, nuevo)) {
    return { ok: false, status: 400, error: 'Estado desconocido' };
  }
  if (nuevo === 'COTIZADA' && rol !== 'GERENCIA') {
    return { ok: false, status: 403, error: 'Solo Gerencia puede autorizar una cotización' };
  }
  if (!(TRANSICIONES[actual] || []).includes(nuevo)) {
    return { ok: false, status: 409, error: `No se permite pasar de ${actual} a ${nuevo}` };
  }
  return { ok: true };
}

function siguientes(actual) {
  return TRANSICIONES[actual] || [];
}

module.exports = { TRANSICIONES, evaluarTransicion, siguientes };
