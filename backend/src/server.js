import app from './app.js';
import { env, assertEnv } from './config/env.js';
import { connectDB } from './config/db.js';

// Punto de entrada: valida el entorno, conecta la BD y recién ahí escucha.
async function start() {
  try {
    assertEnv(['MONGO_URI', 'JWT_SECRET']);
    await connectDB(env.mongoUri);
    app.listen(env.port, () => {
      console.log(`🚀 Servidor escuchando en http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('❌ No se pudo iniciar el servidor:', err.message);
    process.exit(1);
  }
}

// Red de seguridad para errores no capturados fuera de Express
process.on('unhandledRejection', (err) => {
  console.error('❌ Promesa rechazada sin manejar:', err);
  process.exit(1);
});

start();
