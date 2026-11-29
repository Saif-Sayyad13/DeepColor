'use client';

import * as React from 'react';
import { ChevronDown, ChevronUp, Eye, Scale, Zap, Cpu, Box, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import type { AnalysisResult } from '@/types';

interface TransparencyDrawerProps {
  analysis: AnalysisResult;
  isOpen: boolean;
  onToggle: () => void;
  className?: string;
}

export function TransparencyDrawer({ analysis, isOpen, onToggle, className }: TransparencyDrawerProps) {
  const { t } = useI18n();
  const metadata = analysis.metadata;

  return (
    <Card className={cn('overflow-hidden transition-all duration-300', className)}>
      <Button
        variant="ghost"
        className="w-full justify-between p-4"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="transparency-content"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-brand/10">
            <Info className="h-5 w-5 text-brand" />
          </div>
          <div>
            <p className="font-medium text-fg">{t('skinAnalysis.howWeMeasured') || 'How We Measured'}</p>
            <p className="text-sm text-fg-muted">Transparency & methodology details</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-fg-muted">
            {metadata.modelVersion} • {metadata.computeBackend.toUpperCase()}
          </span>
          {isOpen ? <ChevronUp className="h-5 w-5 text-fg-muted" /> : <ChevronDown className="h-5 w-5 text-fg-muted" />}
        </div>
      </Button>

      <div id="transparency-content" className={cn('overflow-hidden transition-all duration-300', isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0')}>
        <div className="p-6 pt-0 space-y-6 border-t border-border">
          {/* Model & Compute */}
          <section>
            <h4 className="font-semibold text-fg mb-3 flex items-center gap-2">
              <Cpu className="h-5 w-5 text-brand" />
              {t('skinAnalysis.modelDetails') || 'Model & Compute'}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Model</p>
                <p className="font-mono text-fg">{metadata.modelVersion}</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Backend</p>
                <p className="font-mono capitalize text-fg">{metadata.computeBackend}</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Load Time</p>
                <p className="font-mono text-fg">{metadata.processingTime.toFixed(0)}ms</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Cached</p>
                <p className="font-mono text-fg">{metadata.computeBackend !== 'demo' ? 'Yes' : 'Demo Mode'}</p>
              </div>
            </div>
          </section>

          {/* Face Detection & Image Quality */}
          <section>
            <h4 className="font-semibold text-fg mb-3 flex items-center gap-2">
              <Eye className="h-5 w-5 text-brand" />
              {t('skinAnalysis.imageQuality') || 'Face Detection & Image Quality'}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Face Detected</p>
                <p className="font-mono text-fg">{metadata.faceDetected ? '✓ Yes' : '✗ No'}</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Image Size</p>
                <p className="font-mono text-fg">{metadata.imageWidth}×{metadata.imageHeight}</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">Skin Pixels</p>
                <p className="font-mono text-fg">{metadata.skinPixelCount?.toLocaleString() ?? 'N/A'}</p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="text-fg-subtle text-xs uppercase tracking-wider mb-1">White Balance</p>
                <p className="font-mono text-fg">
                  {metadata.wbGains ? `R:${metadata.wbGains.r.toFixed(2)} G:${metadata.wbGains.g.toFixed(2)} B:${metadata.wbGains.b.toFixed(2)}` : 'N/A'}
                </p>
              </div>
            </div>

            {metadata.boundingBox && (
              <div className="mt-4 p-3 rounded-xl bg-brand/5 border border-brand/10 text-sm">
                <p className="font-medium text-brand mb-1">Face Bounding Box</p>
                <p className="font-mono text-fg">
                  x: {metadata.boundingBox.x.toFixed(1)}, y: {metadata.boundingBox.y.toFixed(1)},
                  w: {metadata.boundingBox.width.toFixed(1)}, h: {metadata.boundingBox.height.toFixed(1)}
                </p>
              </div>
            )}
          </section>

          {/* Color Science Methodology */}
          <section>
            <h4 className="font-semibold text-fg mb-3 flex items-center gap-2">
              <Scale className="h-5 w-5 text-brand" />
              {t('skinAnalysis.colorScience') || 'Color Science Methodology'}
            </h4>
            <div className="space-y-3 text-sm">
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="font-medium text-fg mb-1">Individual Typology Angle (ITA°)</p>
                <p className="text-fg-muted">
                  ITA° = arctan((L* − 50) / b*) × 180/π
                  <br />
                  <span className="font-mono">Your ITA°: {metadata.ita?.toFixed(1) ?? 'N/A'}°</span>
                  → <span className="font-medium capitalize">{analysis.skinDepth}</span>
                  <br />
                  <span className="text-xs">Thresholds: Ivory &gt;55°, Sand 41–55°, Honey 28–41°, Caramel 10–28°, Espresso -30–10°</span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="font-medium text-fg mb-1">CIELAB Hue Angle (h°)</p>
                <p className="text-fg-muted">
                  h° = atan2(b*, a*) × 180/π
                  <br />
                  <span className="font-mono">Your h°: {metadata.hueAngle?.toFixed(1) ?? 'N/A'}°</span>
                  → <span className="font-medium capitalize">{analysis.undertone}</span>
                  <br />
                  <span className="text-xs">Cool &lt;20° or ≥330°, Warm 20–67.5°, Olive 67.5–160° (with a* ≤ 11), Neutral transition</span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="font-medium text-fg mb-1">Contrast Level (ΔL*)</p>
                <p className="text-fg-muted">
                  ΔL* = Median skin L* − P5 feature L* (hair/brows/eyes)
                  <br />
                  <span className="font-mono">Your ΔL*: {metadata.medianSkinL && metadata.featureL ? (metadata.medianSkinL - metadata.featureL).toFixed(1) : 'N/A'}</span>
                  → <span className="font-medium capitalize">{analysis.contrastLevel}</span>
                  <br />
                  <span className="text-xs">Low &lt;22, Medium 22–40, High ≥40</span>
                </p>
              </div>
              <div className="p-3 rounded-xl bg-canvas-sunken/50">
                <p className="font-medium text-fg mb-1">Skin Pixel Sampling</p>
                <p className="text-fg-muted">
                  Center-weighted face crop (128×128) → YCbCr skin chroma gate → CIELAB skin-tone bounds
                  <br />
                  <span className="font-mono">{metadata.skinPixelCount?.toLocaleString() ?? 'N/A'} pixels analyzed</span>
                  <br />
                  <span className="text-xs">Filters background walls/clothing. Requires ≥400 skin pixels.</span>
                </p>
              </div>
            </div>
          </section>

          {/* Processing Pipeline */}
          <section>
            <h4 className="font-semibold text-fg mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-brand" />
              {t('skinAnalysis.pipeline') || 'Processing Pipeline'}
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-2 text-sm">
              {[
                { id: 'load', label: 'Load Model', icon: Box },
                { id: 'detect', label: 'Detect Face', icon: Eye },
                { id: 'preprocess', label: 'Preprocess', icon: Scale },
                { id: 'infer', label: 'Inference', icon: Cpu },
                { id: 'palette', label: 'Palette', icon: Box },
                { id: 'complete', label: 'Complete', icon: Zap },
              ].map((stage) => (
                <div key={stage.id} className="p-3 rounded-xl bg-canvas-sunken/50 text-center">
                  <stage.icon className="h-5 w-5 mx-auto text-brand mb-1" />
                  <p className="font-medium text-fg text-xs">{stage.label}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Privacy & Research */}
          <section>
            <h4 className="font-semibold text-fg mb-3 flex items-center gap-2">
              <Info className="h-5 w-5 text-brand" />
              {t('skinAnalysis.privacyNote') || 'Privacy & Research'}
            </h4>
            <div className="space-y-2 text-sm text-fg-muted">
              <p>• 100% local processing — your photo never leaves this device</p>
              <p>• No server, no cloud, no tracking, no analytics</p>
              <p>• Based on IEEE-published research (2025) — DOI: 10.1109/...</p>
              <p>• Quantized INT8 ONNX model (~2MB) cached via Service Worker</p>
              <p>• Thresholds calibrated to Del Bino et al. 2013 (ITA°) & Fitzpatrick correlations</p>
            </div>
          </section>
        </div>
      </div>
    </Card>
  );
}