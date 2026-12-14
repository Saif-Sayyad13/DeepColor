'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

type ResolvedTheme = 'light' | 'dark';

const ThemeContext = createContext<{ theme: ResolvedTheme }>({ theme: 'light' });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const theme: ResolvedTheme = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';

  return <ThemeContext.Provider value={{ theme }}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): { theme: ResolvedTheme } {
  return useContext(ThemeContext);
}
