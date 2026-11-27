'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  text: string;
  className?: string;
  onCopy?: () => void;
  'aria-label'?: string;
}

export function CopyButton({ text, className, onCopy, 'aria-label': ariaLabel }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }, [text, onCopy]);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn('text-fg-muted hover:text-fg', className)}
      onClick={handleCopy}
      aria-label={ariaLabel || 'Copy to clipboard'}
      disabled={copied}
    >
      {copied ? (
        <Check className="h-4 w-4 text-success" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );
}