import axios from 'axios';

export const TOKEN_KEY = 'token';
export const AUTH_LOGOUT_EVENT = 'auth:logout';

// Instancia de axios con la URL de la API tomada de la variable de entorno
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 20000,
});

// Interceptor de REQUEST: agrega el token (si existe) a cada petición
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor de RESPONSE: si el backend responde 401 teniendo token
// (vencido o inválido), cerramos la sesión avisándole al AuthContext.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT));
    }
    return Promise.reject(error);
  },
);

// El backend siempre responde { success, message, data }: devolvemos solo lo útil
export const unwrap = (promise) => promise.then((res) => res.data);
