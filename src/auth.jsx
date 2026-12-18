// Prisijungimo būsena visai programai (React Context).
// Būsena: user (null – neprisijungęs) ir ready (ar jau baigtas pradinis refresh bandymas).
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, refreshSession, setSession, setSessionListener } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSessionListener(setUser);
    // Perkrovus puslapį access žetono atmintyje nebėra – bandome gauti naują pagal refresh slapuką
    refreshSession().finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api('/api/auth/login', { method: 'POST', body: { email, password }, auth: false });
    setSession(data);
    return data.user;
  }, []);

  const register = useCallback(async (form) => {
    const data = await api('/api/auth/register', { method: 'POST', body: form, auth: false });
    setSession(data);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } finally {
      setSession(null);
    }
  }, []);

  const value = useMemo(() => ({
    user, ready, login, register, logout,
    is: (...roles) => !!user && roles.includes(user.role),
  }), [user, ready, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export const ROLE_NAMES = { PATIENT: 'Pacientas', DOCTOR: 'Gydytojas', ADMIN: 'Administratorius' };
