'use client';

import * as React from 'react';
import { AnalyzerWorkspace } from '@/components/features/AnalyzerWorkspace';
import { useProfile } from '@/hooks/use-profile';

interface DemoPageClientProps {
  demo: 'male' | 'female';
}

export function DemoPageClient({ demo }: DemoPageClientProps) {
  const { activeProfile, switchProfile, loading: profileLoading } = useProfile();

  React.useEffect(() => {
    if (profileLoading) return;

    const demoId = demo === 'male' ? 'demo-aarav' : 'demo-ananya';

    if (activeProfile?.id !== demoId) {
      switchProfile(demoId);
    }
  }, [demo, activeProfile?.id, profileLoading, switchProfile]);

  // Show loading while switching
  if (profileLoading || (activeProfile?.id !== (demo === 'male' ? 'demo-aarav' : 'demo-ananya'))) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  return <AnalyzerWorkspace />;
}