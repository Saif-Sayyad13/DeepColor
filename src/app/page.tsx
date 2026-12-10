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
import { useI18n } from '@/lib/i18n';
import OnboardingGate from './onboarding/OnboardingGate';

const btnPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-brand text-brand-fg hover:bg-brand-hover shadow-sm';
const btnSecondary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken hover:border-border-strong';
const btnGhost = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] text-fg-muted hover:bg-canvas-sunken hover:text-fg';
const btnSm = 'h-8 px-3 text-xs';
const btnLg = 'h-12 px-6 text-base';

export default function LandingPage() {
  const { t } = useI18n();
  const [showDemo, setShowDemo] = useState(false);
  const [onboardingShown, setOnboardingShown] = useState(false);

  const features = [
    {
      icon: Sparkles,
      title: t('landing.features.skinAnalysis'),
      description: t('landing.features.skinAnalysisDesc'),
      href: '/app/male',
    },
    {
      icon: Shirt,
      title: t('landing.features.matchGarments'),
      description: t('landing.features.matchGarmentsDesc'),
      href: '/app/male?tab=match',
    },
    {
      icon: Calendar,
      title: t('landing.features.occasionOutfits'),
      description: t('landing.features.occasionOutfitsDesc'),
      href: '/app/male?tab=occasion',
    },
    {
      icon: Smartphone,
      title: t('landing.features.digitalWardrobe'),
      description: t('landing.features.digitalWardrobeDesc'),
      href: '/app/male?tab=wardrobe',
    },
  ];

  const stats = [
    { value: '100%', label: t('landing.stats.private') },
    { value: '0ms', label: t('landing.stats.latency') },
    { value: '2MB', label: t('landing.stats.modelSize') },
    { value: '12+', label: t('landing.stats.occasions') },
    { value: '47', label: t('landing.stats.catalogItems') },
    { value: '3', label: t('landing.stats.languages') },
  ];

  const socialProof = [
    t('landing.trust.ieee'),
    t('landing.trust.authors'),
    t('landing.trust.institution'),
  ];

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
                {t('landing.nav.features')}
              </Link>
              <Link href="#how-it-works" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                {t('landing.nav.howItWorks')}
              </Link>
              <Link href="#research" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                {t('landing.nav.research')}
              </Link>
              <Link href="#faq" className="text-sm font-medium text-fg-muted hover:text-fg transition-colors">
                {t('landing.nav.faq')}
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowDemo(true)}
                className={cn(btnGhost, btnSm)}
              >
                {t('landing.nav.tryDemo')}
              </button>
              <Link href="/app/male" className={cn(btnPrimary, btnSm)}>
                {t('landing.nav.launchApp')}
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
              <span>{t('landing.hero.tagline')}</span>
            </div>

            <h1 id="hero-title" className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-fg animate-slide-in-from-bottom">
              {t('landing.hero.title')}
            </h1>

            <p className="text-lg sm:text-xl text-fg-muted max-w-3xl mx-auto animate-slide-in-from-bottom" style={{ animationDelay: '100ms' }}>
              {t('landing.hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-in-from-bottom" style={{ animationDelay: '200ms' }}>
              <Link href="/app/male" className={cn(btnPrimary, btnLg, 'w-full sm:w-auto gap-2')}>
                <span>{t('landing.hero.ctaMale')} <ArrowRight className="w-4 h-4" /></span>
              </Link>
              <Link href="/app/female" className={cn(btnSecondary, btnLg, 'w-full sm:w-auto gap-2')}>
                <span>{t('landing.hero.ctaFemale')} <ArrowRight className="w-4 h-4" /></span>
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-fg-muted animate-fade-in" style={{ animationDelay: '300ms' }}>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                {t('landing.hero.noAccount')}
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                {t('landing.hero.worksOffline')}
              </span>
              <span className="flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-success" />
                {t('landing.hero.installPWA')}
              </span>
            </div>
          </section>

          {/* Live Demo Preview */}
          <section className="mt-20 relative" aria-labelledby="demo-title">
            <h2 id="demo-title" className="sr-only">{t('landing.demo.title')}</h2>
            <Card className="overflow-hidden border-border bg-canvas-elevated shadow-xl">
              <div className="aspect-video bg-canvas-sunken relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4 p-8">
                    <div className="w-24 h-24 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-brand" />
                    </div>
                    <h3 className="text-2xl font-bold text-fg">{t('landing.demo.ready')}</h3>
                    <p className="text-fg-muted max-w-md mx-auto">
                      {t('landing.demo.description')}
                    </p>
                    <Link href="/app/male" className={cn(btnPrimary, btnLg)}>
                      <Sparkles className="w-5 h-5 mr-2" />
                      {t('landing.demo.launch')}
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
                  {t('landing.features.title')}
                </h2>
                <p className="text-lg text-fg-muted max-w-2xl mx-auto">
                  {t('landing.features.subtitle')}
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
                        <span>{t('landing.features.tryIt')} <ArrowRight className="w-4 h-4 ml-1" /></span>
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
                <h2 id="how-title" className="text-4xl sm:text-5xl font-bold text-fg">
                  {t('landing.howItWorks.title')}
                </h2>
                <p className="text-lg text-fg-muted max-w-2xl mx-auto">
                  {t('landing.howItWorks.subtitle')}
                </p>
              </header>

              <div className="grid md:grid-cols-4 gap-8">
                {[
                  { step: 1, icon: Camera, title: t('landing.howItWorks.step1.title'), desc: t('landing.howItWorks.step1.desc') },
                  { step: 2, icon: Brain, title: t('landing.howItWorks.step2.title'), desc: t('landing.howItWorks.step2.desc') },
                  { step: 3, icon: Palette, title: t('landing.howItWorks.step3.title'), desc: t('landing.howItWorks.step3.desc') },
                  { step: 4, icon: Shirt, title: t('landing.howItWorks.step4.title'), desc: t('landing.howItWorks.step4.desc') },
                ].map((step) => {
                  return (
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
                  );
                })}
              </div>
            </div>
          </section>

          {/* Research */}
          <section id="research" className="py-24 px-4 sm:px-6 lg:px-8" aria-labelledby="research-title">
            <div className="max-w-7xl mx-auto">
              <header className="text-center space-y-4 mb-16">
                <h2 id="research-title" className="text-4xl sm:text-5xl font-bold text-fg">
                  {t('landing.research.title')}
                </h2>
                <p className="text-lg text-fg-muted max-w-2xl mx-auto">
                  {t('landing.research.subtitle')}
                </p>
              </header>

              <div className="grid md:grid-cols-3 gap-8">
                <Card className="p-6 border-border bg-canvas-elevated">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-brand" />
                    </div>
                    <h3 className="text-xl font-semibold text-fg">
                      {t('landing.research.peerReviewed')}
                    </h3>
                  </div>
                  <p className="text-fg-muted">
                    {t('landing.research.peerReviewedDesc')}
                  </p>
                </Card>

                <Card className="p-6 border-border bg-canvas-elevated">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-brand" />
                    </div>
                    <h3 className="text-xl font-semibold text-fg">
                      {t('landing.research.optimizedModel')}
                    </h3>
                  </div>
                  <p className="text-fg-muted">
                    {t('landing.research.optimizedModelDesc')}
                  </p>
                </Card>

                <Card className="p-6 border-border bg-canvas-elevated">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-brand" />
                    </div>
                    <h3 className="text-xl font-semibold text-fg">
                      {t('landing.research.indiaFirst')}
                    </h3>
                  </div>
                  <p className="text-fg-muted">
                    {t('landing.research.indiaFirstDesc')}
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
                <h2 id="faq-title" className="text-4xl sm:text-5xl font-bold text-fg">
                  {t('landing.faq.title')}
                </h2>
              </header>

              <div className="space-y-4">
                {[
                  { q: t('landing.faq.q1'), a: t('landing.faq.a1') },
                  { q: t('landing.faq.q2'), a: t('landing.faq.a2') },
                  { q: t('landing.faq.q3'), a: t('landing.faq.a3') },
                  { q: t('landing.faq.q4'), a: t('landing.faq.a4') },
                  { q: t('landing.faq.q5'), a: t('landing.faq.a5') },
                  { q: t('landing.faq.q6'), a: t('landing.faq.a6') },
                ].map((faq, i) => (
                  <details key={i} className="group bg-canvas-elevated border border-border rounded-xl overflow-hidden">
                    <summary className="p-6 flex items-center justify-between cursor-pointer list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                      <h3 className="text-lg font-medium text-fg pr-4">{faq.q}</h3>
                      <span className="text-fg-muted transition-transform group-open:rotate-180">▼</span>
                    </summary>
                    <div className="px-6 pb-6 text-fg-muted">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>

        </div>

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
                    {t('landing.footer.tagline')}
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
                  <h4 className="font-semibold text-fg">{t('landing.footer.product')}</h4>
                  <ul className="space-y-2">
                    <li><Link href="/app/male?tab=skin" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('nav.skinAnalysis')}</Link></li>
                    <li><Link href="/app/male?tab=match" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('nav.matchGarment')}</Link></li>
                    <li><Link href="/app/male?tab=wardrobe" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('nav.myWardrobe')}</Link></li>
                    <li><Link href="/app/male?tab=occasion" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('nav.occasionOutfits')}</Link></li>
                  </ul>
                </nav>

                <nav className="space-y-3" aria-label="Resources">
                  <h4 className="font-semibold text-fg">{t('landing.footer.resources')}</h4>
                  <ul className="space-y-2">
                    <li><Link href="#research" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('landing.nav.research')}</Link></li>
                    <li><Link href="#faq" className="text-fg-muted hover:text-brand transition-colors text-sm">{t('landing.nav.faq')}</Link></li>
                    <li><Link href="/privacy" className="text-fg-muted hover:text-brand transition-colors text-sm">Privacy Policy</Link></li>
                    <li><Link href="/terms" className="text-fg-muted hover:text-brand transition-colors text-sm">Terms of Service</Link></li>
                  </ul>
                </nav>

                <div className="space-y-3" aria-label="Legal">
                  <h4 className="font-semibold text-fg">{t('landing.footer.legal')}</h4>
                  <ul className="space-y-2 text-sm text-fg-muted">
                    <li>{t('landing.footer.copyright')}</li>
                    <li>{t('landing.footer.author')}</li>
                    <li>{t('landing.footer.license')}</li>
                  </ul>
                </div>
              </div>

              <div className="pt-8 border-t border-border text-center text-sm text-fg-muted">
                <p>{t('landing.footer.madeInIndia')}</p>
              </div>
            </div>
          </footer>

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
                    {t('landing.modal.title')}
                  </h2>
                  <button
                    className="text-fg-muted hover:text-fg transition-colors p-1 rounded-lg hover:bg-canvas-sunken"
                    onClick={() => setShowDemo(false)}
                    aria-label={t('common.close')}
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-sm text-fg-muted text-center">
                    {t('landing.modal.subtitle')}
                  </p>
                  <Link
                    href="/app/male"
                    className={cn(btnPrimary, 'w-full justify-center')}
                    onClick={() => setShowDemo(false)}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {t('landing.modal.maleDemo')}
                  </Link>
                  <Link
                    href="/app/female"
                    className={cn(btnSecondary, 'w-full justify-center')}
                    onClick={() => setShowDemo(false)}
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    {t('landing.modal.femaleDemo')}
                  </Link>
                  <p className="text-xs text-fg-subtle text-center">
                    {t('landing.modal.footer')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
  );
}