'use client';

import * as React from 'react';
import { OnboardingGate } from '@/components/features/OnboardingGate';
import { AccessibilityToggles } from '@/components/features/AccessibilityToggles';
import { Providers } from '@/providers';
import { useProfile } from '@/hooks/use-profile';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { activeProfile, loading: profileLoading } = useProfile();

  // Root text scale: bump the html font-size so all rem-based text scales up.
  React.useEffect(() => {
    const largeText = activeProfile?.preferences.largeText ?? false;
    document.documentElement.classList.toggle('text-scale-large', largeText);
    return () => document.documentElement.classList.remove('text-scale-large');
  }, [activeProfile?.preferences.largeText]);

  // Color-blind safe mode: expose state for CSS (pattern outlines, labels).
  React.useEffect(() => {
    const colorBlindSafe = activeProfile?.preferences.colorBlindSafe ?? false;
    document.documentElement.toggleAttribute('data-color-blind-safe', colorBlindSafe);
    return () => document.documentElement.removeAttribute('data-color-blind-safe');
  }, [activeProfile?.preferences.colorBlindSafe]);

  return (
    <Providers>
      {profileLoading ? (
        <div className="min-h-screen bg-canvas flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
        </div>
      ) : !activeProfile ? (
        <OnboardingGate
          onComplete={() => window.location.reload()}
          isOpen={true}
        />
      ) : (
        <>
          {children}
          <AccessibilityToggles />
        </>
      )}
    </Providers>
  );
}
