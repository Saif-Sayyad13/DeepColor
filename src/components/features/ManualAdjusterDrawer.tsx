'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal, RotateCcw, CheckCircle, AlertCircle, Eye, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import type { AnalysisResult, SkinDepth, Undertone, ContrastLevel } from '@/types';
import { SKIN_DEPTHS, SKIN_DEPTH_ORDER, UNDERTONES, UNDERTONE_ORDER, CONTRAST_LEVELS, CONTRAST_ORDER } from '@/types';

interface ManualAdjusterDrawerProps {
  analysis: AnalysisResult;
  isOpen: boolean;
  onToggle: () => void;
  onApplyOverride: (override: { skinDepth?: SkinDepth; undertone?: Undertone; contrastLevel?: ContrastLevel }) => void;
  onResetOverride: () => void;
  className?: string;
}

export function ManualAdjusterDrawer({
  analysis,
  isOpen,
  onToggle,
  onApplyOverride,
  onResetOverride,
  className,
}: ManualAdjusterDrawerProps) {
  const { t } = useI18n();
  // Initialize state from analysis override - use lazy initializer to avoid useEffect sync
  const [localOverride, setLocalOverride] = React.useState<{
    skinDepth?: SkinDepth;
    undertone?: Undertone;
    contrastLevel?: ContrastLevel;
  }>(() => analysis.metadata.override || { skinDepth: undefined, undertone: undefined, contrastLevel: undefined });

  const hasOverride = analysis.metadata.override && (
    analysis.metadata.override.skinDepth ||
    analysis.metadata.override.undertone ||
    analysis.metadata.override.contrastLevel
  );

  const handleSkinDepthChange = (value: SkinDepth | undefined) => {
    setLocalOverride(prev => ({ ...prev, skinDepth: value }));
  };

  const handleUndertoneChange = (value: Undertone | undefined) => {
    setLocalOverride(prev => ({ ...prev, undertone: value }));
  };

  const handleContrastChange = (value: ContrastLevel | undefined) => {
    setLocalOverride(prev => ({ ...prev, contrastLevel: value }));
  };

  const handleApply = () => {
    onApplyOverride(localOverride);
    onToggle();
  };

  const handleReset = () => {
    setLocalOverride({});
    onResetOverride();
  };

  const isModified = localOverride.skinDepth || localOverride.undertone || localOverride.contrastLevel;

  return (
    <Card className={cn('overflow-hidden transition-all duration-300', className)}>
      <Button
        variant={hasOverride ? 'secondary' : 'ghost'}
        className="w-full justify-between p-4"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="adjuster-content"
      >
        <div className="flex items-center gap-3">
          <div className={cn('p-2 rounded-lg', hasOverride ? 'bg-warning/10' : 'bg-brand/10')}>
            <SlidersHorizontal className={cn('h-5 w-5', hasOverride ? 'text-warning' : 'text-brand')} />
          </div>
          <div>
            <p className="font-medium text-fg">{t('skinAnalysis.manualAdjuster') || 'Not Quite Right? Adjust Manually'}</p>
            <p className="text-sm text-fg-muted">
              {hasOverride
                ? `${t('skinAnalysis.overrideActive') || 'Override active'} — ${t('skinAnalysis.clickToModify') || 'Click to modify'}`
                : t('skinAnalysis.overrideInactive') || 'Override AI classification if needed'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasOverride && (
            <Badge variant="secondary" className="bg-warning/10 text-warning">
              <AlertCircle className="h-3 w-3 mr-1" />
              Override Active
            </Badge>
          )}
          {isOpen ? <ChevronUp className="h-5 w-5 text-fg-muted" /> : <ChevronDown className="h-5 w-5 text-fg-muted" />}
        </div>
      </Button>

      <div id="adjuster-content" className={cn('overflow-hidden transition-all duration-300', isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0')}>
        <div className="p-6 pt-0 space-y-6 border-t border-border">
          {/* Skin Depth Selector */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <Label className="font-medium text-fg flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: SKIN_DEPTHS[analysis.skinDepth].hex }} />
                {t('skinAnalysis.skinDepth') || 'Skin Depth'}
              </Label>
              <Badge variant="secondary" className="text-xs">
                AI: {SKIN_DEPTHS[analysis.skinDepth].name}
              </Badge>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {SKIN_DEPTH_ORDER.map((depth) => {
                const info = SKIN_DEPTHS[depth];
                const isSelected = localOverride.skinDepth === depth || (!localOverride.skinDepth && analysis.skinDepth === depth);
                return (
                  <button
                    key={depth}
                    type="button"
                    onClick={() => handleSkinDepthChange(isSelected ? undefined : depth)}
                    className={cn(
                      'p-3 rounded-xl text-center transition-all',
                      isSelected
                        ? 'bg-brand border-2 border-brand text-brand-fg shadow-lg'
                        : 'bg-canvas-sunken/50 border border-border hover:border-brand/50'
                    )}
                    style={{
                      borderColor: isSelected ? info.borderHex : undefined,
                    }}
                  >
                    <div
                      className="w-8 h-8 rounded-lg mx-auto mb-1.5 border-2"
                      style={{
                        backgroundColor: info.hex,
                        borderColor: info.borderHex,
                      }}
                    />
                    <p className="text-xs font-medium capitalize">{info.name}</p>
                  </button>
                );
              })}
            </div>
            {localOverride.skinDepth && (
              <p className="text-xs text-brand mt-2 text-center">
                Override: {SKIN_DEPTHS[localOverride.skinDepth].name}
              </p>
            )}
          </section>

          {/* Undertone Selector */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <Label className="font-medium text-fg flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: UNDERTONES[analysis.undertone].hex }} />
                {t('skinAnalysis.undertone') || 'Undertone'}
              </Label>
              <Badge variant="secondary" className="text-xs">
                AI: {UNDERTONES[analysis.undertone].name}
              </Badge>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {UNDERTONE_ORDER.map((tone) => {
                const info = UNDERTONES[tone];
                const isSelected = localOverride.undertone === tone || (!localOverride.undertone && analysis.undertone === tone);
                return (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => handleUndertoneChange(isSelected ? undefined : tone)}
                    className={cn(
                      'p-3 rounded-xl text-center transition-all',
                      isSelected
                        ? 'bg-brand border-2 border-brand text-brand-fg shadow-lg'
                        : 'bg-canvas-sunken/50 border border-border hover:border-brand/50'
                    )}
                  >
                    <div
                      className="w-8 h-8 rounded-lg mx-auto mb-1.5 border-2"
                      style={{
                        backgroundColor: info.hex,
                        borderColor: info.hex,
                      }}
                    />
                    <p className="text-xs font-medium capitalize">{info.name}</p>
                    <p className="text-[10px] text-fg-subtle mt-0.5">{info.characteristics[0]}</p>
                  </button>
                );
              })}
            </div>
            {localOverride.undertone && (
              <p className="text-xs text-brand mt-2 text-center">
                Override: {UNDERTONES[localOverride.undertone].name}
              </p>
            )}
          </section>

          {/* Contrast Level Selector */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <Label className="font-medium text-fg flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: CONTRAST_LEVELS[analysis.contrastLevel].hex }} />
                {t('skinAnalysis.contrast') || 'Contrast Level'}
              </Label>
              <Badge variant="secondary" className="text-xs">
                AI: {CONTRAST_LEVELS[analysis.contrastLevel].name}
              </Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {CONTRAST_ORDER.map((level) => {
                const info = CONTRAST_LEVELS[level];
                const isSelected = localOverride.contrastLevel === level || (!localOverride.contrastLevel && analysis.contrastLevel === level);
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleContrastChange(isSelected ? undefined : level)}
                    className={cn(
                      'p-3 rounded-xl text-center transition-all',
                      isSelected
                        ? 'bg-brand border-2 border-brand text-brand-fg shadow-lg'
                        : 'bg-canvas-sunken/50 border border-border hover:border-brand/50'
                    )}
                  >
                    <div
                      className="w-10 h-10 rounded-lg mx-auto mb-1.5 border-2 flex items-center justify-center"
                      style={{
                        backgroundColor: info.hex,
                        borderColor: info.hex,
                      }}
                    >
                      <span className="font-bold text-xs">{level === 'low' ? 'L' : level === 'medium' ? 'M' : 'H'}</span>
                    </div>
                    <p className="text-xs font-medium capitalize">{info.name}</p>
                    <p className="text-[10px] text-fg-subtle mt-0.5">{info.description}</p>
                  </button>
                );
              })}
            </div>
            {localOverride.contrastLevel && (
              <p className="text-xs text-brand mt-2 text-center">
                Override: {CONTRAST_LEVELS[localOverride.contrastLevel].name}
              </p>
            )}
          </section>

          {/* Preview of overridden palette */}
          {isModified && (
            <section className="p-4 rounded-xl bg-brand/5 border border-brand/10">
              <div className="flex items-center gap-2 mb-3">
                <Palette className="h-5 w-5 text-brand" />
                <span className="font-medium text-brand">{t('skinAnalysis.previewOverride') || 'Preview with Override'}</span>
              </div>
              <p className="text-sm text-fg-muted mb-3">
                {t('skinAnalysis.previewOverrideDesc') || 'Colors below reflect your manual adjustments. Click Apply to regenerate palette.'}
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  ...(localOverride.skinDepth ? [localOverride.skinDepth] : [analysis.skinDepth]),
                  ...(localOverride.undertone ? [localOverride.undertone] : [analysis.undertone]),
                ].flatMap((key) => {
                  const depth = localOverride.skinDepth || analysis.skinDepth;
                  const tone = localOverride.undertone || analysis.undertone;
                  const skinInfo = SKIN_DEPTHS[depth];
                  const undertoneInfo = UNDERTONES[tone];
                  const glowColors = [...skinInfo.palette.glow, ...undertoneInfo.glowColors].slice(0, 8);
                  return glowColors.map((color, i) => (
                    <div
                      key={`${key}-${i}`}
                      className="w-10 h-10 rounded-lg border flex-shrink-0"
                      style={{ backgroundColor: color, borderColor: color }}
                      title={color}
                    />
                  ));
                })}
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
            <Button
              variant="primary"
              className="flex-1"
              onClick={handleApply}
              disabled={!isModified}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              {t('skinAnalysis.applyOverride') || 'Apply Override'}
            </Button>
            {hasOverride && (
              <Button
                variant="danger"
                className="flex-1"
                onClick={handleReset}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                {t('skinAnalysis.resetOverride') || 'Reset to AI Result'}
              </Button>
            )}
          </div>

          {/* Explanation */}
          <div className="p-3 rounded-xl bg-canvas-sunken/50 text-sm text-fg-muted">
            <p className="font-medium text-fg mb-1">{t('skinAnalysis.overrideExplanation') || 'How Override Works'}</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Changes only affect color recommendations, not the stored analysis</li>
              <li>Original AI result remains in history with confidence score</li>
              <li>Override is saved per-analysis and can be reset anytime</li>
              <li>Exported data includes both AI result and override</li>
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}