'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight, Palette, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TONE_LABELS } from './constants';

interface SkinTonePaletteClientProps {
  tone: string;
  label: string;
  isDepth: boolean;
  palette: {
    glow: string[];
    avoid: string[];
    primary: string[];
    secondary: string[];
  };
  relatedTones: string[];
}

export function SkinTonePaletteClient({ tone, label, isDepth, palette, relatedTones }: SkinTonePaletteClientProps) {
  return (
    <>
      {/* Color Palette */}
      <section id="palette" className="mb-16" aria-labelledby="palette-title">
        <h2 id="palette-title" className="sr-only">Color Palette</h2>

        {/* Glow Colors */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-fg mb-6 flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-success" />
            Colors That Make You Glow (Wear These)
          </h3>
          <p className="text-fg-muted mb-6 max-w-2xl">
            These colors harmonize with your {isDepth ? 'skin depth' : 'undertone'}, enhancing your natural radiance and making your complexion appear brighter and more vibrant.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {palette.glow.map((color, idx) => (
              <article key={idx} className="group relative rounded-xl overflow-hidden border border-border bg-canvas-elevated transition-all hover:shadow-lg">
                <div className="aspect-square" style={{ backgroundColor: color }} />
                <div className="p-4 space-y-2">
                  <div className="font-mono text-sm font-medium text-fg">{color.toUpperCase()}</div>
                  <div className="text-xs text-fg-muted">Glow Color</div>
                  <button
                    className="absolute bottom-3 right-3 p-2 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => navigator.clipboard.writeText(color)}
                    aria-label={`Copy ${color}`}
                  >
                    📋
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Avoid Colors */}
        <div className="mb-12">
          <h3 className="text-2xl font-bold text-fg mb-6 flex items-center gap-3">
            <Palette className="w-6 h-6 text-error" />
            Colors That Wash You Out (Avoid These)
          </h3>
          <p className="text-fg-muted mb-6 max-w-2xl">
            These colors clash with your {isDepth ? 'skin depth' : 'undertone'}, emphasizing shadows, dulling your complexion, and making you appear tired or washed out.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {palette.avoid.map((color, idx) => (
              <article key={idx} className="group relative rounded-xl overflow-hidden border border-border bg-canvas-elevated transition-all hover:shadow-lg opacity-75">
                <div className="aspect-square" style={{ backgroundColor: color }} />
                <div className="p-4 space-y-2">
                  <div className="font-mono text-sm font-medium text-fg">{color.toUpperCase()}</div>
                  <div className="text-xs text-fg-muted">Avoid Color</div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Primary & Secondary */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div>
            <h3 className="text-xl font-semibold text-fg mb-4">Primary Colors</h3>
            <div className="flex flex-wrap gap-3">
              {palette.primary.map((color, idx) => (
                <div key={idx} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border border-border" style={{ backgroundColor: color }} title={color} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-fg mb-4">Secondary Colors</h3>
            <div className="flex flex-wrap gap-3">
              {palette.secondary.map((color, idx) => (
                <div key={idx} className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border border-border" style={{ backgroundColor: color }} title={color} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Styling Tips */}
      <section className="mb-16" aria-labelledby="tips-title">
        <h2 id="tips-title" className="text-3xl font-bold text-fg mb-6">Styling Tips for {label}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StylingTipCard
            title="Metals & Jewelry"
            content={getMetalsAdvice(tone, isDepth)}
          />
          <StylingTipCard
            title="Neutrals That Work"
            content={getNeutralsAdvice(tone, isDepth)}
          />
          <StylingTipCard
            title="Seasonal Adaptation"
            content={getSeasonalAdvice(tone, isDepth)}
          />
        </div>
      </section>

      {/* Related Tones */}
      <section className="mb-16" aria-labelledby="related-title">
        <h2 id="related-title" className="text-3xl font-bold text-fg mb-6">
          Explore Other {isDepth ? 'Skin Depths' : 'Undertones'}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedTones.map((relatedTone) => (
            <Link
              key={relatedTone}
              href={`/colors-for-skin-tone/${relatedTone}`}
              className="p-6 rounded-xl bg-canvas-elevated border border-border hover:border-brand hover:shadow-lg transition-all group"
            >
              <div className="w-12 h-12 rounded-lg mx-auto mb-4 bg-brand/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Palette className="w-6 h-6 text-brand" />
              </div>
              <h3 className="text-lg font-semibold text-fg text-center">
                {TONE_LABELS[relatedTone]} {isDepth ? 'Depth' : 'Undertone'}
              </h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

function StylingTipCard({ title, content }: { title: string; content: string }) {
  return (
    <article className="p-6 rounded-xl bg-canvas-elevated border border-border">
      <h3 className="text-lg font-semibold text-fg mb-2">{title}</h3>
      <p className="text-fg-muted">{content}</p>
    </article>
  );
}

function getMetalsAdvice(tone: string, isDepth: boolean): string {
  if (isDepth) {
    if (tone === 'ivory' || tone === 'sand') {
      return 'Silver, white gold, and platinum complement lighter depths beautifully. Rose gold adds warmth.';
    } else if (tone === 'honey') {
      return 'Both gold and silver work! Yellow gold enhances your natural warmth.';
    } else {
      return 'Yellow gold, bronze, and copper harmonize perfectly with deeper warm tones.';
    }
  } else {
    if (tone === 'cool') {
      return 'Silver, white gold, platinum, and cool-toned gemstones (diamond, sapphire, amethyst).';
    } else if (tone === 'warm') {
      return 'Yellow gold, rose gold, bronze, copper, and warm gemstones (citrine, amber, ruby).';
    } else if (tone === 'neutral') {
      return 'Both silver and gold work beautifully. Mix metals freely!';
    } else {
      return 'Yellow gold, bronze, and antique gold enhance olive\'s unique green-gray warmth.';
    }
  }
}

function getNeutralsAdvice(tone: string, isDepth: boolean): string {
  if (isDepth) {
    if (tone === 'ivory') {
      return 'Pure white, soft ivory, light gray, navy, charcoal.';
    } else if (tone === 'sand') {
      return 'Cream, camel, taupe, soft white, medium gray, navy.';
    } else if (tone === 'honey') {
      return 'Camel, warm beige, olive, chocolate brown, cream, navy.';
    } else if (tone === 'caramel') {
      return 'Rich camel, chocolate, olive, charcoal, cream, warm white.';
    } else {
      return 'Deep charcoal, espresso, black, cream, rich camel, olive.';
    }
  } else {
    if (tone === 'cool') {
      return 'Pure white, charcoal, navy, true black, cool gray.';
    } else if (tone === 'warm') {
      return 'Cream, camel, warm white, chocolate, olive, bronze.';
    } else if (tone === 'neutral') {
      return 'Both cool and warm neutrals work: white, cream, gray, navy, camel.';
    } else {
      return 'Olive, charcoal, cream, warm white, chocolate, bronze.';
    }
  }
}

function getSeasonalAdvice(tone: string, isDepth: boolean): string {
  if (isDepth) {
    return 'Lighter depths (Ivory, Sand) shine in spring/summer pastels. Deeper depths (Caramel, Espresso) excel in autumn/winter jewel tones.';
  } else {
    if (tone === 'cool') {
      return 'Spring: Pastel pinks, lavenders. Summer: Bright blues, cool pinks. Autumn: Jewel tones (emerald, ruby). Winter: True reds, icy blues.';
    } else if (tone === 'warm') {
      return 'Spring: Peach, coral, mint. Summer: Golden yellow, turquoise. Autumn: Rust, mustard, olive. Winter: Warm red, bronze.';
    } else if (tone === 'neutral') {
      return 'Adaptable year-round. Lean cool in spring/summer, warm in autumn/winter.';
    } else {
      return 'Spring: Sage, warm pastels. Summer: Terracotta, golden yellow. Autumn: Rust, mustard, deep olive. Winter: Bronze, warm burgundy.';
    }
  }
}