'use strict';
const express = require('express');
const helmet = require('helmet');
const multer = require('multer');
const { router: publico } = require('./routes/publico');
const auth = require('./routes/auth');
const admin = require('./routes/admin');

function crearApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // detrás de nginx: la IP real llega en X-Forwarded-For
  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  app.get('/api/salud', (req, res) => res.json({ ok: true }));
  app.use('/api', publico);
  app.use('/api/auth', auth);
  app.use('/api/admin', admin);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Recurso no encontrado' }));

  // Manejador central: errores genéricos, sin trazas hacia el cliente.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
      const mensajes = {
        LIMIT_FILE_SIZE: 'Un archivo supera los 10 MB permitidos',
        LIMIT_FILE_COUNT: 'Máximo 5 archivos por solicitud',
        LIMIT_UNEXPECTED_FILE: 'Máximo 5 archivos por solicitud',
      };
      const m = mensajes[err.code] || 'Error al recibir los archivos';
      return res.status(400).json({ error: m, errores: { adjuntos: m } });
    }
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'La solicitud es demasiado grande' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Formato JSON inválido' });
    console.error('[error]', err);
    return res.status(500).json({ error: 'Error interno. Intente nuevamente más tarde.' });
  });
  return app;
}

module.exports = { crearApp };
