'use client';

import * as React from 'react';
import { cn, getTextColorForBackground } from '@/lib/utils';
import { SKIN_TONES } from '@/types';
import type { SkinTone } from '@/types';

interface ToneBadgeProps {
  skinTone: SkinTone;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'filled' | 'outline' | 'subtle';
  showConfidence?: number;
  className?: string;
}

const sizeClasses = {
  sm: 'px-2 py-1 text-xs gap-1',
  md: 'px-3 py-1.5 text-sm gap-1.5',
  lg: 'px-4 py-2 text-base gap-2',
  xl: 'px-5 py-2.5 text-lg gap-2.5',
};

const iconSizes = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
  xl: 'w-6 h-6',
};

export function ToneBadge({
  skinTone,
  size = 'md',
  variant = 'filled',
  showConfidence,
  className,
}: ToneBadgeProps) {
  const toneInfo = SKIN_TONES[skinTone];
  const textColor = getTextColorForBackground(toneInfo.hex);
  const SizeClass = sizeClasses[size];
  const IconSize = iconSizes[size];

  const variants = {
    filled: `text-${textColor === '#0A0A0A' ? 'brand-fg' : 'brand-fg'}`,
    outline: `border-2 text-fg`,
    subtle: `bg-brand/10 text-brand`,
  };

  const getVariantClass = () => {
    switch (variant) {
      case 'filled':
        return `bg-[${toneInfo.hex}] border-[${toneInfo.borderHex}] text-[${textColor}]`;
      case 'outline':
        return `border-2 border-[${toneInfo.borderHex}] bg-transparent text-[${toneInfo.hex}]`;
      case 'subtle':
        return `bg-[${toneInfo.hex}15] border-[${toneInfo.borderHex}40] text-[${toneInfo.hex}]`;
    }
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-semibold rounded-full border transition-colors',
        SizeClass,
        getVariantClass(),
        className
      )}
    >
      <span
        className={cn('rounded-full flex-shrink-0', IconSize)}
        style={{
          backgroundColor: toneInfo.hex,
          borderColor: toneInfo.borderHex,
        }}
        aria-hidden="true"
      />
      <span>{toneInfo.name}</span>
      {showConfidence !== undefined && (
        <span className="opacity-80">
          {(showConfidence * 100).toFixed(0)}%
        </span>
      )}
    </span>
  );
}

export function ToneBadgeGroup({
  skinTone,
  confidence,
  className,
}: {
  skinTone: SkinTone;
  confidence?: number;
  className?: string;
}) {
  const toneInfo = SKIN_TONES[skinTone];
  const textColor = getTextColorForBackground(toneInfo.hex);

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <ToneBadge skinTone={skinTone} size="lg" variant="filled" />
      {confidence !== undefined && (
        <div className="flex items-center gap-2">
          <div className="flex-1 max-w-xs h-2 bg-canvas-sunken rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${confidence * 100}%`,
                backgroundColor: toneInfo.hex,
              }}
            />
          </div>
          <span className="text-sm font-mono tabular-nums text-fg-muted w-14 text-right">
            {(confidence * 100).toFixed(1)}%
          </span>
        </div>
      )}
    </div>
  );
}