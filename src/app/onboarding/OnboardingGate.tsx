'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { X, Sparkles, User, Mail, Smartphone, ArrowRight, Shield, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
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
  const { profile, isHydrated, createDemoProfile, createProfileWithEmail, verifyOtp, resendOtp, clearProfile } = useProfile();
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState<'welcome' | 'choose-path' | 'email' | 'verify-otp' | 'demo-ready'>('welcome');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [welcomeBack, setWelcomeBack] = useState(false);

  // Check if onboarding should be shown
  useEffect(() => {
    if (!isHydrated) return;

    const hasSeenOnboarding = localStorage.getItem('deepcolor_onboarding_seen');
    const hasProfile = !!profile;

    if (!hasSeenOnboarding || !hasProfile) {
      setShowModal(true);
      setStep(hasProfile ? 'demo-ready' : 'welcome');
      if (hasProfile) setWelcomeBack(true);
    }
  }, [isHydrated, profile]);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setInterval(() => {
        setResendCooldown(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [resendCooldown]);

  const handleClose = useCallback(() => {
    localStorage.setItem('deepcolor_onboarding_seen', 'true');
    setShowModal(false);
  }, []);

  const handleDemoMale = async () => {
    setIsLoading(true);
    try {
      await createDemoProfile('male');
      handleClose();
    } catch (error) {
      console.error('Failed to create demo profile:', error);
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
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    setOtpError('');
    try {
      await createProfileWithEmail(email.trim().toLowerCase());
      setOtpSent(true);
      setStep('verify-otp');
      setResendCooldown(30);
    } catch (error) {
      setOtpError(t('onboarding.emailError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim() || otp.length !== 6) return;

    setIsLoading(true);
    setOtpError('');
    try {
      const success = await verifyOtp(otp.trim());
      if (success) {
        handleClose();
      } else {
        setOtpError(t('onboarding.otpError'));
      }
    } catch (error) {
      setOtpError(t('onboarding.otpError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !email) return;
    setIsLoading(true);
    setOtpError('');
    try {
      await resendOtp();
      setResendCooldown(30);
    } catch (error) {
      setOtpError(t('onboarding.resendError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnterApp = () => {
    handleClose();
  };

  const handleSignOut = async () => {
    await clearProfile();
    setWelcomeBack(false);
    setStep('welcome');
    setShowModal(true);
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
                onClick={() => setStep('choose-path')}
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
                onClick={() => setStep('email')}
                className={cn(btnSecondary, btnLg, 'w-full')}
                disabled={isLoading}
              >
                <Mail className="w-5 h-5 mr-2" />
                {t('onboarding.createProfileBtn')}
              </button>
            </div>
          </div>
        )}

        {/* Email Step */}
        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold text-fg">
                {t('onboarding.createProfileTitle')}
              </h2>
              <p className="text-fg-muted text-sm">
                {t('onboarding.createProfileSubtitle')}
              </p>
            </div>
            <div className="space-y-4">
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
              {otpError && (
                <p className="text-sm text-error flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {otpError}
                </p>
              )}
              <button
                type="submit"
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading || !email.trim()}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.sendOTP')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => { setStep('choose-path'); setOtpError(''); }}
              className={cn(btnGhost, btnSm, 'w-full')}
              disabled={isLoading}
            >
              {t('common.back')}
            </button>
          </form>
        )}

        {/* OTP Verify Step */}
        {step === 'verify-otp' && (
          <form onSubmit={handleOtpSubmit} className="p-8 space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold text-fg">
                {t('onboarding.verifyPhoneTitle')}
              </h2>
              <p className="text-fg-muted text-sm">
                {t('onboarding.verifyPhoneSubtitle')} <span className="font-medium text-fg">{email}</span>
              </p>
            </div>
            <div className="space-y-4">
              <label htmlFor="otp" className="block text-sm font-medium text-fg">
                {t('onboarding.enterOTP')}
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full px-4 py-3 rounded-lg bg-canvas-sunken border border-border text-fg placeholder-fg-subtle focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent text-center tracking-widest text-xl font-mono"
                disabled={isLoading}
                maxLength={6}
                required
              />
              {otpError && (
                <p className="text-sm text-error flex items-center justify-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {otpError}
                </p>
              )}
              <button
                type="submit"
                className={cn(btnPrimary, btnLg, 'w-full')}
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : t('onboarding.verifyOTP')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isLoading}
                className={cn(btnGhost, btnSm, 'text-fg-muted')}
              >
                {resendCooldown > 0
                  ? `${t('onboarding.resendIn')} ${resendCooldown}s`
                  : t('onboarding.resendCode')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => { setStep('email'); setOtpError(''); setOtp(''); }}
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