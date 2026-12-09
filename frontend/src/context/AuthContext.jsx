import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/index.js';

const KEY = 'vsb_auth';
const AuthContext = createContext(null);

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(read);

  const login = useCallback(async (credentials) => {
    const { token, user } = await authApi.login(credentials);
    const next = { token, user };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
    setAuth(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    setAuth(null);
  }, []);

  // The axios interceptor fires this when the API answers 401 (expired / invalid token).
  useEffect(() => {
    window.addEventListener('vsb:unauthorized', logout);
    return () => window.removeEventListener('vsb:unauthorized', logout);
  }, [logout]);

  const value = useMemo(() => ({ user: auth?.user ?? null, token: auth?.token ?? null, isAuth: !!auth?.token, login, logout }), [auth, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
