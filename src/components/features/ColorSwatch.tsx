'use client';

import * as React from 'react';
import { CopyButton } from '@/components/ui/copy-button';
import { cn, getTextColorForBackground } from '@/lib/utils';

interface ColorSwatchProps {
  color: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  showHex?: boolean;
  copyable?: boolean;
  onClick?: () => void;
  className?: string;
}

const sizeClasses = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-16 h-16 text-sm',
  lg: 'w-20 h-20 text-base',
  xl: 'w-28 h-28 text-lg',
};

const labelSizeClasses = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

export function ColorSwatch({
  color,
  label,
  size = 'md',
  showLabel = true,
  showHex = true,
  copyable = true,
  onClick,
  className,
}: ColorSwatchProps) {
  const textColor = getTextColorForBackground(color);
  const SizeClass = sizeClasses[size];
  const LabelSizeClass = labelSizeClasses[size];

  const handleCopy = React.useCallback(() => {
    navigator.clipboard.writeText(color.toUpperCase());
  }, [color]);

  return (
    <div
      className={cn('group flex flex-col items-center gap-2', className)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? e => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
    >
      <div
        className={cn(
          'relative rounded-lg overflow-hidden border border-border transition-all duration-200',
          'hover:shadow-lg hover:scale-[1.02]',
          SizeClass
        )}
        style={{
          backgroundColor: color,
          boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.05)`,
        }}
      >
        {copyable && (
          <CopyButton
            text={color.toUpperCase()}
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            aria-label="Copy hex color"
          />
        )}
      </div>

      {(showLabel || showHex) && (
        <div className="flex flex-col items-center gap-0.5 text-center">
          {showLabel && label && (
            <span className={cn('font-medium text-fg', LabelSizeClass)}>{label}</span>
          )}
          {showHex && (
            <span
              className={cn('font-mono tabular-nums text-fg-muted', LabelSizeClass)}
              style={{ color: textColor }}
            >
              {color.toUpperCase()}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ColorSwatchGrid({
  colors,
  labels,
  size = 'md',
  columns = 4,
  gap = 4,
  className,
}: {
  colors: string[];
  labels?: string[];
  size?: 'sm' | 'md' | 'lg' | 'xl';
  columns?: number;
  gap?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'grid gap-4',
        `grid-cols-${Math.min(columns, colors.length)}`,
        className
      )}
      style={{ gap: `${gap}px` }}
    >
      {colors.map((color, index) => (
        <ColorSwatch
          key={color}
          color={color}
          label={labels?.[index]}
          size={size}
        />
      ))}
    </div>
  );
}