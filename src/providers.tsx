'use client';

import * as React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from 'next-themes';
import { SWRegister } from '@/components/ui/sw-register';
import { I18nProvider } from '@/lib/i18n';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <I18nProvider>
        {children}
        <Toaster />
        <SWRegister />
      </I18nProvider>
    </ThemeProvider>
  );
}