'use client';

import * as React from 'react';
import { AnalyzerWorkspace } from '@/components/features/AnalyzerWorkspace';
import { useProfile } from '@/hooks/use-profile';

interface DemoPageClientProps {
  demo: 'male' | 'female';
}

export function DemoPageClient({ demo }: DemoPageClientProps) {
  const { activeProfile, switchProfile, createDemoProfile, loading: profileLoading } = useProfile();
  const [pending, setPending] = React.useState(false);
  const demoId = demo === 'male' ? 'demo-aarav' : 'demo-ananya';
  const [resolved, setResolved] = React.useState(false);

  React.useEffect(() => {
    if (profileLoading || pending) return;

    // Demo profile already active — nothing to do.
    if (activeProfile?.id === demoId) {
      setResolved(true);
      return;
    }

    // Need to switch (or create) the demo profile for this route.
    setPending(true);
    let cancelled = false;
    (async () => {
      const switched = await switchProfile(demoId);
      if (!switched) {
        // Canonical demo profile missing (e.g. created via onboarding
        // with a generated id) — create it for this gender instead.
        await createDemoProfile(demo);
      }
      if (!cancelled) {
        setPending(false);
        setResolved(true);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, demoId, activeProfile?.id, profileLoading, pending]);

  if (profileLoading || (pending && !resolved)) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  return <AnalyzerWorkspace />;
}
