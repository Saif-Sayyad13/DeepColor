'use client';

import * as React from 'react';
import { Shield, Cpu, Zap, Database, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useI18n } from '@/lib/i18n';

interface TelemetryBarProps {
  modelLoaded: boolean;
  computeBackend: 'webgpu' | 'wasm' | 'demo' | null;
  modelLoadTime: number;
  lastInferenceTime: number;
  modelCached: boolean;
  className?: string;
}

export function TelemetryBar({
  modelLoaded,
  computeBackend,
  modelLoadTime,
  lastInferenceTime,
  modelCached,
  className,
}: TelemetryBarProps) {
  const { t } = useI18n();
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div
      className={cn(
        'fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:bottom-4 md:w-auto',
        'z-40 transition-all duration-300',
        className
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 rounded-xl border border-border bg-canvas-elevated/95 backdrop-blur-sm shadow-xl',
          'px-3 py-2 min-w-[280px]',
          expanded && 'md:max-w-[400px]'
        )}
        onClick={() => setExpanded(!expanded)}
        role="button"
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-label="Telemetry details"
      >
        {/* Privacy Badge */}
        <div className="flex items-center gap-1.5 text-brand">
          <Shield className="h-4 w-4 flex-shrink-0" />
          <span className="text-xs font-medium hidden sm:inline">{t('telemetry.private')}</span>
        </div>

        {/* Compute Backend */}
        {computeBackend && (
          <Badge
            variant={computeBackend === 'webgpu' ? 'success' : computeBackend === 'demo' ? 'secondary' : 'default'}
            className="gap-1 px-2 py-0.5 text-xs"
          >
            <Zap className="h-3 w-3" />
            {computeBackend.toUpperCase()}
          </Badge>
        )}

        {/* Model Status */}
        <Badge
          variant={modelLoaded ? 'success' : 'default'}
          className="gap-1 px-2 py-0.5 text-xs"
        >
          <Cpu className="h-3 w-3" />
          {modelLoaded ? t('telemetry.modelReady') : t('telemetry.loading')}
        </Badge>

        {/* Cached Indicator */}
        {modelCached && (
          <Badge variant="outline" className="gap-1 px-2 py-0.5 text-xs">
            <Database className="h-3 w-3" />
            {t('telemetry.cached')}
          </Badge>
        )}

        {/* Expand Trigger */}
        <span className="ml-auto flex items-center gap-1 text-fg-subtle">
          {expanded ? (
            <>
              <span className="text-xs">Details</span>
              <svg className="h-4 w-4 rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </>
          ) : (
            <svg className="h-4 w-4 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </span>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="mt-2 rounded-xl border border-border bg-canvas-elevated shadow-xl p-4 min-w-[320px] animate-in fade-in slide-in-from-bottom-2">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-fg-subtle">{t('telemetry.modelLoadTime')}</span>
              <p className="font-mono tabular-nums text-fg">{modelLoadTime.toFixed(0)}ms</p>
            </div>
            <div>
              <span className="text-fg-subtle">{t('telemetry.lastInference')}</span>
              <p className="font-mono tabular-nums text-fg">
                {lastInferenceTime > 0 ? `${lastInferenceTime.toFixed(0)}ms` : '—'}
              </p>
            </div>
            <div>
              <span className="text-fg-subtle">{t('telemetry.computeBackend')}</span>
              <p className="font-medium capitalize text-fg">
                {computeBackend || '—'}
              </p>
            </div>
            <div>
              <span className="text-fg-subtle">{t('telemetry.modelCachedLabel')}</span>
              <p className="font-medium text-fg">
                {modelCached ? 'Yes' : 'No'}
              </p>
            </div>
            <div>
              <span className="text-fg-subtle">{t('telemetry.privacyLabel')}</span>
              <p className="font-medium text-success flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                {t('telemetry.localOnlyLabel')}
              </p>
            </div>
            <div>
              <span className="text-fg-subtle">{t('telemetry.networkLabel')}</span>
              <p className="font-medium text-fg">{t('telemetry.networkLatency')}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
