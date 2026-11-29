import { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About DeepColor — AI Fashion Stylist Research & Team',
  description: 'Learn about DeepColor: IEEE-published research, the team behind it, our mission for 100% private AI fashion styling, and the color science powering the platform.',
  openGraph: {
    title: 'About DeepColor — AI Fashion Stylist Research & Team',
    description: 'IEEE-published research, the team, and our mission for 100% private AI fashion styling.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About DeepColor',
    description: 'IEEE-published research, the team, and our mission for 100% private AI fashion styling.',
  },
};

export default function AboutPage() {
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
            <Link href="/app/male" className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium bg-brand text-brand-fg hover:bg-brand-hover transition-colors">
              <Sparkles className="w-4 h-4" />
              Launch App
            </Link>
          </div>
        </nav>
      </header>

      <main className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-fg">
            About <span className="text-brand">DeepColor</span>
          </h1>
          <p className="text-lg sm:text-xl text-fg-muted max-w-3xl mx-auto">
            An AI Fashion Stylist & Wardrobe Color-Matching platform built on peer-reviewed research.
            100% private. Zero backend. Runs entirely in your browser via WebGPU/WASM.
          </p>
          <Link href="/app/male" className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-brand text-brand-fg hover:bg-brand-hover transition-colors font-semibold text-lg">
            <Sparkles className="w-6 h-6" />
            Try DeepColor Free
          </Link>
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