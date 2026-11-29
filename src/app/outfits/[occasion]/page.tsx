import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Calendar, Shirt, Sparkles } from 'lucide-react';
import { OCCASIONS, Occasion } from '@/types';
import { OccasionOutfitClient } from './OccasionOutfitClient';
import { OCCASION_LABELS, OCCASION_DESCRIPTIONS } from './constants';

interface PageProps {
  params: Promise<{ occasion: string }>;
}

export async function generateStaticParams() {
  return [
    { occasion: 'college-fit' }, { occasion: 'placement-interview' }, { occasion: 'date-night' },
    { occasion: 'shaadi-festive' }, { occasion: 'party-night-out' }, { occasion: 'navratri' },
    { occasion: 'diwali' }, { occasion: 'holi' }, { occasion: 'eid' }, { occasion: 'karwa-chauth' },
    { occasion: 'pongal' }, { occasion: 'onam' },
  ];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { occasion } = await params;
  const label = OCCASION_LABELS[occasion] || occasion;
  const description = OCCASION_DESCRIPTIONS[occasion] || '';

  return {
    title: `${label} Outfit Guide | DeepColor`,
    description: `${description} Get color recommendations, styling tips, and complete outfit formulas for ${label.toLowerCase()}.`,
    openGraph: {
      title: `${label} Outfit Guide | DeepColor`,
      description: `${description} Get color recommendations and styling tips.`,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${label} Outfit Guide | DeepColor`,
      description: `${description}`,
    },
  };
}

export default async function OccasionOutfitPage({ params }: PageProps) {
  const { occasion } = await params;
  const label = OCCASION_LABELS[occasion] || occasion;
  const description = OCCASION_DESCRIPTIONS[occasion] || '';

  // Get occasion config from types
  const config = OCCASIONS[occasion as Occasion];
  const tips = config?.styleGuidelines || [];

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
              <li><Link href="/app/male" className="hover:text-brand transition-colors">Occasion Outfits</Link></li>
              <li><ChevronRight className="w-4 h-4" /></li>
              <li aria-current="page" className="text-fg font-medium">{label}</li>
            </ol>
          </nav>

          {/* Hero Section */}
          <section className="mb-16" aria-labelledby="occasion-title">
            <div className="text-center space-y-6 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 text-brand text-sm font-medium">
                <Calendar className="w-4 h-4" />
                <span>{label}</span>
              </div>
              <h1 id="occasion-title" className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-fg">
                {label} Outfit Guide
              </h1>
              <p className="text-lg text-fg-muted max-w-2xl mx-auto">{description}</p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link href="/app/male?tab=occasion" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand text-brand-fg hover:bg-brand-hover transition-colors font-medium">
                  <Sparkles className="w-5 h-5" />
                  Generate My Outfits
                </Link>
                <Link href="#styling-tips" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken transition-colors font-medium">
                  View Styling Tips
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* Client component for interactive content */}
          <OccasionOutfitClient
            occasion={occasion}
            label={label}
            description={description}
            config={config}
            tips={tips}
          />

          {/* CTA */}
          <section className="text-center mt-16" aria-labelledby="cta-title">
            <h2 id="cta-title" className="sr-only">Call to Action</h2>
            <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-2xl bg-brand text-brand-fg">
              <h3 className="text-2xl sm:text-3xl font-bold mb-4">Generate Your Personal {label} Outfits</h3>
              <p className="text-brand-fg/80 mb-6">Upload your wardrobe, get your skin tone analyzed, and let DeepColor generate the perfect outfits for {label.toLowerCase()} — ranked by harmony score and filtered for your unique coloring.</p>
              <Link href="/app/male?tab=occasion" className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-brand-fg text-brand hover:bg-brand-fg/90 transition-colors font-semibold text-lg">
                <Sparkles className="w-6 h-6" />
                Generate Outfits Now
              </Link>
            </div>
          </section>

          {/* Related Occasions */}
          <section className="mt-16 mb-8" aria-labelledby="related-title">
            <h2 id="related-title" className="text-3xl font-bold text-fg mb-6">Explore Other Occasions</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(OCCASION_LABELS)
                .filter(([key]) => key !== occasion)
                .slice(0, 8)
                .map(([key, label]) => (
                  <Link
                    key={key}
                    href={`/outfits/${key}`}
                    className="p-6 rounded-xl bg-canvas-elevated border border-border hover:border-brand hover:shadow-lg transition-all group text-center"
                  >
                    <div className="w-12 h-12 rounded-lg mx-auto mb-4 bg-brand/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Calendar className="w-6 h-6 text-brand" />
                    </div>
                    <h3 className="text-lg font-semibold text-fg">{label}</h3>
                  </Link>
                ))}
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