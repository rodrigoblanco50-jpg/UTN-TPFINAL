import mongoose from 'mongoose';

export const RESERVATION_STATUS = ['confirmed', 'cancelled'];

const reservationSchema = new mongoose.Schema(
  {
    // Relaciones: se completan con populate() en las consultas
    court: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Fecha como texto "YYYY-MM-DD" y horas enteras: evita problemas de zona horaria
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startHour: { type: Number, required: true, min: 0, max: 23 },
    endHour: { type: Number, required: true, min: 1, max: 24 },

    players: { type: Number, min: 1, max: 20 },
    notes: { type: String, trim: true, maxlength: 200 },

    // Precio "congelado" al reservar: si después cambia el precio de la cancha, no se altera
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: RESERVATION_STATUS, default: 'confirmed' },
  },
  { timestamps: true },
);

// Índice para buscar rápido las reservas de una cancha en un día (chequeo de superposición)
reservationSchema.index({ court: 1, date: 1 });
reservationSchema.index({ user: 1, date: 1 });

reservationSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export const Reservation = mongoose.model('Reservation', reservationSchema);
