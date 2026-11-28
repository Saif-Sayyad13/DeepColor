'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { GarmentSwatch } from './garment-swatch';

interface OutfitPreviewCardProps {
  topColor?: string;
  topName?: string;
  bottomColor?: string;
  bottomName?: string;
  layerColor?: string;
  layerName?: string;
  footwearColor?: string;
  footwearName?: string;
  score?: number;
  explanation?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeConfig = {
  sm: { cardPadding: 'p-4', blockSize: 60, gap: 8, fontSize: 'text-sm' },
  md: { cardPadding: 'p-6', blockSize: 100, gap: 16, fontSize: 'text-base' },
  lg: { cardPadding: 'p-8', blockSize: 140, gap: 20, fontSize: 'text-lg' },
};

export function OutfitPreviewCard({
  topColor,
  topName = 'Top',
  bottomColor,
  bottomName = 'Bottom',
  layerColor,
  layerName = 'Layer',
  footwearColor,
  footwearName = 'Shoes',
  score,
  explanation,
  size = 'md',
  className,
}: OutfitPreviewCardProps) {
  const config = sizeConfig[size];

  const getTextColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  };

  return (
    <div
      className={cn(
        'bg-canvas-elevated border border-border rounded-2xl shadow-sm transition-shadow hover:shadow-md',
        config.cardPadding,
        className
      )}
    >
      {score !== undefined && (
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-fg-muted">Harmony Score</span>
          <div className="flex items-center gap-2">
            <span
              className="font-bold tabular-nums"
              style={{ color: score >= 85 ? '#059669' : score >= 70 ? '#D97706' : '#DC2626' }}
            >
              {score}%
            </span>
            <div className="w-24 h-2 bg-canvas-sunken rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${score}%`,
                  background: score >= 85 ? '#059669' : score >= 70 ? '#D97706' : '#DC2626',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Outfit Visualization */}
      <div className="flex flex-col items-center gap-4 mb-4">
        {/* Layer (topmost) */}
        {layerColor && (
          <div className="relative w-full max-w-xs">
            <div
              className="rounded-xl overflow-hidden shadow-inner"
              style={{
                height: config.blockSize * 0.6,
                backgroundColor: layerColor,
              }}
            >
              <div
                className="absolute inset-0 flex items-center justify-center px-2 text-center"
                style={{ color: getTextColor(layerColor) }}
              >
                <span className="font-medium">{layerName}</span>
                <br />
                <span className="font-mono text-xs opacity-80">{layerColor.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}

        {/* Top & Bottom side by side */}
        <div className="flex items-end gap-2 w-full max-w-md justify-center">
          {/* Top */}
          {topColor && (
            <div className="flex-1 relative">
              <div
                className="rounded-t-xl overflow-hidden shadow-inner"
                style={{
                  height: config.blockSize,
                  backgroundColor: topColor,
                }}
              >
                <div
                  className="absolute bottom-0 left-0 right-0 p-2 text-center"
                  style={{ color: getTextColor(topColor) }}
                >
                  <span className="font-medium text-xs">{topName}</span>
                  <br />
                  <span className="font-mono text-[10px] opacity-80">{topColor.toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Bottom */}
          {bottomColor && (
            <div className="flex-1 relative">
              <div
                className="rounded-b-xl overflow-hidden shadow-inner"
                style={{
                  height: config.blockSize,
                  backgroundColor: bottomColor,
                }}
              >
                <div
                  className="absolute bottom-2 left-0 right-0 p-2 text-center"
                  style={{ color: getTextColor(bottomColor) }}
                >
                  <span className="font-medium text-xs">{bottomName}</span>
                  <br />
                  <span className="font-mono text-[10px] opacity-80">{bottomColor.toUpperCase()}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footwear */}
        {footwearColor && (
          <div className="relative w-full max-w-xs">
            <div
              className="rounded-xl overflow-hidden shadow-inner"
              style={{
                height: config.blockSize * 0.4,
                backgroundColor: footwearColor,
              }}
            >
              <div
                className="absolute inset-0 flex items-center justify-center px-2 text-center"
                style={{ color: getTextColor(footwearColor) }}
              >
                <span className="font-medium text-xs">{footwearName}</span>
                <br />
                <span className="font-mono text-[9px] opacity-80">{footwearColor.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      {explanation && (
        <div
          className="p-4 rounded-xl text-center"
          style={{ backgroundColor: '#F0F4FF', border: '1px solid #E0E7FF' }}
        >
          <p className={cn(config.fontSize, 'text-fg leading-relaxed')}>{explanation}</p>
        </div>
      )}
    </div>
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

// Compact version for list views
export function CompactOutfitCard({
  outfit,
  onClick,
  className,
}: {
  outfit: {
    top: { color: string; name: string } | null;
    bottom: { color: string; name: string } | null;
    layer: { color: string; name: string } | null;
    footwear: { color: string; name: string } | null;
    score: number;
    explanation: string;
  };
  onClick?: () => void;
  className?: string;
}) {
  const getTextColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group bg-canvas-elevated border border-border rounded-xl p-4 transition-all duration-200',
        'hover:shadow-md hover:border-brand/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        onClick && 'cursor-pointer',
        className
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-fg-muted">Match Score</span>
        <span
          className="font-bold tabular-nums"
          style={{ color: outfit.score >= 85 ? '#059669' : outfit.score >= 70 ? '#D97706' : '#DC2626' }}
        >
          {outfit.score}%
        </span>
      </div>

      <div className="flex items-end gap-2 mb-3">
        {outfit.layer && (
          <div className="flex-1 relative" style={{ maxWidth: 60 }}>
            <div
              className="rounded-t-xl"
              style={{
                height: 40,
                backgroundColor: outfit.layer.color,
              }}
            />
            <span className="text-[10px] text-center block mt-1 truncate" style={{ color: getTextColor(outfit.layer.color) }}>
              {outfit.layer.name}
            </span>
          </div>
        )}
        {outfit.top && (
          <div className="flex-1 relative" style={{ maxWidth: 80 }}>
            <div
              className="rounded-t-xl"
              style={{
                height: 60,
                backgroundColor: outfit.top.color,
              }}
            />
            <span className="text-[10px] text-center block mt-1 truncate" style={{ color: getTextColor(outfit.top.color) }}>
              {outfit.top.name}
            </span>
          </div>
        )}
        {outfit.bottom && (
          <div className="flex-1 relative" style={{ maxWidth: 80 }}>
            <div
              className="rounded-b-xl"
              style={{
                height: 60,
                backgroundColor: outfit.bottom.color,
              }}
            />
            <span className="text-[10px] text-center block mt-1 truncate" style={{ color: getTextColor(outfit.bottom.color) }}>
              {outfit.bottom.name}
            </span>
          </div>
        )}
        {outfit.footwear && (
          <div className="flex-1 relative" style={{ maxWidth: 60 }}>
            <div
              className="rounded-xl"
              style={{
                height: 30,
                backgroundColor: outfit.footwear.color,
              }}
            />
            <span className="text-[9px] text-center block mt-1 truncate" style={{ color: getTextColor(outfit.footwear.color) }}>
              {outfit.footwear.name}
            </span>
          </div>
        )}
      </div>

      <p className="text-sm text-fg-muted line-clamp-2">{outfit.explanation}</p>
    </button>
  );
}