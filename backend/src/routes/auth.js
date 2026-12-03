'use strict';
const express = require('express');
const { modelos } = require('../db');
const { limitador, autenticar } = require('../middleware/seguridad');
const { verificarPassword, firmarToken, estaBloqueado, registrarFallo } = require('../lib/auth');

const router = express.Router();
const GENERICO = 'Credenciales inválidas';
const BLOQUEADO = 'Cuenta bloqueada temporalmente por intentos fallidos. Intente nuevamente en 15 minutos.';
// Hash de relleno para que un correo inexistente tarde lo mismo (evita enumeración).
const HASH_RELLENO = require('bcryptjs').hashSync('relleno-no-usado', 12);

router.post('/login', limitador(20), async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');
    const u = email ? await modelos.Usuario.findOne({ where: { email } }) : null;
    if (!u || !u.activo) {
      await verificarPassword(password, HASH_RELLENO);
      return res.status(401).json({ error: GENERICO });
    }
    const ahora = Date.now();
    if (estaBloqueado(u.bloqueado_hasta, ahora)) return res.status(423).json({ error: BLOQUEADO });

    if (!(await verificarPassword(password, u.password_hash))) {
      const n = registrarFallo({ intentos: u.intentos_fallidos, bloqueadoHasta: u.bloqueado_hasta }, ahora);
      await u.update({ intentos_fallidos: n.intentos, bloqueado_hasta: n.bloqueadoHasta });
      if (n.bloqueadoHasta) {
        console.warn(`[seguridad] cuenta ${u.id} bloqueada por intentos fallidos`);
        return res.status(423).json({ error: BLOQUEADO });
      }
      return res.status(401).json({ error: GENERICO });
    }
    await u.update({ intentos_fallidos: 0, bloqueado_hasta: null });
    return res.json({
      token: firmarToken(u),
      usuario: { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol },
    });
  } catch (e) {
    return next(e);
  }
});

router.get('/yo', autenticar, (req, res) => res.json({ usuario: req.usuario }));

module.exports = router;
