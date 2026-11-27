'use client';

import { useEffect } from 'react';
import { initKeyboardShortcuts } from '@/lib/shortcuts';

export function useShortcuts() {
  useEffect(() => {
    const cleanup = initKeyboardShortcuts();
    return cleanup;
  }, []);
}