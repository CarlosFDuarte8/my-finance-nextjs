'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Theme, ThemeContextType } from '@/types/theme';

const ThemeContext = createContext<ThemeContextType | null>(null);

const THEME_STORAGE_KEY = 'fluxo_theme';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('light');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Verifica o tema salvo no localStorage ou preferência do sistema
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) as Theme;
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        setTheme(savedTheme);
      } else {
        // Detecta preferência do sistema
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const systemTheme = prefersDark ? 'dark' : 'light';
        setTheme(systemTheme);
        localStorage.setItem(THEME_STORAGE_KEY, systemTheme);
      }
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    // Aplica o tema no documento
    if (typeof window !== 'undefined' && isInitialized) {
      const html = document.documentElement;
      
      // Remove classes anteriores
      html.classList.remove('light', 'dark');
      
      // Adiciona a nova classe
      html.classList.add(theme);
      
      // Salva no localStorage
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme, isInitialized]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
