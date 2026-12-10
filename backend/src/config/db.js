import mongoose from 'mongoose';

// Conecta a MongoDB Atlas. Si falla, el error sube a server.js y la app no arranca.
export async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`✅ MongoDB conectado: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

// Estado legible de la conexión (lo usa el endpoint /api/health)
export function getDbStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] ?? 'unknown';
}
