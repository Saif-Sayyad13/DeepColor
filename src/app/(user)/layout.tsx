'use client';

import * as React from 'react';
import { OnboardingGate } from '@/components/features/OnboardingGate';
import { Providers } from '@/providers';
import { useProfile } from '@/hooks/use-profile';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const { activeProfile, loading: profileLoading } = useProfile();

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
        children
      )}
    </Providers>
  );
}