'use client';

import * as React from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock, Loader2, Eye, EyeOff } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { ADMIN_PASSCODE } from '@/lib/constants';

interface AdminGateProps {
  isOpen: boolean;
  onUnlock: React.ReactNode;
}

export function AdminGate({ isOpen, onUnlock }: AdminGateProps) {
  const { t } = useI18n();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) return;

    setSubmitting(true);
    setError('');

    // Simulate async verification
    await new Promise(resolve => setTimeout(resolve, 500));

    if (passcode === ADMIN_PASSCODE) {
      setUnlocked(true);
    } else {
      setError(t('admin.invalidPasscode'));
    }
    setSubmitting(false);
  };

  if (!isOpen) return null;

  if (unlocked) {
    return <>{onUnlock}</>;
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-brand/10 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-brand" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-fg">{t('admin.gateTitle')}</h1>
              <p className="text-fg-muted mt-1">{t('admin.gateSubtitle')}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert className="border-error/30 bg-error/5">
                <AlertDescription className="text-sm">{error}</AlertDescription>
              </Alert>
            )}

            <div className="relative">
              <Label htmlFor="passcode" className="text-sm font-medium text-fg">
                {t('admin.passcodeLabel')}
              </Label>
              <div className="relative mt-1">
                <Input
                  id="passcode"
                  type={showPasscode ? 'text' : 'password'}
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit(e as React.FormEvent)}
                  placeholder={t('admin.passcodePlaceholder')}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  className="pr-12"
                  disabled={submitting}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode(!showPasscode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-fg"
                  aria-label={showPasscode ? t('admin.hidePasscode') : t('admin.showPasscode')}
                >
                  {showPasscode ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={submitting || !passcode}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  {t('admin.unlocking')}
                </>
              ) : (
                t('admin.unlock')
              )}
            </Button>
          </form>

          <p className="text-center text-xs text-fg-muted">
            {t('admin.hint')}
          </p>
        </div>
      </Card>
    </div>
  );
}

function Label({ htmlFor, children, className }: { htmlFor: string; children: React.ReactNode; className?: string }) {
  return <label htmlFor={htmlFor} className={`block ${className || ''}`}>{children}</label>;
}