'use client';

import * as React from 'react';
import { useOnboarding } from '@/hooks/use-profile';
import { useProfile } from '@/hooks/use-profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Sparkles,
  User,
  Shield,
  ArrowRight,
  ArrowLeft,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { OTP_CONFIG } from '@/lib/constants';
import { validateName, validateEmail, validatePhone } from '@/hooks/use-profile';
import { useI18n } from '@/lib/i18n';

interface OnboardingGateProps {
  onComplete: (profileId: string) => void;
  isOpen: boolean;
}

export function OnboardingGate({ onComplete, isOpen }: OnboardingGateProps) {
  const { t } = useI18n();
  const { state, updateField, validateStep, nextStep, prevStep, setPath, reset } = useOnboarding();
  const { addProfile, sendOtp, verifyOtp, resendOtp, switchProfile, otpPhone, otpState } = useProfile();
  const [submitting, setSubmitting] = React.useState(false);
  const [otpDigits, setOtpDigits] = React.useState<string[]>(['', '', '', '', '', '']);
  const otpInputsRef = React.useRef<Array<HTMLInputElement | null>>([]);
  const handleSubmitRef = React.useRef<() => Promise<void>>(() => Promise.resolve());
  const demoAutoSubmittedRef = React.useRef<Set<string>>(new Set());

  const handleSubmit = React.useCallback(async () => {
    if (!validateStep(state.step)) return;

    setSubmitting(true);
    try {
      if (state.step === 'demo-male') {
        const profiles = await (await import('@/lib/storage')).getProfiles();
        const aarav = profiles.find(p => p.id === 'demo-aarav');
        if (aarav) {
          await switchProfile(aarav.id);
          onComplete(aarav.id);
        }
      } else if (state.step === 'demo-female') {
        const profiles = await (await import('@/lib/storage')).getProfiles();
        const ananya = profiles.find(p => p.id === 'demo-ananya');
        if (ananya) {
          await switchProfile(ananya.id);
          onComplete(ananya.id);
        }
      } else if (state.step === 'create-profile') {
        nextStep();
      } else if (state.step === 'verify-phone') {
        if (state.formData.phone) {
          const normalized = state.formData.phone.replace(/\s+/g, '').replace(/^\+91/, '').replace(/^0/, '');
          await sendOtp(normalized);
        } else {
          const profile = await addProfile({
            name: state.formData.name.trim().replace(/\s+/g, ' '),
            email: state.formData.email.trim().toLowerCase(),
            gender: state.formData.gender,
            isDemo: false,
            phoneVerified: false,
            preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true },
          });
          if (profile) {
            await switchProfile(profile.id);
            onComplete(profile.id);
          }
        }
      }
    } catch (e) {
      console.error('Onboarding error:', e);
    } finally {
      setSubmitting(false);
    }
  }, [state.step, state.formData, validateStep, nextStep, switchProfile, onComplete, sendOtp, addProfile]);

  // Update ref after render to avoid "Cannot access refs during render" error
  React.useLayoutEffect(() => {
    handleSubmitRef.current = handleSubmit;
  }, [handleSubmit]);

  // Effect for auto-submitting demo profiles - track submitted steps to avoid re-submission
  React.useEffect(() => {
    if (!isOpen) return;
    const step = state.step;
    if ((step === 'demo-male' || step === 'demo-female') && !demoAutoSubmittedRef.current.has(step)) {
      demoAutoSubmittedRef.current.add(step);
      // Defer to avoid synchronous state update in effect
      setTimeout(() => {
        handleSubmitRef.current?.();
      }, 0);
    }
  }, [isOpen, state.step]);

  // Effect to auto-send OTP when entering verify-phone step with a phone number
  const otpSentRef = React.useRef<Set<string>>(new Set());
  React.useEffect(() => {
    if (!isOpen) return;
    if (state.step === 'verify-phone' && state.formData.phone && !otpSentRef.current.has(state.formData.phone)) {
      otpSentRef.current.add(state.formData.phone);
      const normalized = state.formData.phone.replace(/\s+/g, '').replace(/^\+91/, '').replace(/^0/, '');
      sendOtp(normalized);
    }
    // Reset when leaving verify-phone or phone changes
    if (state.step !== 'verify-phone') {
      otpSentRef.current.clear();
    }
  }, [isOpen, state.step, state.formData.phone, sendOtp]);

  if (!isOpen) return null;

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(0, 1);
    setOtpDigits(newDigits);

    if (value.length === 1 && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newDigits = paste.split('').map((d, i) => i < 6 ? d : '');
    while (newDigits.length < 6) newDigits.push('');
    setOtpDigits(newDigits);
    otpInputsRef.current[Math.min(paste.length, 5)]?.focus();
  };

  const handleOtpVerify = async () => {
    const code = otpDigits.join('');
    if (code.length !== 6) return;

    const valid = await verifyOtp(code);
    if (valid) {
      const profile = await addProfile({
        name: state.formData.name.trim().replace(/\s+/g, ' '),
        email: state.formData.email.trim().toLowerCase(),
        phone: state.formData.phone,
        phoneVerified: true,
        gender: state.formData.gender,
        isDemo: false,
        preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true },
      });
      if (profile) {
        await switchProfile(profile.id);
        onComplete(profile.id);
      }
    }
  };

  const handleResendOtp = async () => {
    if (state.otpState?.resendCooldown && state.otpState.resendCooldown > 0) return;
    await resendOtp();
    setOtpDigits(['', '', '', '', '', '']);
    otpInputsRef.current[0]?.focus();
  };

  const renderWelcome = () => (
    <div className="text-center space-y-8">
      <div className="w-20 h-20 rounded-2xl bg-brand/10 flex items-center justify-center mx-auto">
        <Sparkles className="w-10 h-10 text-brand" />
      </div>
      <div>
        <h1 className="text-3xl font-bold text-fg">{t('onboarding.welcomeTitle')}</h1>
        <p className="text-fg-muted mt-2 text-lg">{t('onboarding.welcomeSubtitle')}</p>
      </div>
      <p className="text-fg-muted max-w-md mx-auto">
        {t('onboarding.welcomeDescription')}
        <br /><br />
        <span className="text-sm text-success">{t('onboarding.privacyNote')}</span>
      </p>
      <Button size="lg" className="w-full max-w-xs" onClick={nextStep}>
        {t('onboarding.getStarted')} <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </div>
  );

  const renderChoosePath = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-fg">{t('onboarding.choosePathTitle')}</h2>
        <p className="text-fg-muted mt-1">{t('onboarding.choosePathSubtitle')}</p>
      </div>

      <div className="grid gap-4">
        <Button
          variant="outline"
          size="lg"
          className="h-24 flex-col gap-2 text-left"
          onClick={() => setPath('demo-male')}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <div className="font-medium text-fg">{t('onboarding.exploreDemoMale')}</div>
              <div className="text-sm text-fg-muted">{t('onboarding.exploreDemoMaleDesc')}</div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-fg-muted self-end mr-2" />
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="h-24 flex-col gap-2 text-left"
          onClick={() => setPath('demo-female')}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-pink-100 dark:bg-pink-900/30 flex items-center justify-center">
              <User className="w-6 h-6 text-pink-600 dark:text-pink-400" />
            </div>
            <div>
              <div className="font-medium text-fg">{t('onboarding.exploreDemoFemale')}</div>
              <div className="text-sm text-fg-muted">{t('onboarding.exploreDemoFemaleDesc')}</div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-fg-muted self-end mr-2" />
        </Button>

        <Button
          variant="primary"
          size="lg"
          className="h-24 flex-col gap-2 text-left"
          onClick={() => setPath('create-profile')}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-brand" />
            </div>
            <div>
              <div className="font-medium text-fg">{t('onboarding.createProfileBtn')}</div>
              <div className="text-sm text-fg-muted">{t('onboarding.createProfileDesc')}</div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-fg-muted self-end mr-2" />
        </Button>
      </div>

      <Button variant="ghost" onClick={prevStep} className="w-full">
        <ArrowLeft className="w-4 h-4 mr-2" /> {t('onboarding.back')}
      </Button>
    </div>
  );

  const renderCreateProfile = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-fg">{t('onboarding.createProfileTitle')}</h2>
        <p className="text-fg-muted mt-1">{t('onboarding.createProfileSubtitle')}</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label htmlFor="name" className="text-sm font-medium text-fg">{t('onboarding.nameLabel')}</Label>
          <Input
            id="name"
            value={state.formData.name}
            onChange={e => updateField('name', e.target.value)}
            onBlur={() => validateName(state.formData.name)}
            placeholder={t('onboarding.namePlaceholder')}
            autoComplete="name"
            aria-invalid={!!state.errors.name}
            aria-describedby={state.errors.name ? 'name-error' : undefined}
            maxLength={50}
          />
          {state.errors.name && (
            <p id="name-error" className="mt-1 text-sm text-error" role="alert">{state.errors.name}</p>
          )}
        </div>

        <div>
          <Label htmlFor="email" className="text-sm font-medium text-fg">{t('onboarding.emailLabel')}</Label>
          <Input
            id="email"
            type="email"
            value={state.formData.email}
            onChange={e => updateField('email', e.target.value.trim().toLowerCase())}
            onBlur={() => validateEmail(state.formData.email)}
            placeholder={t('onboarding.emailPlaceholder')}
            autoComplete="email"
            aria-invalid={!!state.errors.email}
            aria-describedby={state.errors.email ? 'email-error' : undefined}
          />
          {state.errors.email && (
            <p id="email-error" className="mt-1 text-sm text-error" role="alert">{state.errors.email}</p>
          )}
        </div>

        <div>
          <Label htmlFor="phone" className="text-sm font-medium text-fg">
            {t('onboarding.phoneLabel')}
          </Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted">+91</span>
            <Input
              id="phone"
              value={state.formData.phone}
              onChange={e => {
                const cleaned = e.target.value.replace(/\D/g, '').replace(/^0/, '').slice(0, 10);
                updateField('phone', cleaned);
              }}
              onBlur={() => state.formData.phone && validatePhone(state.formData.phone)}
              placeholder={t('onboarding.phonePlaceholder')}
              inputMode="numeric"
              className="pl-10"
              aria-invalid={!!state.errors.phone}
              aria-describedby={state.errors.phone ? 'phone-error' : undefined}
              maxLength={10}
            />
          </div>
          {state.errors.phone && (
            <p id="phone-error" className="mt-1 text-sm text-error" role="alert">{state.errors.phone}</p>
          )}
          <p className="text-xs text-fg-muted mt-1">{t('onboarding.phoneHint')}</p>
        </div>

        <div>
          <Label className="text-sm font-medium text-fg">{t('onboarding.genderLabel')}</Label>
          <div className="grid grid-cols-3 gap-3 mt-2" role="radiogroup" aria-label="Gender">
            {(['male', 'female', 'unisex'] as const).map(g => (
              <Button
                key={g}
                variant={state.formData.gender === g ? 'primary' : 'outline'}
                role="radio"
                aria-checked={state.formData.gender === g}
                onClick={() => updateField('gender', g)}
                className="capitalize"
              >
                {g === 'male' ? t('onboarding.genderMale') : g === 'female' ? t('onboarding.genderFemale') : t('onboarding.genderUnisex')}
              </Button>
            ))}
          </div>
          {state.errors.gender && (
            <p className="mt-1 text-sm text-error" role="alert">{state.errors.gender}</p>
          )}
        </div>

        <div className="flex items-start gap-3">
          <Checkbox
            id="consent"
            checked={state.formData.consent}
            onChange={e => updateField('consent', e.target.checked)}
            aria-invalid={!!state.errors.consent}
          />
          <Label htmlFor="consent" className="text-sm text-fg mt-1">
            {t('onboarding.consentLabel')}
            <Shield className="w-3.5 h-3.5 inline text-success" />
          </Label>
        </div>
        {state.errors.consent && (
          <p className="text-sm text-error" role="alert">{state.errors.consent}</p>
        )}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={prevStep} className="flex-1">
          <ArrowLeft className="w-4 h-4 mr-2" /> {t('onboarding.back')}
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={submitting} className="flex-1">
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <> {t('onboarding.continue')} <ArrowRight className="w-4 h-4 ml-2" /></>}
        </Button>
      </div>
    </div>
  );

  const renderVerifyPhone = () => {
    if (!state.formData.phone) {
      return (
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-success/10 flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-semibold text-fg">{t('onboarding.completeTitle')}</h2>
          <p className="text-fg-muted">No phone verification needed. Your profile is ready.</p>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting} className="max-w-xs mx-auto">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('onboarding.enterDeepColor')}
          </Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-fg">{t('onboarding.verifyPhoneTitle')}</h2>
          <p className="text-fg-muted mt-1">
            {t('onboarding.verifyPhoneSubtitle')} <strong>{state.formData.phone.replace(/(\d{5})(\d{5})/, '+91 $1 $2')}</strong>
          </p>
        </div>

        <div className="flex gap-3 justify-center" role="group" aria-label={t('onboarding.otpDigitsLabel')}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Input
              key={i}
              ref={(el) => { otpInputsRef.current[i] = el; }}
              value={otpDigits[i]}
              onChange={e => handleOtpChange(i, e.target.value)}
              onKeyDown={e => handleOtpKeyDown(i, e)}
              onPaste={handleOtpPaste}
              maxLength={1}
              inputMode="numeric"
              className="w-12 h-14 text-center text-2xl font-mono"
              aria-label={`${t('onboarding.otpDigitsLabel')} ${i + 1}`}
              autoFocus={i === 0}
            />
          ))}
        </div>

        {state.otpState && (
          <p className="text-center text-sm text-fg-muted">
            {state.otpState.resendCooldown > 0
              ? `${t('onboarding.resendIn')} ${state.otpState.resendCooldown}s`
              : (
                <>
                  Didn&apos;t receive it?{' '}
                  <Button variant="ghost" size="sm" onClick={handleResendOtp} className="p-0 h-auto">
                    {t('onboarding.resendCode')}
                  </Button>
                </>
              )}
          </p>
        )}

        <div className="space-y-3">
          <Button
            variant="primary"
            className="w-full"
            onClick={handleOtpVerify}
            disabled={otpDigits.some(d => !d) || submitting}
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('onboarding.verifyAndContinue')}
          </Button>
          <Button variant="ghost" onClick={prevStep} className="w-full">
            <ArrowLeft className="w-4 h-4 mr-2" /> {t('onboarding.changeNumber')}
          </Button>
        </div>

        {OTP_CONFIG.DEMO_OTP_ENABLED && otpPhone && otpState && (
          <Alert className="border-warning/30 bg-warning/5">
            <AlertDescription className="flex items-center justify-between">
              <span className="text-sm">{t('onboarding.demoModeOTP')}</span>
              <code className="font-mono text-lg tracking-widest bg-canvas px-2 py-1 rounded">
                {otpDigits.join('') || '••••••'}
              </code>
            </AlertDescription>
          </Alert>
        )}
      </div>
    );
  };

  const renderComplete = () => (
    <div className="text-center space-y-6">
      <div className="w-20 h-20 rounded-2xl bg-success/10 flex items-center justify-center mx-auto">
        <Sparkles className="w-10 h-10 text-success" />
      </div>
      <h2 className="text-2xl font-semibold text-fg">{t('onboarding.completeTitle')}</h2>
      <p className="text-fg-muted">{t('onboarding.completeSubtitle')}</p>
      <Button variant="primary" onClick={handleSubmit} disabled={submitting} className="max-w-xs mx-auto">
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : t('onboarding.enterDeepColor')}
      </Button>
    </div>
  );

  const stepRenderers: Record<string, () => React.ReactNode> = {
    welcome: renderWelcome,
    'choose-path': renderChoosePath,
    'demo-male': renderWelcome,
    'demo-female': renderWelcome,
    'create-profile': renderCreateProfile,
    'verify-phone': renderVerifyPhone,
    complete: renderComplete,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center py-6 p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-md bg-canvas-elevated rounded-2xl shadow-xl overflow-hidden animate-zoom-in max-h-[90vh] overflow-y-auto my-auto">
        <div className="p-6 sm:p-8 space-y-6">
          <h1 id="onboarding-title" className="sr-only">DeepColor Onboarding</h1>

          {state.error && (
            <Alert className="border-error/30 bg-error/5">
              <AlertDescription>{state.error}</AlertDescription>
            </Alert>
          )}

          {stepRenderers[state.step]?.()}
        </div>
      </div>
    </div>
  );
}