import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authService, LoginPayload } from '../services/authService';

interface Usuario {
  id: string;
  nome: string;
  email: string;
  perfil: string;
}

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
  isAdmin: () => boolean;
  isRH: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = authService.getToken();
    const storedUsuario = authService.getUsuario();
    if (storedToken && storedUsuario) {
      setToken(storedToken);
      setUsuario(storedUsuario);
    }
    setLoading(false);
  }, []);

  const login = async (payload: LoginPayload) => {
    const response = await authService.login(payload);
    authService.setToken(response.token);
    authService.setUsuario(response.usuario);
    setToken(response.token);
    setUsuario(response.usuario);
  };

  const logout = () => {
    authService.logout();
    setToken(null);
    setUsuario(null);
  };

  const isAdmin = () => usuario?.perfil === 'admin';
  const isRH = () => usuario?.perfil === 'rh' || usuario?.perfil === 'admin';

  return (
    <AuthContext.Provider value={{ usuario, token, loading, login, logout, isAdmin, isRH }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext deve ser usado dentro de AuthProvider');
  return ctx;
}
