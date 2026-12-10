import { User } from '../models/User.js';

// Repositorio: ÚNICO lugar que habla con la colección "users".
// Los services llaman a estas funciones y nunca usan el modelo directamente.

export const userRepository = {
  create: (data) => User.create(data),

  findById: (id) => User.findById(id),

  findByEmail: (email) => User.findOne({ email: email.toLowerCase() }),

  // Para el login necesitamos el hash, que por defecto está oculto
  findByEmailWithPassword: (email) => User.findOne({ email: email.toLowerCase() }).select('+password'),

  // Busca por hash de token de verificación que todavía no haya vencido
  findByValidVerificationToken: (tokenHash) =>
    User.findOne({
      verificationToken: tokenHash,
      verificationTokenExpires: { $gt: new Date() },
    }),

  updateById: (id, data) => User.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }),

  // Al verificar: marca la cuenta y borra el token para que no se reuse
  markVerified: (id) =>
    User.findByIdAndUpdate(
      id,
      { isVerified: true, $unset: { verificationToken: 1, verificationTokenExpires: 1 } },
      { returnDocument: 'after' },
    ),

  deleteById: (id) => User.findByIdAndDelete(id),
};
