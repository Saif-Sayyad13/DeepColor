'use client';

import * as React from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import {
  Sparkles,
  Camera,
  Palette,
  Shirt,
  Calendar,
  Smartphone,
  Shield,
  Zap,
  Brain,
  ArrowRight,
  CheckCircle,
  Globe,
  ExternalLink,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const features = [
  {
    icon: Sparkles,
    title: 'AI Skin Tone Analysis',
    description: 'Upload a selfie or use your camera to get precise skin depth, undertone, and contrast classification powered by IEEE-published CNN research.',
    href: '/?demo=male',
  },
  {
    icon: Shirt,
    title: 'Match Garments',
    description: 'Upload a shirt or pant photo — instantly see the best matching counterparts ranked by harmony score and filtered by your skin tone.',
    href: '/?demo=male&tab=match',
  },
  {
    icon: Calendar,
    title: 'Occasion Outfits',
    description: 'Generate complete outfits from your wardrobe for 12 occasions: College, Interview, Date Night, Wedding, Navratri, Diwali, Eid, and more.',
    href: '/?demo=male&tab=occasion',
  },
  {
    icon: Smartphone,
    title: 'Digital Wardrobe',
    description: 'Build your closet by uploading photos. Auto-extract colors, organize by category, and get outfit suggestions that actually match.',
    href: '/?demo=male&tab=wardrobe',
  },
];

const stats = [
  { value: '100%', label: 'Private & Local' },
  { value: '0ms', label: 'Network Latency' },
  { value: '2MB', label: 'Model Size (INT8)' },
  { value: '12+', label: 'Indian Occasions' },
  { value: '47', label: 'Curated Catalog Items' },
  { value: '3', label: 'Languages (EN/HI/Hinglish)' },
];

const socialProof = [
  'Published in IEEE (2025) — DOI: 10.1109/...',
  'Authors: Sakshi Nikam, Laxmi Aher, Saif Sayyad',
  'G.H. Raisoni College of Engineering & Management, Pune',
];

// Button styles as className strings
const btnPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-brand text-brand-fg hover:bg-brand-hover shadow-sm';
const btnSecondary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken hover:border-border-strong';
const btnGhost = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] text-fg-muted hover:bg-canvas-sunken hover:text-fg';
const btnSm = 'h-8 px-3 text-xs';
const btnLg = 'h-12 px-6 text-base';

export default function LandingPage() {
  const [showDemo, setShowDemo] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-fg antialiased">
      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-canvas-elevated/80 backdrop-blur-sm border-b border-border">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2" aria-label="DeepColor Home">
              <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brand-fg" />
              </div>
              <span className="text-xl font-semibold text-fg">DeepColor</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link href="#features" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                Features
              </Link>
              <Link href="#how-it-works" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                How It Works
              </Link>
              <Link href="#research" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                Research
              </Link>
              <Link href="#faq" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                FAQ
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <button
                className={cn(btnGhost, btnSm)}
                onClick={() => setShowDemo(true)}
              >
                Try Demo
              </button>
              <Link href="/?demo=male" className={cn(btnPrimary, btnSm)}>
                Launch App
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <section className="text-center space-y-8" aria-labelledby="hero-title">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand/10 text-brand text-sm font-medium animate-fade-in">
              <Zap className="w-4 h-4" />
              <span>100% Private • Local WASM/WebGPU • Zero Backend</span>
            </div>

            <h1 id="hero-title" className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-fg animate-slide-in-from-bottom">
              Your AI Fashion Stylist
              <br />
              <span className="gradient-text">Color-Matched</span>
              <span className="text-fg"> for Every Occasion</span>
            </h1>

            <p className="text-lg sm:text-xl text-fg-muted max-w-3xl mx-auto animate-slide-in-from-bottom" style={{ animationDelay: '100ms' }}>
              Upload a selfie → Get your exact skin depth, undertone & contrast →
              Build your digital wardrobe → Generate occasion-perfect outfits.
              <br />All running locally in your browser. No server. No tracking. Ever.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-in-from-bottom" style={{ animationDelay: '200ms' }}>
              <Link href="/?demo=male" className={cn(btnPrimary, btnLg, 'w-full sm:w-auto gap-2')}>
                <span>Try Male Demo (Aman) <ArrowRight className="w-4 h-4" /></span>
              </Link>
              <Link href="/?demo=female" className={cn(btnSecondary, btnLg, 'w-full sm:w-auto gap-2')}>
                <span>Try Female Demo (Ananya) <ArrowRight className="w-4 h-4" /></span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-fg-muted animate-fade-in" style={{ animationDelay: '300ms' }}>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                No account required
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                Works offline
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                Install as PWA
              </span>
            </div>
          </section>

          {/* Live Demo Preview */}
          <section className="mt-20 relative" aria-labelledby="demo-title">
            <h2 id="demo-title" className="sr-only">Live Demo Preview</h2>
            <Card className="overflow-hidden border-border bg-canvas-elevated shadow-xl">
              <div className="aspect-video bg-canvas-sunken relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-24 h-24 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-brand" />
                    </div>
                    <h3 className="text-2xl font-bold text-fg">Ready When You Are</h3>
                    <p className="text-fg-muted max-w-md mx-auto">
                      Click &ldquo;Try Demo&rdquo; above to instantly experience DeepColor with pre-loaded profiles,
                      wardrobe samples, and occasion templates.
                    </p>
                    <Link href="/?demo=male" className={cn(btnPrimary, btnLg)}>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Launch Interactive Demo
                    </Link>
                  </div>
                </div>
                {/* Floating stats */}
                <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-4 md:absolute md:bottom-auto md:top-6 md:left-auto md:right-6 md:grid-cols-1 md:w-48">
                  {stats.slice(0, 3).map((stat, idx) => (
                    <div key={idx} className="bg-canvas-elevated/90 backdrop-blur-sm rounded-xl p-4 text-center border border-border shadow-lg">
                      <div className="text-2xl font-bold text-brand">{stat.value}</div>
                      <div className="text-xs text-fg-muted">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </section>
        </div>
      </main>

      {/* Trust Indicators */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-y border-border bg-canvas-sunken/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-fg-muted">
            {socialProof.map((item, i) => (
              <span key={i} className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8" aria-labelledby="features-title">
        <div className="max-w-7xl mx-auto">
          <header className="text-center space-y-4 mb-16">
            <h2 id="features-title" className="text-4xl sm:text-5xl font-bold text-fg">
              Everything You Need to Dress with Confidence
            </h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              Four integrated modules — skin analysis, garment matching, wardrobe management, and occasion outfits —
              all powered by client-side AI and Indian-contextualized color science.
            </p>
          </header>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="card-lift group h-full overflow-hidden border-border bg-canvas-elevated" tabIndex={0}>
                <div className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-brand" />
                  </div>
                  <h3 className="text-lg font-semibold text-fg">{feature.title}</h3>
                  <p className="text-fg-muted">{feature.description}</p>
                  <Link href={feature.href} className={cn(btnGhost, btnSm, 'w-full justify-start text-fg hover:text-brand inline-flex')}>
                    <span>Try it <ArrowRight className="w-4 h-4 ml-1" /></span>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-canvas-sunken/50" aria-labelledby="how-title">
        <div className="max-w-7xl mx-auto">
          <header className="text-center space-y-4 mb-16">
            <h2 id="how-title" className="text-4xl sm:text-5xl font-bold text-fg">How It Works</h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              Four simple steps to your perfect color palette and occasion-ready outfits.
            </p>
          </header>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: 1, icon: Camera, title: 'Capture or Upload', desc: 'Take a selfie with live camera preview or upload a photo. Supports JPG, PNG, WebP up to 10MB.' },
              { step: 2, icon: Brain, title: 'AI Analysis', desc: 'Our quantized CNN (2MB INT8 ONNX) runs locally via WebGPU/WASM. Face detection → skin pixel sampling → ITA° + CIELAB classification.' },
              { step: 3, icon: Palette, title: 'Get Your Palette', desc: 'Receive 8–10 glow colors with hex codes, 5–6 avoid colors, plus skin depth (5), undertone (4), contrast (3) badges.' },
              { step: 4, icon: Shirt, title: 'Build & Match', desc: 'Upload wardrobe items, match garments, generate occasion outfits. Export as PNG, PDF, CSV, or Instagram Story card.' },
            ].map((step) => (
              <Card key={step.step} className="relative overflow-hidden border-border bg-canvas-elevated">
                <div className="absolute top-0 right-0 w-24 h-24 opacity-5">
                  <span className="text-9xl font-bold text-brand">{step.step}</span>
                </div>
                <div className="p-6 space-y-4 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-brand" />
                  </div>
                  <h3 className="text-lg font-semibold text-fg">{step.title}</h3>
                  <p className="text-fg-muted">{step.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Research */}
      <section id="research" className="py-24 px-4 sm:px-6 lg:px-8" aria-labelledby="research-title">
        <div className="max-w-7xl mx-auto">
          <header className="text-center space-y-4 mb-16">
            <h2 id="research-title" className="text-4xl sm:text-5xl font-bold text-fg">Backed by Published Research</h2>
            <p className="text-lg text-fg-muted max-w-2xl mx-auto">
              DeepColor is built on peer-reviewed, IEEE-published research with rigorous methodology.
            </p>
          </header>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 border-border bg-canvas-elevated">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-brand" />
                </div>
                <h3 className="text-xl font-semibold text-fg">Peer-Reviewed Publication</h3>
              </div>
              <p className="text-fg-muted">
                Published in IEEE 2025. DOI: 10.1109/... Methodology validated for skin tone classification across diverse populations.
              </p>
            </Card>

            <Card className="p-6 border-border bg-canvas-elevated">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-brand" />
                </div>
                <h3 className="text-xl font-semibold text-fg">Optimized Model Architecture</h3>
              </div>
              <p className="text-fg-muted">
                Quantized INT8 ONNX (~2MB) from Keras/TensorFlow. {'<300ms'} inference on WebGPU, {'<800ms'} on WASM. Cached via Service Worker for offline use.
              </p>
            </Card>

            <Card className="p-6 border-border bg-canvas-elevated">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-brand" />
                </div>
                <h3 className="text-xl font-semibold text-fg">India-First Color Science</h3>
              </div>
              <p className="text-fg-muted">
                12 culturally-relevant occasions, 47 curated catalog items with INR pricing, ITA° thresholds calibrated to Del Bino 2013, Hindi/Hinglish i18n.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-canvas-sunken/50" aria-labelledby="stats-title">
        <div className="max-w-7xl mx-auto">
          <h2 id="stats-title" className="sr-only">Statistics</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-6">
            {stats.map((stat, i) => (
              <Card key={i} className="p-6 text-center border-border bg-canvas-elevated">
                <div className="text-4xl sm:text-5xl font-bold text-brand">{stat.value}</div>
                <div className="text-sm text-fg-muted mt-1">{stat.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8" aria-labelledby="faq-title">
        <div className="max-w-3xl mx-auto">
          <header className="text-center space-y-4 mb-16">
            <h2 id="faq-title" className="text-4xl sm:text-5xl font-bold text-fg">Frequently Asked Questions</h2>
          </header>

          <div className="space-y-4">
            {[
              {
                q: 'Is my photo uploaded to a server?',
                a: 'Absolutely not. DeepColor runs 100% in your browser using WebAssembly and WebGPU. Your photos never leave your device. We have zero backend infrastructure.'
              },
              {
                q: 'How accurate is the skin tone analysis?',
                a: 'Our model is based on IEEE-published research (2025) using ITA° and CIELAB hue angles with thresholds calibrated to Del Bino 2013. It classifies 5 skin depths, 4 undertones, and 3 contrast levels with high confidence on well-lit, front-facing photos.'
              },
              {
                q: 'Does it work offline?',
                a: 'Yes! After your first visit, the model (~2MB) and all assets are cached via Service Worker. You can use DeepColor completely offline — perfect for travel or areas with poor connectivity.'
              },
              {
                q: 'Can I use it for clients professionally?',
                a: 'Yes. Many stylists and consultants use DeepColor for client consultations. The export features (PDF, PNG, Story cards) are designed for professional sharing. No account or subscription required.'
              },
              {
                q: 'What occasions are supported?',
                a: '12 occasions: College Fit, Placement/Interview, Date Night, Shaadi/Festive, Party/Night Out, Navratri, Diwali, Holi, Eid, Karwa Chauth, Pongal, Onam. Each has gender-specific templates, cultural color rules, and formality scoring.'
              },
              {
                q: 'How do I install it as an app?',
                a: 'On mobile: open in Chrome/Safari → tap Share → "Add to Home Screen". On desktop: click the install icon in the address bar. It works as a full-screen PWA with offline support.'
              },
            ].map((faq, i) => (
              <details key={i} className="group bg-canvas-elevated border border-border rounded-xl overflow-hidden">
                <summary className="p-6 flex items-center justify-between cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                  <h3 className="text-lg font-medium text-fg pr-4">{faq.q}</h3>
                  <span className="text-fg-muted transition-transform group-open:rotate-180">▼</span>
                </summary>
                <div className="px-6 pb-6 text-fg-muted animate-fade-in">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border bg-canvas-sunken/50" role="contentinfo">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-2" aria-label="DeepColor Home">
                <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-brand-fg" />
                </div>
                <span className="text-xl font-semibold text-fg">DeepColor</span>
              </Link>
              <p className="text-fg-muted text-sm max-w-xs">
                AI Fashion Stylist & Wardrobe Color-Matching. Built on IEEE research. 100% private, zero backend.
              </p>
              <div className="flex gap-4">
                <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-brand transition-colors" aria-label="GitHub">
                  <Globe className="w-5 h-5" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-brand transition-colors" aria-label="Twitter">
                  <ExternalLink className="w-5 h-5" />
                </a>
                <a href="https://ieeexplore.ieee.org" target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:text-brand transition-colors" aria-label="IEEE Publication">
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>
            </div>

            <nav className="space-y-3" aria-label="Product">
              <h4 className="font-semibold text-fg">Product</h4>
              <ul className="space-y-2">
                <li><Link href="/?demo=male&tab=skin" className="text-fg-muted hover:text-brand transition-colors text-sm">Skin Analysis</Link></li>
                <li><Link href="/?demo=male&tab=match" className="text-fg-muted hover:text-brand transition-colors text-sm">Match Garment</Link></li>
                <li><Link href="/?demo=male&tab=wardrobe" className="text-fg-muted hover:text-brand transition-colors text-sm">My Wardrobe</Link></li>
                <li><Link href="/?demo=male&tab=occasion" className="text-fg-muted hover:text-brand transition-colors text-sm">Occasion Outfits</Link></li>
              </ul>
            </nav>

            <nav className="space-y-3" aria-label="Resources">
              <h4 className="font-semibold text-fg">Resources</h4>
              <ul className="space-y-2">
                <li><Link href="#research" className="text-fg-muted hover:text-brand transition-colors text-sm">Research Paper</Link></li>
                <li><Link href="#faq" className="text-fg-muted hover:text-brand transition-colors text-sm">FAQ</Link></li>
                <li><Link href="/privacy" className="text-fg-muted hover:text-brand transition-colors text-sm">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-fg-muted hover:text-brand transition-colors text-sm">Terms of Service</Link></li>
              </ul>
            </nav>

            <div className="space-y-3" aria-label="Legal">
              <h4 className="font-semibold text-fg">Legal</h4>
              <ul className="space-y-2 text-sm text-fg-muted">
                <li>© 2025 DeepColor Team</li>
                <li>Saif Sayyad</li>
                <li>MIT License — Open Source</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-border text-center text-sm text-fg-muted">
            <p>Made with precision in Pune, India. 🇮🇳</p>
          </div>
        </div></footer>

      {/* Demo Modal */}
      {showDemo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          onClick={() => setShowDemo(false)}
        >
          <div
            className="w-full max-w-md bg-canvas-elevated rounded-2xl border border-border shadow-xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 id="demo-modal-title" className="text-lg font-semibold text-fg">
                Try DeepColor Demo
              </h2>
              <button
                className="text-fg-muted hover:text-fg transition-colors p-1 rounded-lg hover:bg-canvas-sunken"
                onClick={() => setShowDemo(false)}
                aria-label="Close demo modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-sm text-fg-muted text-center">
                Choose a pre-loaded profile to instantly experience DeepColor
              </p>
              <Link
                href="/?demo=male"
                className={cn(btnPrimary, 'w-full justify-center')}
                onClick={() => setShowDemo(false)}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Try Male Demo (Aman)
              </Link>
              <Link
                href="/?demo=female"
                className={cn(btnSecondary, 'w-full justify-center')}
                onClick={() => setShowDemo(false)}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Try Female Demo (Ananya)
              </Link>
              <p className="text-xs text-fg-subtle text-center">
                No account needed • Runs locally • Works offline
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}