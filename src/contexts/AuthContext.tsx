'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { AuthContextType, AuthState, LoginCredentials } from '@/types/auth';
import {
  authenticate,
  getCurrentUser,
  isTokenValid,
  isSessionExpired,
  logout as authLogout,
  updateLastActivity,
  initializeUsers,
  changePassword as authChangePassword,
} from '@/utils/auth';

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Verifica autenticação inicial e configura verificação de inatividade
  useEffect(() => {
    initializeUsers();
    
    const checkAuth = () => {
      const user = getCurrentUser();
      const tokenValid = isTokenValid();
      const sessionExpired = isSessionExpired();

      if (user && tokenValid && !sessionExpired) {
        setAuthState({
          user,
          isLoading: false,
          isAuthenticated: true,
        });
        updateLastActivity();
      } else {
        if (user) {
          // Sessão expirada, fazer logout
          authLogout();
        }
        setAuthState({
          user: null,
          isLoading: false,
          isAuthenticated: false,
        });
      }
    };

    checkAuth();
  }, []);

  // Configura verificação de inatividade
  useEffect(() => {
    if (!authState.isAuthenticated) return;

    // Verifica inatividade a cada minuto
    const activityCheck = setInterval(() => {
      if (isSessionExpired()) {
        logout();
      }
    }, 60000); // 1 minuto

    // Monitora atividade do usuário
    const handleActivity = () => {
      updateLastActivity();
    };

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });

    return () => {
      clearInterval(activityCheck);
      events.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
    };
  }, [authState.isAuthenticated]);

  const login = async (credentials: LoginCredentials) => {
    setAuthState(prev => ({ ...prev, isLoading: true }));

    try {
      const result = await authenticate(credentials.email, credentials.password);
      if (result) {
        setAuthState({
          user: result.user,
          isLoading: false,
          isAuthenticated: true,
        });
      } else {
        throw new Error('Credenciais inválidas');
      }
    } catch (error) {
      setAuthState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = () => {
    authLogout();
    setAuthState({
      user: null,
      isLoading: false,
      isAuthenticated: false,
    });
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    if (!authState.user) {
      throw new Error('Usuário não autenticado');
    }

    const success = await authChangePassword(authState.user.id, currentPassword, newPassword);
    if (!success) {
      throw new Error('Senha atual incorreta');
    }
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      logout,
      updatePassword,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
