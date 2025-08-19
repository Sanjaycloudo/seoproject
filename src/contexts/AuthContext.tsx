import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  isAdmin: boolean;
  isClientManager: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        const response = await api.getProfile();
        if (response.data) {
          // The profile endpoint may return the user object at the root
          // (e.g. { id, email, name }) or nested under a `user` key
          // (e.g. { user: {...} }).  Normalize the data here so that
          // the context always stores a plain User object.
          const data: any = response.data;
          const normalizedUser = data.user ?? data;
          setUser(normalizedUser as User);
        } else {
          // Invalid token or failed request; clear auth state
          localStorage.removeItem('token');
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    const response = await api.login(email, password);
    if (response.data) {
      const { token: newToken, user: userData } = response.data;
      localStorage.setItem('token', newToken);
      setToken(newToken);
      setUser(userData);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';
  const isClientManager = user?.role === 'client_manager' || isAdmin;

  const value = {
    user,
    token,
    login,
    logout,
    isLoading,
    isAdmin,
    isClientManager,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

