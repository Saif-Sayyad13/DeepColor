import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Palette, Sparkles } from 'lucide-react';
import { SKIN_TONE_PALETTES, SkinDepth, Undertone } from '@/lib/constants';
// import { SkinTonePaletteClient } from './SkinTonePaletteClient';
import { TONE_LABELS, TONE_DESCRIPTIONS, getToneCategory } from './constants';

interface PageProps {
  params: Promise<{ tone: string }>;
}

export async function generateStaticParams() {
  return [
    { tone: 'ivory' }, { tone: 'sand' }, { tone: 'honey' }, { tone: 'caramel' }, { tone: 'espresso' },
    { tone: 'cool' }, { tone: 'warm' }, { tone: 'neutral' }, { tone: 'olive' },
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tone } = await params;
  const label = TONE_LABELS[tone] || tone;
  const category = getToneCategory(tone);
  const isDepth = category === 'depth';

  return {
    title: `${label} ${isDepth ? 'Skin Depth' : 'Undertone'} Color Palette | DeepColor`,
    description: `Discover the best colors for ${label.toLowerCase()} ${isDepth ? 'skin depth' : 'undertone'}. Get 10+ glow colors, 6 avoid colors, and styling tips tailored to your ${isDepth ? 'depth' : 'undertone'}.`,
    openGraph: {
      title: `${label} ${isDepth ? 'Skin Depth' : 'Undertone'} Color Palette | DeepColor`,
      description: `Discover the best colors for ${label.toLowerCase()} ${isDepth ? 'skin depth' : 'undertone'}. Get 10+ glow colors, 6 avoid colors, and styling tips.`,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${label} ${isDepth ? 'Skin Depth' : 'Undertone'} Color Palette | DeepColor`,
      description: `Discover the best colors for ${label.toLowerCase()} ${isDepth ? 'skin depth' : 'undertone'}.`,
    },
  };
}

export default async function SkinTonePalettePage({ params }: PageProps) {
  const { tone } = await params;
  const label = TONE_LABELS[tone] || tone;
  const description = TONE_DESCRIPTIONS[tone] || '';
  const category = getToneCategory(tone);
  const isDepth = category === 'depth';

  // Get palette from constants
  const paletteKey = isDepth ? `depth-${tone}` : `undertone-${tone}`;
  const palette = SKIN_TONE_PALETTES[paletteKey as keyof typeof SKIN_TONE_PALETTES];

  // Get related tones for cross-linking
  const relatedTones = isDepth
    ? ['ivory', 'sand', 'honey', 'caramel', 'espresso'].filter(t => t !== tone)
    : ['cool', 'warm', 'neutral', 'olive'].filter(t => t !== tone);

  return (
    <div className="min-h-screen bg-canvas text-fg antialiased">
      <header className="fixed top-0 left-0 right-0 z-50 bg-canvas-elevated/80 backdrop-blur-sm border-b border-border">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2" aria-label="DeepColor Home">
              <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brand-fg" />
              </div>
              <span className="text-xl font-semibold text-fg">DeepColor</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link href="/app/male" className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-brand text-brand-fg hover:bg-brand-hover transition-colors">
                <Sparkles className="w-4 h-4" />
                Launch App
              </Link>
            </div>
          </div>
        </nav>
      </header>

      <main className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav className="mb-8" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm text-fg-muted">
              <li><Link href="/" className="hover:text-brand transition-colors">Home</Link></li>
              <li><ChevronRight className="w-4 h-4" /></li>
              <li><Link href="#features" className="hover:text-brand transition-colors">Features</Link></li>
              <li><ChevronRight className="w-4 h-4" /></li>
              <li><Link href="/app/male" className="hover:text-brand transition-colors">Skin Analysis</Link></li>
              <li><ChevronRight className="w-4 h-4" /></li>
              <li aria-current="page" className="text-fg font-medium">{label} {isDepth ? 'Skin Depth' : 'Undertone'}</li>
            </ol>
          </nav>

          {/* Hero Section */}
          <section className="mb-16" aria-labelledby="tone-title">
            <div className="text-center space-y-6 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 text-brand text-sm font-medium">
                <Palette className="w-4 h-4" />
                <span>{label} {isDepth ? 'Skin Depth' : 'Undertone'}</span>
              </div>
              <h1 id="tone-title" className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-fg">
                {label} {isDepth ? 'Skin Depth' : 'Undertone'} Color Guide
              </h1>
              <p className="text-lg text-fg-muted max-w-2xl mx-auto">{description}</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/app/male" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand text-brand-fg hover:bg-brand-hover transition-colors font-medium">
                  <Sparkles className="w-5 h-5" />
                  Analyze Your Skin Tone
                </Link>
                <Link href="#palette" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken transition-colors font-medium">
                  View Color Palette
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Client component for interactive palette */}
          {/* {palette && (
            <SkinTonePaletteClient
              tone={tone}
              label={label}
              isDepth={isDepth}
              palette={palette}
              relatedTones={relatedTones}
            />
          )} */}

          {/* CTA */}
          <section className="text-center mt-16" aria-labelledby="cta-title">
            <h2 id="cta-title" className="sr-only">Call to Action</h2>
            <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-2xl bg-brand text-brand-fg">
              <h3 className="text-2xl sm:text-3xl font-bold mb-4">Ready to Discover Your Exact Palette?</h3>
              <p className="text-brand-fg/80 mb-6">Upload a selfie and get your personalized color analysis with 10+ glow colors, 6 avoid colors, and occasion-perfect outfit recommendations — all running locally in your browser.</p>
              <Link href="/app/male" className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-brand-fg text-brand hover:bg-brand-fg/90 transition-colors font-semibold text-lg">
                <Sparkles className="w-6 h-6" />
                Start Your Free Analysis
              </Link>
            </div>
          </section>
        </div>
      </main>

      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border bg-canvas-sunken/50" role="contentinfo">
        <div className="max-w-7xl mx-auto text-center text-sm text-fg-muted">
          <p>© 2026 Saif Sayyad. All rights reserved.</p>
          <p className="mt-1">Made with precision in Pune, India. 🇮🇳</p>
        </div>
      </footer>
    </div>
  );
}