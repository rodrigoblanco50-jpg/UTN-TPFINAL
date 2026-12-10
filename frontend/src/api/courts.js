import { api, unwrap } from './client';

export const courtsApi = {
  list: (params) => unwrap(api.get('/courts', { params })),
  get: (id) => unwrap(api.get(`/courts/${id}`)),
  availability: (id, date) => unwrap(api.get(`/courts/${id}/availability`, { params: { date } })),
  create: (data) => unwrap(api.post('/courts', data)),
  update: (id, data) => unwrap(api.put(`/courts/${id}`, data)),
  remove: (id) => unwrap(api.delete(`/courts/${id}`)),
};
