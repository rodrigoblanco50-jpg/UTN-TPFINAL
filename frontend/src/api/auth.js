import { api, unwrap } from './client';

export const authApi = {
  register: (data) => unwrap(api.post('/auth/register', data)),
  verify: (token) => unwrap(api.get(`/auth/verify/${token}`)),
  resendVerification: (email) => unwrap(api.post('/auth/resend-verification', { email })),
  login: (data) => unwrap(api.post('/auth/login', data)),
  me: () => unwrap(api.get('/auth/me')),
};
