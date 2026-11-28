'use client';

import * as React from 'react';
import { AnalyzerWorkspace } from '@/components/features/AnalyzerWorkspace';
import { useProfile } from '@/hooks/use-profile';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

export default function UserPage() {
  const { activeProfile, switchProfile, loading: profileLoading } = useProfile();
  const searchParams = useSearchParams();
  const router = useRouter();
  const demoType = searchParams.get('demo') as 'male' | 'female' | null;

  React.useEffect(() => {
    if (!demoType || profileLoading) return;

    const demoId = demoType === 'male' ? 'demo-aarav' : 'demo-ananya';

    if (activeProfile?.id !== demoId) {
      switchProfile(demoId);
    }
  }, [demoType, activeProfile?.id, profileLoading, switchProfile]);

  // Show loading while switching
  if (profileLoading || (demoType && activeProfile?.id !== (demoType === 'male' ? 'demo-aarav' : 'demo-ananya'))) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  return <AnalyzerWorkspace />;
}