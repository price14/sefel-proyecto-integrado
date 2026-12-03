'use strict';
// Catálogos cerrados (listas permitidas) compartidos por validaciones y API.

const SERVICIOS = [
  'Estructuras metálicas',
  'Construcción y obras civiles',
  'Mantenimiento mecánico',
  'Mantenimiento eléctrico',
  'Fabricación especial',
  'Apoyo industrial',
];

const CATEGORIAS_OBRA = ['Estructuras metálicas', 'Obras civiles', 'Mantenimiento', 'Fabricación especial'];

const URGENCIAS = ['NORMAL', 'URGENTE', 'MUY_URGENTE'];

const ESTADOS = {
  RECIBIDA: 'Recibida',
  EN_EVALUACION: 'En evaluación',
  REQUIERE_INFO: 'Requiere información adicional',
  COTIZADA: 'Cotizada',
  ACEPTADA: 'Aceptada',
  RECHAZADA: 'Rechazada',
};

const ROLES = ['ADMINISTRADOR', 'GERENCIA'];

module.exports = { SERVICIOS, CATEGORIAS_OBRA, URGENCIAS, ESTADOS, ROLES };
