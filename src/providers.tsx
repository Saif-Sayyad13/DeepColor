'use client';

import * as React from 'react';
import { Toaster } from '@/components/ui/toaster';
import { ThemeProvider } from 'next-themes';
import { SWRegister } from '@/components/ui/sw-register';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
      <Toaster />
      <SWRegister />
    </ThemeProvider>
  );
}