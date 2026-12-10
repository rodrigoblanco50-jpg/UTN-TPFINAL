import mongoose from 'mongoose';

export const ROLES = ['user', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'El nombre es obligatorio'], trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true, // índice único: dos usuarios no pueden tener el mismo email
      lowercase: true,
      trim: true,
    },
    // Se guarda SOLO el hash de bcrypt. select:false => no viene en las consultas salvo que se pida
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'user' },
    isVerified: { type: Boolean, default: false },
    // Guardamos el HASH del token de verificación (el token real solo viaja en el mail)
    verificationToken: { type: String, select: false },
    verificationTokenExpires: { type: Date, select: false },
  },
  { timestamps: true },
);

// Al convertir a JSON (respuestas de la API) se eliminan los campos sensibles
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.password;
    delete ret.verificationToken;
    delete ret.verificationTokenExpires;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
