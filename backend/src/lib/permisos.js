'use strict';
// RBAC con mínimo privilegio y «denegar por defecto».
const MATRIZ = {
  PUBLICO: ['solicitud:crear', 'solicitud:consultar_estado'],
  ADMINISTRADOR: [
    'solicitud:crear', 'solicitud:consultar_estado',
    'panel:listar', 'panel:detalle', 'panel:actualizar_estado', 'panel:resumen',
    'panel:documentos', 'obra:publicar',
  ],
  GERENCIA: [
    'solicitud:crear', 'solicitud:consultar_estado',
    'panel:listar', 'panel:detalle', 'panel:actualizar_estado', 'panel:resumen',
    'panel:documentos', 'obra:publicar', 'panel:cotizar', 'usuario:administrar',
  ],
};

function tienePermiso(rol, permiso) {
  const lista = MATRIZ[rol];
  return Array.isArray(lista) && lista.includes(permiso);
}

module.exports = { MATRIZ, tienePermiso };
