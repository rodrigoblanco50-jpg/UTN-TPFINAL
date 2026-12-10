import { api, unwrap } from './client';

export const reservationsApi = {
  mine: (params) => unwrap(api.get('/reservations/me', { params })),
  all: (params) => unwrap(api.get('/reservations', { params })), // solo admin
  get: (id) => unwrap(api.get(`/reservations/${id}`)),
  create: (data) => unwrap(api.post('/reservations', data)),
  update: (id, data) => unwrap(api.put(`/reservations/${id}`, data)),
  cancel: (id) => unwrap(api.patch(`/reservations/${id}/cancel`)),
  remove: (id) => unwrap(api.delete(`/reservations/${id}`)),
};
