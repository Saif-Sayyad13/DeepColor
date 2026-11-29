'use client';

import * as React from 'react';
import { AnalyzerWorkspace } from '@/components/features/AnalyzerWorkspace';
import { useProfile } from '@/hooks/use-profile';

export default function UserPage() {
  const { activeProfile, loading: profileLoading } = useProfile();

  // Show loading while profile loads
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  // If no active profile, the layout's OnboardingGate will handle it
  // If there is a profile, show the workspace
  return <AnalyzerWorkspace />;
}