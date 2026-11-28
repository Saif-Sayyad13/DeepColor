'use client';

import * as React from 'react';
import { Download, Copy, Share2, ChevronDown, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ColorSwatch, ColorSwatchGrid } from '@/components/features/ColorSwatch';
import { cn, getTextColorForBackground } from '@/lib/utils';
import type { AnalysisResult, OutfitRecommendation } from '@/types';
import { SKIN_DEPTHS } from '@/types';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { exportToStoryCard } from '@/lib/export';

interface PaletteDisplayProps {
  analysis: AnalysisResult;
  onExport?: (format: 'json' | 'csv' | 'png' | 'pdf') => void;
  onShare?: () => void;
  onCopyAll?: () => void;
  onExportStoryCard?: (outfit?: OutfitRecommendation) => void;
  bestOutfit?: OutfitRecommendation | null;
  compact?: boolean;
  className?: string;
}

export function PaletteDisplay({
  analysis,
  onExport,
  onShare,
  onCopyAll,
  onExportStoryCard,
  bestOutfit,
  compact = false,
  className,
}: PaletteDisplayProps) {
  const toneInfo = SKIN_DEPTHS[analysis.skinDepth];
  const allColors = analysis.palette.all;

  if (compact) {
    return (
      <div className={cn('flex flex-col gap-3', className)}>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2 rounded-lg px-3 py-2 bg-brand/10 border border-brand/20"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: toneInfo.hex }}
            />
            <span className="text-sm font-medium text-brand">{toneInfo.name}</span>
            <span className="text-xs text-brand/70">
              {(analysis.confidence * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <ColorSwatchGrid colors={allColors} size="sm" columns={8} gap={2} />
      </div>
    );
  }

  return (
    <Card className={cn('overflow-hidden', className)}>
      {/* Header with skin tone badge */}
      <div className="flex items-center justify-between p-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3 bg-brand/5 border border-brand/10"
            style={{
              backgroundColor: `${toneInfo.hex}15`,
              borderColor: `${toneInfo.borderHex}40`,
            }}
          >
            <div
              className="w-10 h-10 rounded-lg border flex-shrink-0"
              style={{
                backgroundColor: toneInfo.hex,
                borderColor: toneInfo.borderHex,
              }}
            />
            <div>
              <h3 className="text-lg font-semibold text-fg">{toneInfo.name}</h3>
              <p className="text-sm text-fg-muted">{toneInfo.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 text-success text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
              </span>
              {(analysis.confidence * 100).toFixed(1)}%
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-canvas-sunken text-xs font-mono tabular-nums text-fg-muted">
              {analysis.metadata.processingTime.toFixed(0)}ms
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-canvas-sunken text-xs font-medium capitalize text-fg-muted">
              {analysis.metadata.computeBackend.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Colors */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-medium text-fg-muted uppercase tracking-wider">Primary</h4>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => onExport?.('png')}>
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onCopyAll}>
              <Copy className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onExportStoryCard?.(bestOutfit ?? undefined)} title="Share 9:16 Story Card">
              <Smartphone className="h-4 w-4" />
            </Button>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="ghost" size="sm">
                  <Share2 className="h-4 w-4" />
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content className="min-w-[160px]">
                <DropdownMenu.Item onClick={() => onExport?.('json')}>
                  Export JSON
                </DropdownMenu.Item>
                <DropdownMenu.Item onClick={() => onExport?.('csv')}>
                  Export CSV
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Item onClick={() => onExport?.('png')}>
                  Download PNG
                </DropdownMenu.Item>
                <DropdownMenu.Item onClick={() => onExport?.('pdf')}>
                  Download PDF
                </DropdownMenu.Item>
                <DropdownMenu.Separator />
                <DropdownMenu.Item onClick={() => onExportStoryCard?.(bestOutfit ?? undefined)}>
                  <Smartphone className="h-4 w-4 mr-2" />
                  Share 9:16 Story Card
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </div>
        </div>
        <ColorSwatchGrid
          colors={analysis.palette.primary}
          labels={['Primary 1', 'Primary 2', 'Primary 3']}
          size="lg"
          columns={3}
        />
      </div>

      {/* Secondary Colors */}
      <div className="p-6 border-b border-border">
        <h4 className="text-sm font-medium text-fg-muted uppercase tracking-wider mb-4">Secondary</h4>
        <ColorSwatchGrid
          colors={analysis.palette.secondary}
          labels={['Secondary 1', 'Secondary 2', 'Secondary 3']}
          size="md"
          columns={3}
        />
      </div>

      {/* Neutrals */}
      <div className="p-6">
        <h4 className="text-sm font-medium text-fg-muted uppercase tracking-wider mb-4">Neutrals</h4>
        <ColorSwatchGrid
          colors={analysis.palette.neutrals}
          labels={['Neutral 1', 'Neutral 2']}
          size="md"
          columns={2}
        />
      </div>

      {/* Metadata footer */}
      <div className="px-6 py-4 bg-canvas-sunken border-t border-border">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-fg-subtle">Model</span>
            <p className="font-mono text-fg">{analysis.metadata.modelVersion}</p>
          </div>
          <div>
            <span className="text-fg-subtle">Backend</span>
            <p className="font-mono capitalize text-fg">{analysis.metadata.computeBackend}</p>
          </div>
          <div>
            <span className="text-fg-subtle">Face Detected</span>
            <p className="font-mono text-fg">{analysis.metadata.faceDetected ? 'Yes' : 'No'}</p>
          </div>
          <div>
            <span className="text-fg-subtle">Date</span>
            <p className="font-mono text-fg">
              {new Date(analysis.timestamp).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
