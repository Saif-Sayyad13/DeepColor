'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { ANALYSIS_STAGES } from '@/lib/constants';
import type { AnalysisStage } from '@/hooks/use-analyzer';
import { useI18n, type TranslationKey } from '@/lib/i18n';

interface LoadingAnalyzerProps {
  stage: AnalysisStage;
  progress: number;
  className?: string;
}

// Map stage IDs to translation keys
const stageTranslationKeys: Record<AnalysisStage, { label: string; description: string }> = {
  load: { label: 'skinAnalysis.loadingModel', description: 'skinAnalysis.loadingModel' },
  detect: { label: 'skinAnalysis.detectingFace', description: 'skinAnalysis.detectingFace' },
  preprocess: { label: 'skinAnalysis.preprocessing', description: 'skinAnalysis.preprocessing' },
  infer: { label: 'skinAnalysis.analyzing', description: 'skinAnalysis.analyzing' },
  palette: { label: 'skinAnalysis.generatingPalette', description: 'skinAnalysis.generatingPalette' },
  complete: { label: 'skinAnalysis.completeStage', description: 'skinAnalysis.complete' },
};

const stageIcons: Record<AnalysisStage, React.ReactNode> = {
  load: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </svg>
  ),
  detect: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  preprocess: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M8 11h8" />
      <path d="M8 7h8" />
    </svg>
  ),
  infer: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Z" />
      <path d="M12 18h.01" />
    </svg>
  ),
  palette: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.115-.281-.319-.438-.766-.63-1.227a4.24 4.24 0 0 1-1.177-2.375 3.81 3.81 0 0 1 .094-1.705 12.04 12.04 0 0 0 3.267.43c1.836 0 3.416-1.43 3.416-3.35 0-1.693-1.228-3.086-2.824-3.527.544-.205.853-.71.63-1.227a1.68 1.68 0 0 0-.437-1.115C18.168 2.746 17.446 2 16.52 2c-.465 0-.92.184-1.26.514-.166.166-.46.166-.627 0A12.48 12.48 0 0 0 12 2Z" />
    </svg>
  ),
  complete: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
};

export function LoadingAnalyzer({ stage, progress, className }: LoadingAnalyzerProps) {
  const { t } = useI18n();
  const currentStageIndex = ANALYSIS_STAGES.findIndex(s => s.id === stage);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Overall Progress Bar */}
      <div className="h-2 bg-canvas-sunken rounded-full overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div
          className="h-full bg-brand rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Stage Steps */}
      <div className="space-y-3" role="list" aria-label="Analysis stages">
        {ANALYSIS_STAGES.map((stageInfo, index) => {
          const isComplete = index < currentStageIndex;
          const isCurrent = index === currentStageIndex;
          const isPending = index > currentStageIndex;
          const translations = stageTranslationKeys[stageInfo.id as AnalysisStage];

          return (
            <div
              key={stageInfo.id}
              className={cn(
                'flex items-center gap-3 transition-all duration-300',
                isCurrent && 'animate-pulse'
              )}
              role="listitem"
            >
              {/* Step Indicator */}
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full flex-shrink-0">
                <div
                  className={cn(
                    'absolute inset-0 rounded-full border-2 transition-all duration-300',
                    isComplete && 'bg-brand border-brand',
                    isCurrent && 'bg-brand/10 border-brand animate-pulse-ring',
                    isPending && 'bg-canvas-sunken border-border'
                  )}
                />
                {isComplete ? (
                  <svg className="h-5 w-5 text-brand-fg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : isCurrent ? (
                  <div className="relative">
                    {stageIcons[stageInfo.id as AnalysisStage]}
                    <div className="absolute inset-0 rounded-full border-2 border-brand/30 animate-ping" />
                  </div>
                ) : (
                  <span className="text-sm font-medium text-fg-subtle">{index + 1}</span>
                )}
              </div>

              {/* Stage Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'font-medium text-sm',
                    isComplete && 'text-fg',
                    isCurrent && 'text-brand',
                    isPending && 'text-fg-subtle'
                  )}>
                    {t(translations.label as TranslationKey)}
                  </span>
                  {isCurrent && (
                    <span className="text-xs font-mono tabular-nums text-brand">
                      {progress}%
                    </span>
                  )}
                </div>
                <p className={cn(
                  'text-xs mt-0.5',
                  isComplete && 'text-fg-muted',
                  isCurrent && 'text-brand/80',
                  isPending && 'text-fg-subtle'
                )}>
                  {t(translations.description as TranslationKey)}
                </p>
              </div>

              {/* Progress indicator for current stage */}
              {isCurrent && (
                <div className="w-24 h-1.5 bg-canvas-sunken rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full animate-progress"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Add custom animation for progress ring
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse-ring {
      0% { transform: scale(1); opacity: 0.5; }
      50% { transform: scale(1.1); opacity: 0.2; }
      100% { transform: scale(1); opacity: 0.5; }
    }
    .animate-pulse-ring {
      animation: pulse-ring 1.5s ease-in-out infinite;
    }
    @keyframes progress {
      0% { width: 0%; }
      100% { width: 100%; }
    }
    .animate-progress {
      animation: progress 2s ease-in-out infinite;
    }
  `;
  document.head.appendChild(style);
}