'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface GarmentSwatchProps {
  color: string;
  name?: string;
  category?: 'top' | 'bottom' | 'layer' | 'footwear';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  showCategory?: boolean;
  onClick?: () => void;
  selected?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
  xl: 'w-40 h-40',
};

const categoryIcons = {
  top: '👕',
  bottom: '👖',
  layer: '🧥',
  footwear: '👞',
};

export function GarmentSwatch({
  color,
  name,
  category,
  size = 'md',
  showName = true,
  showCategory = true,
  onClick,
  selected = false,
  className,
}: GarmentSwatchProps) {
  const textColor = React.useMemo(() => {
    const rgb = hexToRgb(color);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  }, [color]);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'relative rounded-xl overflow-hidden transition-all duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
        'hover:scale-[1.02] active:scale-[0.98]',
        selected && 'ring-2 ring-brand ring-offset-2',
        onClick && 'cursor-pointer',
        sizeClasses[size],
        className
      )}
      style={{ backgroundColor: color }}
      aria-label={name ? `${name} (${color})` : color}
    >
      {category && showCategory && (
        <div className="absolute top-2 left-2 text-2xl opacity-90">
          {categoryIcons[category]}
        </div>
      )}

      {showName && name && (
        <div
          className="absolute bottom-0 left-0 right-0 p-2 text-center text-xs font-medium"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)',
            color: textColor,
          }}
        >
          {name}
        </div>
      )}

      {selected && (
        <div className="absolute inset-0 flex items-center justify-center">
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" style={{ color: textColor }}>
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
          </svg>
        </div>
      )}
    </button>
  );
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  presetColors?: string[];
  className?: string;
}

export function ColorPicker({
  value,
  onChange,
  presetColors = [
    '#000000', '#1A1A1A', '#36454F', '#4A4A4A', '#808080', '#C0C0C0', '#FFFFFF',
    '#1B2A4A', '#2C3E6B', '#3A5BA0', '#4A6FA5', '#5D8CC9', '#89B4E0', '#A8D0E6',
    '#800020', '#A01A2A', '#C0392B', '#E74C3C', '#FF6B6B', '#FF9999', '#FFCCCC',
    '#FFD700', '#F39C12', '#E67E22', '#FF8C00', '#FFB347', '#FFD580', '#FFF0CC',
    '#6B8E23', '#7DB02A', '#8FBC8F', '#A8D5A8', '#C8E6C8', '#E0F0E0',
    '#8B4513', '#A0522D', '#C19A6B', '#D2B48C', '#E0C0A0', '#F0E0D0',
    '#800080', '#9B59B6', '#B370CF', '#CD9EE8', '#E0C9F0',
    '#FF69B4', '#FF85C1', '#FFA0D6', '#FFBCE6', '#FFD9F0',
  ],
  className,
}: ColorPickerProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-12 rounded-lg border-2 border-border cursor-pointer"
          aria-label="Color picker"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => {
            if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
              onChange(e.target.value.toUpperCase());
            }
          }}
          className="flex-1 px-3 py-2 text-sm font-mono bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
          placeholder="#RRGGBB"
          aria-label="Hex color code"
        />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Preset colors">
        {presetColors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className={cn(
              'w-8 h-8 rounded-lg border-2 transition-all duration-150',
              'hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand',
              value.toLowerCase() === color.toLowerCase() && 'ring-2 ring-brand ring-offset-2'
            )}
            style={{ backgroundColor: color, borderColor: color }}
            aria-label={color}
            aria-pressed={value.toLowerCase() === color.toLowerCase()}
          />
        ))}
      </div>
    </div>
  );
}

interface HarmonyScoreProps {
  score: number;
  type?: 'complementary' | 'analogous' | 'triadic' | 'monochrome' | 'earth-tone' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const typeColors: Record<string, string> = {
  complementary: '#800080',
  analogous: '#059669',
  triadic: '#D97706',
  monochrome: '#312E81',
  'earth-tone': '#8B4513',
  neutral: '#64748B',
};

const typeLabels: Record<string, string> = {
  complementary: 'Complementary',
  analogous: 'Analogous',
  triadic: 'Triadic',
  monochrome: 'Monochrome',
  'earth-tone': 'Earth Tone',
  neutral: 'Neutral',
};

const sizeConfig = {
  sm: { size: 48, fontSize: '14px', labelSize: '10px' },
  md: { size: 64, fontSize: '18px', labelSize: '11px' },
  lg: { size: 88, fontSize: '24px', labelSize: '12px' },
};

export function HarmonyScore({
  score,
  type,
  size = 'md',
  showLabel = true,
  className,
}: HarmonyScoreProps) {
  const config = sizeConfig[size];
  const typeColor = type ? typeColors[type] : '#312E81';
  const typeLabel = type ? typeLabels[type] : '';

  const getScoreColor = (s: number) => {
    if (s >= 85) return '#059669';
    if (s >= 70) return '#D97706';
    return '#DC2626';
  };

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: config.size,
          height: config.size,
          border: `4px solid ${typeColor}`,
          background: `conic-gradient(${typeColor} ${score * 3.6}deg, #E5E7EB ${score * 3.6}deg)`,
        }}
      >
        <div
          className="flex items-center justify-center rounded-full"
          style={{
            width: config.size - 16,
            height: config.size - 16,
            backgroundColor: '#FAFAFA',
          }}
        >
          <span
            className="font-bold tabular-nums"
            style={{ fontSize: config.fontSize, color: getScoreColor(score) }}
          >
            {score}%
          </span>
        </div>
      </div>
      {showLabel && type && (
        <span
          className="text-xs font-medium text-center max-w-[100px]"
          style={{ fontSize: config.labelSize, color: typeColor }}
        >
          {typeLabel}
        </span>
      )}
    </div>
  );
}