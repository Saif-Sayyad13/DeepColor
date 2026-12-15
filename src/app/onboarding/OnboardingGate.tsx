'use client';

import * as React from 'react';
import { useState, useCallback } from 'react';
import { X, Sparkles, User, Mail, ArrowRight, Shield, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import { useProfile } from '@/hooks/use-profile';

const btnPrimary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-brand text-brand-fg hover:bg-brand-hover shadow-sm';
const btnSecondary = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] bg-canvas-elevated text-fg border border-border hover:bg-canvas-sunken hover:border-border-strong';
const btnGhost = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] text-fg-muted hover:bg-canvas-sunken hover:text-fg';
const btnLg = 'h-12 px-6 text-base';
const btnSm = 'h-8 px-3 text-xs';

interface OnboardingGateProps {
  children: React.ReactNode;
}

export default function OnboardingGate({ children }: OnboardingGateProps) {
  const { t } = useI18n();
  const { profile, isHydrated, createDemoProfile, createProfileWithEmail, clearProfile } = useProfile();
  const [userStep, setUserStep] = useState<'welcome' | 'choose-path' | 'create-profile' | 'demo-ready' | null>(
    null
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'unisex'>('unisex');
  const [otpError, setOtpError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Derived during render (no setState inside effects) to stay hydration-safe:
  // SSR and the first client render both have isHydrated === false, so they agree
  // (children render). The modal only appears after hydration completes.
  const hasSeenOnboarding =
    typeof window !== 'undefined' && localStorage.getItem('deepcolor_onboarding_seen') === 'true';
  const hasProfile = !!profile;
  const showModal = isHydrated && (!hasSeenOnboarding || !hasProfile);
  const step: 'welcome' | 'choose-path' | 'create-profile' | 'demo-ready' = userStep ?? (
    isHydrated && hasProfile ? 'demo-ready' : 'welcome'
  );
  const welcomeBack = isHydrated && hasProfile && userStep === null;

  const handleClose = useCallback(() => {
    localStorage.setItem('deepcolor_onboarding_seen', 'true');
  }, []);

  const handleDemoMale = async () => {
    setIsLoading(true);
    try {
      await createDemoProfile('male');
      handleClose();
    } catch (error) {
      console.error('Failed to create demo profile:', error);
      setOtpError(t('onboarding.emailError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFemale = async () => {
    setIsLoading(true);
    try {
      await createDemoProfile('female');
      handleClose();
    } catch (error) {
      console.error('Failed to create demo profile:', error);
      setOtpError(t('onboarding.emailError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsLoading(true);
    setOtpError('');
    try {
      await createProfileWithEmail({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        gender,
      });
      handleClose();
    } catch (error) {
      setOtpError(t('onboarding.emailError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnterApp = () => {
    handleClose();
  };

  const handleSignOut = async () => {
    await clearProfile();
    setUserStep('welcome');
  };

  if (!showModal) {
    return <>{children}</>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div
        className="w-full max-w-md bg-canvas-elevated rounded-2xl border border-border shadow-xl animate-in zoom-in-95 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Welcome Step */}
        {step === 'welcome' && (
          <div className="p-8 space-y-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-brand" />
            </div>
            <h2 id="onboarding-title" className="text-2xl font-bold text-fg">
              {t('onboarding.welcomeTitle')}
            </h2>
            <p className="text-fg-muted">
              {t('onboarding.welcomeSubtitle')}
            </p>
            <div className="space-y-3">
              <p className="text-sm text-fg-muted flex items-center justify-center gap-2">
                <Shield className="w-4 h-4 text-success" />
                <span>{t('onboarding.privacyNote')}</span>
              </p>
              <button
                type="button"
                onClick={() => setUserStep('choose-path')}
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.getStarted')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Choose Path Step */}
        {step === 'choose-path' && (
          <div className="p-8 space-y-6">
            <h2 className="text-xl font-semibold text-fg text-center">
              {t('onboarding.choosePathTitle')}
            </h2>
            <p className="text-fg-muted text-center text-sm">
              {t('onboarding.choosePathSubtitle')}
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDemoMale}
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading}
              >
                <User className="w-5 h-5 mr-2" />
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.exploreDemoMale')}
              </button>
              <button
                type="button"
                onClick={handleDemoFemale}
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading}
              >
                <User className="w-5 h-5 mr-2" />
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.exploreDemoFemale')}
              </button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-canvas-elevated px-2 text-fg-muted">{t('common.or') || 'or'}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setUserStep('create-profile')}
                className={cn(btnSecondary, btnLg, 'w-full')}
                disabled={isLoading}
              >
                <Mail className="w-5 h-5 mr-2" />
                {t('onboarding.createProfileBtn')}
              </button>
            </div>
          </div>
        )}

        {/* Create Profile Step (Name + Email + Gender) */}
        {step === 'create-profile' && (
          <form onSubmit={handleCreateProfile} className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold text-fg">
                {t('onboarding.createProfileTitle')}
              </h2>
              <p className="text-fg-muted text-sm">
                {t('onboarding.createProfileSubtitle')}
              </p>
            </div>
            <div className="space-y-4">
              <label htmlFor="name" className="block text-sm font-medium text-fg">
                {t('onboarding.nameLabel')}
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-subtle" />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('onboarding.namePlaceholder')}
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-canvas-sunken border border-border text-fg placeholder-fg-subtle focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                  disabled={isLoading}
                  required
                  maxLength={50}
                />
              </div>
              <label htmlFor="email" className="block text-sm font-medium text-fg">
                {t('onboarding.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-subtle" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('onboarding.emailPlaceholder')}
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-canvas-sunken border border-border text-fg placeholder-fg-subtle focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
                  disabled={isLoading}
                  required
                />
              </div>
              <label className="block text-sm font-medium text-fg">
                {t('onboarding.genderLabel')}
              </label>
              <div className="grid grid-cols-3 gap-2" role="radiogroup">
                {(['male', 'female', 'unisex'] as const).map((g) => (
                  <button key={g}
                    type="button"
                    role="radio"
                    aria-checked={gender === g}
                    onClick={() => setGender(g)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                      gender === g
                        ? 'bg-brand text-brand-fg'
                        : 'bg-canvas-sunken text-fg-muted hover:bg-border hover:text-fg'
                    )}
                  >
                    {g === 'male' ? t('profile.genderMale') : g === 'female' ? t('profile.genderFemale') : t('profile.genderAll')}
                  </button>
                ))}
              </div>
              {otpError && (
                <p className="text-sm text-error flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {otpError}
                </p>
              )}
              <button
                type="submit"
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading || !name.trim() || !email.trim()}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.createProfileBtn')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => { setUserStep('choose-path'); setOtpError(''); }}
              className={cn(btnGhost, btnSm, 'w-full')}
              disabled={isLoading}
            >
              {t('common.back')}
            </button>
          </form>
        )}

        {/* Demo Ready / Welcome Back Step */}
        {step === 'demo-ready' && (
          <div className="p-8 space-y-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-brand/10 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-fg">
              {welcomeBack
                ? `${t('onboarding.welcomeBack')}, ${profile?.name?.split(' ')[0] || ''}!`
                : t('onboarding.completeTitle')}
            </h2>
            <p className="text-fg-muted">
              {welcomeBack
                ? t('onboarding.completeSubtitle')
                : t('onboarding.completeSubtitle')}
            </p>
            <div className="space-y-3">
              <p className="text-sm text-fg-muted flex items-center justify-center gap-2">
                <Shield className="w-4 h-4 text-success" />
                <span>{t('onboarding.privacyNote')}</span>
              </p>
              <button
                type="button"
                onClick={handleEnterApp}
                className={cn(btnPrimary, btnLg, 'w-full')}
              >
                {t('onboarding.enterDeepColor')}
                <ArrowRight className="w-4 h-4" />
              </button>
              {welcomeBack && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className={cn(btnGhost, btnSm, 'w-full text-error hover:text-error hover:bg-error-light')}
                >
                  {t('profile.signOut')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          className="absolute top-4 right-4 text-fg-muted hover:text-fg transition-colors p-1 rounded-lg hover:bg-canvas-sunken"
          onClick={handleClose}
          aria-label={t('common.close')}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}