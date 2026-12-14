'use client';

import * as React from 'react';
import { ALargeSmall, Palette } from 'lucide-react';
import { useProfile } from '@/hooks/use-profile';

/**
 * Fixed accessibility pill rendered by the (user) layout.
 * Toggles are persisted to the active profile's preferences.
 */
export function AccessibilityToggles() {
  const { activeProfile, editProfile } = useProfile();

  const largeText = activeProfile?.preferences.largeText ?? false;
  const colorBlindSafe = activeProfile?.preferences.colorBlindSafe ?? false;

  const toggle = (key: 'largeText' | 'colorBlindSafe') => {
    if (!activeProfile) return;
    void editProfile(activeProfile.id, {
      preferences: {
        ...activeProfile.preferences,
        [key]: !activeProfile.preferences[key],
      },
    });
  };

  if (!activeProfile) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full border border-border bg-canvas-elevated/95 backdrop-blur-sm p-1 shadow-lg"
      role="group"
      aria-label="Accessibility options"
    >
      <button
        type="button"
        onClick={() => toggle('largeText')}
        aria-pressed={largeText}
        title={largeText ? 'Easy / Large Text: ON (click to disable)' : 'Easy / Large Text: OFF (click to enable)'}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          largeText
            ? 'bg-brand text-brand-fg'
            : 'text-fg-muted hover:bg-canvas-sunken hover:text-fg'
        }`}
      >
        <ALargeSmall className="h-4 w-4" />
        <span className="hidden sm:inline">Large Text</span>
      </button>
      <button
        type="button"
        onClick={() => toggle('colorBlindSafe')}
        aria-pressed={colorBlindSafe}
        title={colorBlindSafe ? 'Color-Blind Labels: ON (click to disable)' : 'Color-Blind Labels: OFF (click to enable)'}
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
          colorBlindSafe
            ? 'bg-brand text-brand-fg'
            : 'text-fg-muted hover:bg-canvas-sunken hover:text-fg'
        }`}
      >
        <Palette className="h-4 w-4" />
        <span className="hidden sm:inline">Color-Blind Labels</span>
      </button>
    </div>
  );
}
