import mongoose from 'mongoose';

// Valores permitidos (se reutilizan en los validators)
export const COURT_TYPES = ['indoor', 'outdoor']; // techada / descubierta
export const COURT_SURFACES = ['parquet', 'cemento', 'sintetico'];
export const COURT_FORMATS = ['3x3', '5x5']; // media cancha / cancha completa

const courtSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
    address: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
    type: { type: String, enum: COURT_TYPES, required: true },
    surface: { type: String, enum: COURT_SURFACES, required: true },
    format: { type: String, enum: COURT_FORMATS, required: true },
    pricePerHour: { type: Number, required: true, min: 0 },
    // Horario de atención en horas enteras: ej. 8 a 23
    openingHour: { type: Number, required: true, min: 0, max: 23 },
    closingHour: { type: Number, required: true, min: 1, max: 24 },
    imageUrl: { type: String, trim: true },
    isActive: { type: Boolean, default: true }, // inactiva = no acepta reservas nuevas
    // Relación con User: qué admin la cargó
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

courtSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.__v;
    return ret;
  },
});

export const Court = mongoose.model('Court', courtSchema);
