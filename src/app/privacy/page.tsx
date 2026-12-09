import { Metadata } from 'next';
import Link from 'next/link';
import { Sparkles, Shield, Database, Eye, Download, Trash2, Globe, Smartphone } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy — DeepColor',
  description: 'DeepColor privacy policy: 100% local processing, zero backend, no tracking. Your data never leaves your device.',
  openGraph: {
    title: 'Privacy Policy — DeepColor',
    description: '100% private AI fashion styling. No server, no tracking, no data collection.',
    type: 'website',
  },
};

export default function PrivacyPage() {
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
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-brand/10 flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8 text-brand" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-fg">Privacy Policy</h1>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              DeepColor is built on a simple principle: <strong className="text-fg">your data never leaves your device.</strong>
              No servers, no tracking, no accounts required. Ever.
            </p>
          </div>

          <article className="prose prose-invert max-w-none space-y-8" role="article">
            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand" /> 1. Zero Backend Architecture
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                DeepColor runs entirely in your browser using WebAssembly (WASM) and WebGPU.
                There is <strong>no backend server</strong>, no database, no API endpoints, and no cloud infrastructure.
                All AI inference, color analysis, wardrobe management, and outfit generation happen locally on your device.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Database className="w-6 h-6 text-brand" /> 2. Local-First Data Storage
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                All your data is stored in your browser using <strong>IndexedDB</strong> (with localStorage fallback):
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li><strong>Profile data:</strong> Name, email, phone (optional), gender preference, preferences</li>
                <li><strong>Skin analyses:</strong> Results, confidence scores, processing metadata, image data (if saved)</li>
                <li><strong>Wardrobe items:</strong> Uploaded garment photos, extracted colors, categories, tags</li>
                <li><strong>Telemetry:</strong> Local performance metrics (model load time, inference time, backend used)</li>
                <li><strong>Preferences:</strong> Theme, language, reduce motion, auto-save, camera settings</li>
              </ul>
              <p className="text-fg-muted mt-4">
                This data <strong>never leaves your browser</strong>. We cannot access it, and neither can anyone else.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Eye className="w-6 h-6 text-brand" /> 3. No Tracking, No Analytics, No Cookies
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                DeepColor does not use:
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li>Cookies or localStorage for tracking</li>
                <li>Google Analytics, Vercel Analytics, or any third-party analytics</li>
                <li>Fingerprinting, pixels, beacons, or any identification technology</li>
                <li>Session recording or heatmaps</li>
                <li>Any form of user behavior tracking</li>
              </ul>
              <p className="text-fg-muted mt-4">
                The only network requests made are for initial asset loading (HTML, CSS, JS, model file)
                and optional Service Worker updates. Zero telemetry is sent to any server.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Download className="w-6 h-6 text-brand" /> 4. You Own Your Data — Full Export & Delete
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                You have complete control over your data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li><strong>Export:</strong> One-click JSON export of all profiles, analyses, wardrobe, and telemetry</li>
                <li><strong>Delete per profile:</strong> Remove all data for a specific profile</li>
                <li><strong>Delete all:</strong> Nuclear option — wipe everything from your browser</li>
                <li><strong>No account deletion needed:</strong> Since there is no account, clearing browser data removes everything</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Smartphone className="w-6 h-6 text-brand" /> 5. Camera & Photo Handling
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                <strong>Photos never leave your device.</strong> When you take or upload a photo:
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li>Image is processed entirely in-browser via Canvas API and WebAssembly</li>
                <li>Face detection runs locally via MediaPipe/Transformers.js</li>
                <li>Skin pixel sampling and classification happen in WebGPU/WASM</li>
                <li>Original image is only stored locally if you explicitly save it to your wardrobe or history</li>
                <li>You can delete any saved image at any time</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Globe className="w-6 h-6 text-brand" /> 6. Offline-First & PWA
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                DeepColor is a Progressive Web App (PWA). After your first visit:
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li>The AI model (~2MB INT8 ONNX) is cached via Service Worker</li>
                <li>All assets (HTML, CSS, JS, icons, samples) are cached</li>
                <li>Works completely offline — no internet required for any feature</li>
                <li>Installable on mobile (Add to Home Screen) and desktop</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand" /> 7. Security
              </h2>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li>Content Security Policy (CSP) headers via static hosting config</li>
                <li>No external scripts, fonts, or resources (self-hosted only)</li>
                <li>All user inputs validated and sanitized</li>
                <li>No eval(), no dynamic code execution</li>
                <li>HTTPS enforced via hosting platform (Vercel/Netlify/Cloudflare Pages)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Database className="w-6 h-6 text-brand" /> 8. Data Retention
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                Data persists in your browser until you:
              </p>
              <ul className="list-disc list-inside space-y-2 text-fg-muted mt-4 pl-4">
                <li>Manually delete it via the app export/delete controls</li>
                <li>Clear your browser data/site data for deepcolor.app</li>
                <li>Uninstall the PWA (clears all associated storage)</li>
              </ul>
              <p className="text-fg-muted mt-4">
                There is no automatic expiration — your data stays as long as you want it.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand" /> 9. Children&apos;s Privacy
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                DeepColor is not directed at children under 13. Since we collect no data and have no server,
                there is no mechanism for children&apos;s data to be collected or transmitted.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand" /> 10. Changes to This Policy
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                Any changes will be posted on this page with an updated date.
                Since DeepColor has no backend and no user accounts,
                we cannot notify you via email — please check this page periodically.
              </p>
            </section>

            <section className="border-t border-border pt-8">
              <h2 className="text-2xl font-semibold text-fg flex items-center gap-2">
                <Shield className="w-6 h-6 text-brand" /> Contact
              </h2>
              <p className="text-fg-muted mt-2 leading-relaxed">
                Questions about this policy or DeepColor&apos;s privacy architecture?
                <br />
                <strong>Saif Sayyad</strong> — <a href="mailto:saif@deepcolor.app" className="text-brand hover:underline">saif@deepcolor.app</a>
                <br />
                G.H. Raisoni College of Engineering & Management, Pune, India
              </p>
              <p className="text-sm text-fg-subtle mt-4">
                Last updated: November 2026
              </p>
            </section>
          </article>

          <div className="text-center pt-8 border-t border-border">
            <Link href="/app/male" className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-brand text-brand-fg hover:bg-brand-hover transition-colors font-semibold text-lg">
              <Sparkles className="w-6 h-6" />
              Try DeepColor Free
            </Link>
          </div>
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