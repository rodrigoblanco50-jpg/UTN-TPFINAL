// Promueve un usuario existente a administrador.
// Uso: npm run make-admin -- usuario@mail.com
// Es un script de consola a propósito: el rol admin NUNCA se puede asignar desde la API.
import mongoose from 'mongoose';
import { env, assertEnv } from '../src/config/env.js';
import { connectDB } from '../src/config/db.js';
import { userRepository } from '../src/repositories/user.repository.js';

const email = process.argv[2];
if (!email) {
  console.error('Uso: npm run make-admin -- usuario@mail.com');
  process.exit(1);
}

try {
  assertEnv(['MONGO_URI']);
  await connectDB(env.mongoUri);
  const user = await userRepository.findByEmail(email);
  if (!user) throw new Error(`No existe un usuario con email ${email}`);
  await userRepository.updateById(user.id, { role: 'admin' });
  console.log(`✅ ${email} ahora es admin`);
} catch (err) {
  console.error('❌', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
