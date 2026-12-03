'use strict';
const { obtenerSecreto } = require('./lib/auth');

// La API no inicia sin un secreto de firma robusto (sección 6.3).
try {
  obtenerSecreto();
} catch (e) {
  console.error(`[inicio] ${e.message}. Configure la variable de entorno JWT_SECRET.`);
  process.exit(1);
}

const { conectar, esperarBD, aplicarEsquema } = require('./db');
const { sembrar } = require('./seed');
const { crearApp } = require('./app');

async function iniciar() {
  conectar();
  await esperarBD();
  await aplicarEsquema();
  await sembrar();
  const puerto = Number(process.env.PORT || 3000);
  crearApp().listen(puerto, () => console.log(`[api] SEFEL escuchando en el puerto ${puerto}`));
}

iniciar().catch((e) => {
  console.error('[inicio] error fatal:', e.message);
  process.exit(1);
});
