'use client';

import * as React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { SWRegister } from '@/components/ui/sw-register';
import { I18nProvider } from '@/lib/i18n';
import { ThemeProvider } from './ThemeProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
      <ThemeProvider>
        <I18nProvider>
          {children}
          <Toaster />
          <SWRegister />
        </I18nProvider>
      </ThemeProvider>
    </NextThemesProvider>
  );
}