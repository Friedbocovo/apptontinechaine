import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

interface User {
  id: string;
  role: 'membre' | 'organisateur' | 'superadmin';
  statut: string;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  ville: string;
  photoProfil?: string;
  kyc: { statut: string; nombreTentatives: number };
  entreprise?: { statut: string };
  scoreFiabilite: number;
  blacklist: { estBlackliste: boolean; detteTotal: number; detteRemboursee: number };
  walletAddress?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (telephone: string, pin: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Broadcast logout sur tous les onglets
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('auth') : null;

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken');
    if (token) {
      api.get('/auth/moi')
        .then(r => setUser(r.data))
        .catch(() => { sessionStorage.clear(); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    bc?.addEventListener('message', (e) => {
      if (e.data === 'logout') {
        setUser(null);
        sessionStorage.clear();
      }
    });

    return () => bc?.close();
  }, []);

  const login = async (telephone: string, pin: string) => {
    const { data } = await api.post('/auth/connexion', { telephone, pin });
    sessionStorage.setItem('accessToken', data.accessToken);
    sessionStorage.setItem('refreshToken', data.refreshToken);
    setUser(data.user);
    // Redirection selon statut KYC et rôle
    const u = data.user;
    if (u.blacklist?.estBlackliste) { window.location.href = '/blacklist'; return; }
    if (u.statut === 'suspendu') return; // erreur gérée côté backend
    if (u.kyc?.statut === 'non_soumis') { window.location.href = '/inscription/kyc'; return; }
    if (u.role === 'membre') { window.location.href = '/membre'; return; }
    if (u.role === 'organisateur') { window.location.href = '/organisateur'; return; }
    window.location.href = '/';
  };

  const register = async (formData: any) => {
    const { data } = await api.post('/auth/inscription', formData);
    sessionStorage.setItem('accessToken', data.accessToken);
    sessionStorage.setItem('refreshToken', data.refreshToken);
    setUser(data.user);
  };

  const logout = async () => {
    try {
      const refreshToken = sessionStorage.getItem('refreshToken');
      await api.post('/auth/deconnexion', { refreshToken });
    } catch {}
    sessionStorage.clear();
    setUser(null);
    bc?.postMessage('logout');
  };

  const refreshUser = async () => {
    const { data } = await api.get('/auth/moi');
    setUser(data);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
