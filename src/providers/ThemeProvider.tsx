'use client';

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';

interface ThemeContextType {
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  resolvedTheme: 'light' | 'dark';
  easyMode: boolean;
  setEasyMode: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getStoredTheme(): 'light' | 'dark' | 'system' {
  if (typeof window === 'undefined') return 'system';
  const stored = localStorage.getItem('deepcolor-theme');
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored;
  return 'system';
}

function getStoredEasyMode(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('deepcolor-easy-mode') === 'true';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Read persisted preferences during the initial render (no setState in effects).
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(getStoredTheme);
  const [easyMode, setEasyMode] = useState<boolean>(getStoredEasyMode);

  // System dark-mode preference, kept in sync via useSyncExternalStore so no
  // setState is ever called inside an effect body.
  const systemDark = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    () => false
  );

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  // Sync resolved theme to the <html> element (DOM only; no setState here).
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolvedTheme);
  }, [resolvedTheme]);

  // Persist theme choice.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('deepcolor-theme', theme);
  }, [theme]);

  // Persist easy-mode and toggle the easy-mode class on <html>.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('deepcolor-easy-mode', String(easyMode));
    const root = document.documentElement;
    if (easyMode) {
      root.classList.add('easy-mode');
    } else {
      root.classList.remove('easy-mode');
    }
  }, [easyMode]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme, easyMode, setEasyMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
