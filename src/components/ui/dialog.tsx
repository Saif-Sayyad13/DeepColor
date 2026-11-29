'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  return open ? createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-lg animate-slide-up" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>,
    document.body
  ) : null;
}

interface DialogTriggerProps {
  asChild?: boolean;
  children: React.ReactElement<Record<string, unknown>>;
}

export function DialogTrigger({ asChild, children }: DialogTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    const childProps = children.props as Record<string, unknown> & { onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void };
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
        if (typeof childProps.onClick === 'function') {
          childProps.onClick(e);
        }
      },
    } as Record<string, unknown>);
  }
  return children;
}

interface DialogContentProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogContent({ children, className }: DialogContentProps) {
  return (
    <div
      className={cn(
        'bg-canvas-elevated rounded-2xl shadow-xl border border-border',
        'max-h-[85vh] overflow-y-auto',
        className
      )}
    >
      {children}
    </div>
  );
}

interface DialogHeaderProps {
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export function DialogHeader({ children, className, onClose }: DialogHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between p-6 border-b border-border', className)}>
      {children}
      <button
        onClick={onClose}
        className="p-1 rounded-lg text-fg-muted hover:text-fg hover:bg-canvas-sunken transition-colors ml-4 flex-shrink-0"
        aria-label="Close dialog"
        data-dialog-close
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

interface DialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogTitle({ children, className }: DialogTitleProps) {
  return (
    <h2 className={cn('text-lg font-semibold text-fg', className)}>
      {children}
    </h2>
  );
}

interface DialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogDescription({ children, className }: DialogDescriptionProps) {
  return (
    <p className={cn('text-sm text-fg-muted mt-1', className)}>
      {children}
    </p>
  );
}

interface DialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogFooter({ children, className }: DialogFooterProps) {
  return (
    <div className={cn('flex items-center justify-end gap-2 p-6 border-t border-border', className)}>
      {children}
    </div>
  );
}