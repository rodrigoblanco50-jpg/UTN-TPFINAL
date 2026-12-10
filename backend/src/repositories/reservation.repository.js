import { Reservation } from '../models/Reservation.js';

// Único acceso a la colección "reservations".
// populate() reemplaza el ObjectId por el documento relacionado (cancha / usuario).
const COURT_FIELDS = 'name address type surface format pricePerHour openingHour closingHour imageUrl isActive';
const USER_FIELDS = 'name email';

const withRelations = (query) => query.populate('court', COURT_FIELDS).populate('user', USER_FIELDS);
const SORT = { date: 1, startHour: 1 };

export const reservationRepository = {
  findAll: (filter = {}) => withRelations(Reservation.find(filter).sort(SORT)),

  findByUser: (userId, filter = {}) => withRelations(Reservation.find({ ...filter, user: userId }).sort(SORT)),

  findById: (id) => withRelations(Reservation.findById(id)),

  create: async (data) => {
    const created = await Reservation.create(data);
    return withRelations(Reservation.findById(created._id));
  },

  updateById: (id, data) =>
    withRelations(Reservation.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true })),

  deleteById: (id) => Reservation.findByIdAndDelete(id),

  // ¿Hay otra reserva confirmada en la misma cancha/día que se pise con [startHour, endHour)?
  // Dos rangos se superponen si: inicioA < finB  y  finA > inicioB
  findOverlapping: ({ court, date, startHour, endHour, excludeId }) =>
    Reservation.findOne({
      court,
      date,
      status: 'confirmed',
      startHour: { $lt: endHour },
      endHour: { $gt: startHour },
      ...(excludeId && { _id: { $ne: excludeId } }),
    }),

  // Horarios ocupados de una cancha en un día (sin datos del usuario: es público)
  findBusySlots: (court, date) =>
    Reservation.find({ court, date, status: 'confirmed' }).select('startHour endHour -_id').sort({ startHour: 1 }),

  // Para impedir borrar una cancha con reservas futuras
  existsFutureForCourt: (court, today) => Reservation.exists({ court, status: 'confirmed', date: { $gte: today } }),
};
