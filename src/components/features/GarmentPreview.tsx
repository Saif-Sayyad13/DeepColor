'use client';

import { useState } from 'react';
import { Shirt, Footprints, Layers, Scissors, Sun, Moon, ExternalLink, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export interface GarmentPreviewData {
  name: string;
  hex: string;
  colorName: string;
  category: 'top' | 'bottom' | 'layer' | 'footwear';
  fabric?: string;
  imageUrl?: string;
}

const CATEGORY_ICON = { top: Shirt, bottom: Scissors, layer: Layers, footwear: Footprints } as const;

const CATEGORY_LABEL: Record<GarmentPreviewData['category'], string> = {
  top: 'Top / Shirt',
  bottom: 'Pant / Bottom',
  layer: 'Layer',
  footwear: 'Footwear',
};

/** Rough perceived-lightness (0-255) to pick readable foreground text on any hex */
function fgFor(hex: string): string {
  const m = hex.replace('#', '');
  const n = m.length === 3 ? m.split('').map((c) => c + c).join('') : m;
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#1A1A1A' : '#FAFAFA';
}

function searchUrls(name: string, color: string) {
  const q = encodeURIComponent(`${color} ${name}`);
  return [
    { label: 'Myntra', href: `https://www.myntra.com/${q.replace(/%20/g, '-')}` },
    { label: 'Ajio', href: `https://www.ajio.com/search/?text=${q}` },
    { label: 'Google Images', href: `https://www.google.com/search?tbm=isch&q=${q}` },
  ];
}

export function GarmentPreview({ garment, compact }: { garment: GarmentPreviewData; compact?: boolean }) {
  const [daylight, setDaylight] = useState(true);
  const fg = fgFor(garment.hex);
  const Icon = CATEGORY_ICON[garment.category];
  const links = searchUrls(garment.name, garment.colorName);

  return (
    <div
      className="rounded-xl overflow-hidden border shadow-sm transition-colors"
      style={{ borderColor: 'var(--border)' }}
      role="group"
      aria-label={`Preview of ${garment.colorName} ${garment.name}`}
    >
      {/* Color / gradient card */}
      <div
        className="relative flex items-center justify-center transition-all duration-300"
        style={{
          aspectRatio: compact ? '16 / 9' : '4 / 3',
          background: daylight
            ? `linear-gradient(160deg, ${garment.hex} 55%, ${garment.hex}CC 100%)`
            : `linear-gradient(160deg, ${garment.hex} 35%, #1A1A2E 130%)`,
          filter: daylight ? 'saturate(1) brightness(1)' : 'saturate(0.85) brightness(0.82)',
        }}
      >
        {garment.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={garment.imageUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover mix-blend-luminosity opacity-35"
          />
        )}
        <Icon
          size={compact ? 28 : 44}
          strokeWidth={1.5}
          style={{ color: fg, opacity: 0.85 }}
          aria-hidden="true"
        />
        {/* Lighting preview toggle */}
        <button
          type="button"
          onClick={() => setDaylight((d) => !d)}
          className="absolute top-2 right-2 rounded-full p-1.5 backdrop-blur-sm border transition-colors"
          style={{ background: 'rgba(255,255,255,0.25)', borderColor: 'rgba(255,255,255,0.3)', color: fg }}
          aria-pressed={!daylight}
          aria-label={daylight ? 'Preview under evening light' : 'Preview under daylight'}
          title={daylight ? 'Evening light' : 'Daylight'}
        >
          {daylight ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
        </button>
      </div>

      {/* Details */}
      <div className="p-3 space-y-2" style={{ background: 'var(--canvas-elevated)' }}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium truncate" style={{ color: 'var(--fg)' }}>
            {garment.name}
          </span>
          <span className="font-mono text-xs" style={{ color: 'var(--fg-muted)' }}>
            {garment.hex.toUpperCase()}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="text-xs">
            {CATEGORY_LABEL[garment.category]}
          </Badge>
          <Badge variant="outline" className="text-xs gap-1">
            <Scissors size={10} aria-hidden="true" />
            {garment.fabric || 'Cotton blend'}
          </Badge>
          <span
            className="inline-block w-4 h-4 rounded-full border"
            style={{ background: garment.hex, borderColor: 'var(--border-strong)' }}
            aria-hidden="true"
          />
        </div>
        {/* Store search links */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Search size={12} className="self-center" style={{ color: 'var(--fg-subtle)' }} aria-hidden="true" />
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs rounded-md px-2 py-1 border transition-colors hover:opacity-80"
              style={{ color: 'var(--brand)', borderColor: 'var(--border)', background: 'var(--brand-muted)' }}
            >
              {l.label}
              <ExternalLink size={10} aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
