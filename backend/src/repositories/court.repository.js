import { Court } from '../models/Court.js';

// Único acceso a la colección "courts"
const CREATOR_FIELDS = 'name email';

export const courtRepository = {
  // filter ya viene armado por el service (ej: { type: 'indoor', isActive: true })
  findAll: (filter = {}) => Court.find(filter).sort({ name: 1 }).populate('createdBy', CREATOR_FIELDS),

  findById: (id) => Court.findById(id).populate('createdBy', CREATOR_FIELDS),

  create: async (data) => {
    const court = await Court.create(data);
    return court.populate('createdBy', CREATOR_FIELDS);
  },

  updateById: (id, data) =>
    Court.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }).populate(
      'createdBy',
      CREATOR_FIELDS,
    ),

  deleteById: (id) => Court.findByIdAndDelete(id),
};
