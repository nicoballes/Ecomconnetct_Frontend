import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import api from '../lib/api';
import type { User } from '../types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const token = localStorage.getItem('ecomconnect_token');
    if (!token) { setUser(null); return; }
    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data);
    } catch {
      localStorage.removeItem('ecomconnect_token');
      setUser(null);
    }
  };

  useEffect(() => {
    void refreshUser().finally(() => setLoading(false));
    const onUnauthorized = () => setUser(null);
    window.addEventListener('ecomconnect:unauthorized', onUnauthorized);
    return () => window.removeEventListener('ecomconnect:unauthorized', onUnauthorized);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    localStorage.setItem('ecomconnect_token', response.data.data.token);
    setUser(response.data.data.user);
  };
  const logout = () => {
    localStorage.removeItem('ecomconnect_token');
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, logout, refreshUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
  return context;
}
