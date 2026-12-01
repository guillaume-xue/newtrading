// src/theme/ThemeContext.tsx
'use client';

import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
  useSyncExternalStore,
} from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, AppTheme } from './index';

export type ThemeMode = 'dark' | 'light' | 'system';

export interface ThemeContextType {
  theme: AppTheme;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const emptySubscribe = () => () => {};

const ThemeContext = createContext<ThemeContextType | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
}

/**
 * Fournit le thème actif (`darkTheme` ou `lightTheme`) ainsi que les contrôles
 * de sélection (`mode`, `setMode`, `toggleTheme`), en évitant tout décalage
 * d'hydratation entre le rendu serveur (SSR) et le client.
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemScheme = useColorScheme();

  // Dark mode par défaut selon les spécifications
  const [mode, setMode] = useState<ThemeMode>('dark');

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const resolvedIsDark = useMemo(() => {
    if (!mounted) return true; // Évite les soucis de réhydratation SSR
    if (mode === 'system') return systemScheme === 'dark';
    return mode === 'dark';
  }, [mode, systemScheme, mounted]);

  const theme = useMemo(
    () => (resolvedIsDark ? darkTheme : lightTheme),
    [resolvedIsDark]
  );

  const toggleTheme = useCallback(() => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const contextValue = useMemo<ThemeContextType>(
    () => ({
      theme,
      mode,
      setMode,
      toggleTheme,
    }),
    [theme, mode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(
      'useAppTheme doit être encapsulé dans un <ThemeProvider>'
    );
  }
  return context;
};

export default ThemeProvider;
