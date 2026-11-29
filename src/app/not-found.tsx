import Link from 'next/link';
import { Sparkles, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas text-fg antialiased flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="text-left">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-brand transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <div className="space-y-6">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-brand" />
          </div>

          <div className="space-y-3">
            <h1 className="text-6xl font-bold text-fg">404</h1>
            <h2 className="text-2xl sm:text-3xl font-semibold text-fg">Page Not Found</h2>
            <p className="text-fg-muted max-w-sm mx-auto">
              Sorry, we couldn&apos;t find the page you&apos;re looking for.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand text-brand-fg hover:bg-brand-hover transition-colors font-medium w-full sm:w-auto">
              <Home className="w-5 h-5" />
              Go Home
            </Link>
            <Link href="/app/male" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken hover:border-border-strong transition-colors font-medium w-full sm:w-auto">
              <Sparkles className="w-5 h-5" />
              Launch App
            </Link>
          </div>

          <div className="pt-4 border-t border-border space-y-4">
            <p className="text-sm text-fg-muted">Or explore:</p>
            <nav className="flex flex-wrap items-center justify-center gap-3 text-sm" aria-label="Helpful links">
              <Link href="/colors-for-skin-tone/honey" className="text-fg-muted hover:text-brand transition-colors">Color Palettes</Link>
              <span className="text-fg-subtle">·</span>
              <Link href="/outfits/date-night" className="text-fg-muted hover:text-brand transition-colors">Occasion Outfits</Link>
              <span className="text-fg-subtle">·</span>
              <Link href="/about" className="text-fg-muted hover:text-brand transition-colors">About DeepColor</Link>
            </nav>
          </div>
        </div>

        <footer className="pt-8 text-sm text-fg-muted">
          <p>© 2026 Saif Sayyad. All rights reserved.</p>
          <p className="mt-1">Made with precision in Pune, India. 🇮🇳</p>
        </footer>
      </div>
    </div>
  );
}