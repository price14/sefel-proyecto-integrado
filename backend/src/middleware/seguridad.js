'use strict';
const rateLimit = require('express-rate-limit');
const { verificarToken } = require('../lib/auth');
const { tienePermiso } = require('../lib/permisos');
const { modelos } = require('../db');

/** Límite de peticiones por minuto e IP. Se puede desactivar para pruebas de carga. */
function limitador(max, mensaje = 'Demasiadas solicitudes. Intente nuevamente en un minuto.') {
  return rateLimit({
    windowMs: 60 * 1000,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => process.env.RATE_LIMIT_DESACTIVADO === '1',
    handler: (req, res) => res.status(429).json({ error: mensaje }),
  });
}

/** Valida el JWT y que el usuario siga activo. 401 si falta o es inválido. */
async function autenticar(req, res, next) {
  const h = req.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Debe iniciar sesión' });
  let claims;
  try {
    claims = verificarToken(token);
  } catch {
    return res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
  try {
    const u = await modelos.Usuario.findByPk(claims.sub, { attributes: ['id', 'nombre', 'email', 'rol', 'activo'] });
    if (!u || !u.activo) return res.status(401).json({ error: 'Sesión inválida o expirada' });
    req.usuario = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol };
    return next();
  } catch (e) {
    return next(e);
  }
}

/** Exige un permiso de la matriz RBAC (denegar por defecto). */
function requiere(permiso) {
  return (req, res, next) => {
    const rol = req.usuario?.rol || 'PUBLICO';
    if (!tienePermiso(rol, permiso)) return res.status(403).json({ error: 'Acción no autorizada para su rol' });
    return next();
  };
}

module.exports = { limitador, autenticar, requiere };
