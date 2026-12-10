import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/auth';
import { TOKEN_KEY, AUTH_LOGOUT_EVENT } from '../api/client';

// Contexto global de sesión: quién está logueado, login() y logout()
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  // true mientras validamos el token guardado al abrir la app
  const [loading, setLoading] = useState(Boolean(token));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Al cargar la app: si hay token guardado, pedimos /auth/me para recuperar el usuario
  useEffect(() => {
    if (!token) return;
    let active = true;
    authApi
      .me()
      .then((res) => active && setUser(res.data.user))
      .catch(() => active && logout())
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [token, logout]);

  // El interceptor de axios dispara este evento ante un 401 (token vencido)
  useEffect(() => {
    window.addEventListener(AUTH_LOGOUT_EVENT, logout);
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, logout);
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    setToken(res.data.token);
    return res.data.user;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      loading,
      login,
      logout,
    }),
    [user, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
