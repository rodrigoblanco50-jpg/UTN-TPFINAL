import mongoose from 'mongoose';

export const RESERVATION_STATUS = ['confirmed', 'cancelled'];
export const PAYMENT_METHODS = ['cash', 'transfer']; // efectivo / transferencia

const reservationSchema = new mongoose.Schema(
  {
    // Relaciones: se completan con populate() en las consultas
    court: { type: mongoose.Schema.Types.ObjectId, ref: 'Court', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Fecha como texto "YYYY-MM-DD" y horas enteras: evita problemas de zona horaria
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startHour: { type: Number, required: true, min: 0, max: 23 },
    endHour: { type: Number, required: true, min: 1, max: 24 },

    // Datos de contacto de quien juega (el email viene precargado con el de la cuenta)
    firstName: { type: String, required: true, trim: true, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, maxlength: 50 },
    phone: { type: String, required: true, trim: true, maxlength: 25 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 120 },
    notes: { type: String, trim: true, maxlength: 200 },

    // Pago: en efectivo tiene descuento. Es obligatorio salvo en canchas gratis (lo controla reservation.service)
    paymentMethod: { type: String, enum: PAYMENT_METHODS },

    // Precios "congelados" al reservar: si después cambia el precio de la cancha, no se alteran.
    // totalPrice es lo que se paga (ya con el descuento aplicado); discount es cuánto se descontó.
    discount: { type: Number, default: 0, min: 0 },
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
