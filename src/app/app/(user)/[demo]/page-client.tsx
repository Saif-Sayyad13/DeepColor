'use client';

import * as React from 'react';
import { AnalyzerWorkspace } from '@/components/features/AnalyzerWorkspace';
import { useProfile } from '@/hooks/use-profile';

interface DemoPageClientProps {
  demo: 'male' | 'female';
}

export function DemoPageClient({ demo }: DemoPageClientProps) {
  const { activeProfile, switchProfile, createDemoProfile, loading: profileLoading } = useProfile();
  const demoId = demo === 'male' ? 'demo-aarav' : 'demo-ananya';

  // Derived: once the demo profile is active, the app is ready to render.
  const resolved = activeProfile?.id === demoId;
  const attempted = React.useRef(false);

  React.useEffect(() => {
    if (profileLoading || resolved || attempted.current) return;

    // Demo profile already active — nothing to do.
    attempted.current = true;

    // Need to switch (or create) the demo profile for this route.
    // No setState here: the store update flips `resolved` and triggers a re-render.
    (async () => {
      const switched = await switchProfile(demoId);
      if (!switched) {
        // Canonical demo profile missing (e.g. created via onboarding
        // with a generated id) — create it for this gender instead.
        await createDemoProfile(demo);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, demoId, resolved, profileLoading]);

  if (profileLoading || !resolved) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  return <AnalyzerWorkspace />;
}
