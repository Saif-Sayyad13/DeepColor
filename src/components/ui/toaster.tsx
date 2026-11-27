'use client';

import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      theme="system"
      className="toaster-group"
      toastOptions={{
        classNames: {
          toast: 'group bg-canvas-elevated border border-border rounded-xl shadow-xl p-4 min-w-[300px] max-w-[450px]',
          description: 'text-sm text-fg-muted',
          actionButton: 'bg-brand text-brand-fg hover:bg-brand-hover',
          cancelButton: 'bg-canvas-sunken text-fg hover:bg-canvas-muted',
          closeButton: 'text-fg-subtle hover:text-fg',
        },
      }}
    />
  );
}