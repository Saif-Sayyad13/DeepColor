'use client';

import * as React from 'react';
import { ImageUploader } from '@/components/features/ImageUploader';
import { CameraCapture } from '@/components/features/CameraCapture';
import { LoadingAnalyzer } from '@/components/features/LoadingAnalyzer';
import { PaletteDisplay } from '@/components/features/PaletteDisplay';
import { ToneBadge } from '@/components/features/ToneBadge';
import { TelemetryBar } from '@/components/features/TelemetryBar';
import { HistoryDrawer } from '@/components/features/HistoryDrawer';
import { CommandPalette } from '@/components/ui/command-palette';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { useAnalyzer } from '@/hooks/use-analyzer';
import { useHistory } from '@/hooks/use-history';
import { useModel } from '@/hooks/use-model';
import { useTelemetry } from '@/hooks/use-telemetry';
import { registerDefaultShortcuts, initKeyboardShortcuts } from '@/lib/shortcuts';
import { SAMPLE_IMAGES } from '@/lib/constants';
import type { AnalysisResult, AnalysisStage, SampleImage } from '@/types';
import { SKIN_DEPTHS, SKIN_DEPTH_ORDER } from '@/types';

export function AnalyzerWorkspace() {
  const {
    stage,
    progress,
    imageDataUrl,
    result,
    error,
    isAnalyzing,
    setImageFromFile,
    setImageFromSample,
    setImageFromCamera,
    reset,
    retry,
    loadSampleImages,
  } = useAnalyzer();

  const {
    analyses,
    loading: historyLoading,
    filters,
    setFilters,
    removeAnalysis,
    getStats,
  } = useHistory();

  const {
    status: modelStatus,
    backend,
    loadTime,
    isReady: modelReady,
    isDemoMode,
  } = useModel();

  const {
    formatInferenceTime,
    formatConfidence,
  } = useTelemetry();

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);
  const [samples, setSamples] = React.useState<SampleImage[]>([...SAMPLE_IMAGES] as SampleImage[]);
  const [lastInferenceTime, setLastInferenceTime] = React.useState(0);

  // Wrap setFilters to accept Partial<HistoryFilters>
  const handleFiltersChange = React.useCallback((partialFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...partialFilters }));
  }, [setFilters]);

  // Initialize keyboard shortcuts
  React.useEffect(() => {
    const cleanup = initKeyboardShortcuts();
    return cleanup;
  }, []);

  const exportCurrent = React.useCallback(async (format: 'json' | 'csv' | 'png' | 'pdf') => {
    if (!result) return;
    const { exportToJSON, exportToCSV, exportToPNG, exportToPDF, downloadBlob, generateFilename } = await import('@/lib/export');

    let blob: Blob;
    switch (format) {
      case 'json': blob = new Blob([exportToJSON([result], { format: 'json', includeImage: true, includeMetadata: true })], { type: 'application/json' }); break;
      case 'csv': blob = new Blob([exportToCSV([result])], { type: 'text/csv' }); break;
      case 'png': blob = await exportToPNG(result, { format: 'png', includeImage: true, includeMetadata: true }); break;
      case 'pdf': blob = await exportToPDF(result, { format: 'pdf', includeImage: true, includeMetadata: true }); break;
    }

    await downloadBlob(blob, generateFilename(result, format));
  }, [result]);

  // Register default shortcuts
  React.useEffect(() => {
    registerDefaultShortcuts({
      newAnalysis: () => { reset(); setImageFromFile(new File([''], '')); },
      openHistory: () => setHistoryOpen(true),
      openFavorites: () => {}, // TODO
      exportCurrent: () => result && exportCurrent('png'),
      openCommandPalette: () => setCommandPaletteOpen(true),
      toggleTheme: () => {}, // TODO
    });
  }, [result, reset, exportCurrent, setImageFromFile]);

  const handleFileSelect = React.useCallback((file: File) => {
    if (file.size === 0) {
      reset();
      return;
    }
    setImageFromFile(file);
  }, [setImageFromFile, reset]);

  const handleSampleClick = React.useCallback(async (sampleId: string) => {
    const sample = samples.find(s => s.id === sampleId);
    if (sample) await setImageFromSample(sample);
  }, [samples, setImageFromSample]);

  const handleCameraCapture = React.useCallback((dataUrl: string, videoElement: HTMLVideoElement) => {
    setImageFromCamera(dataUrl, videoElement);
  }, [setImageFromCamera]);

  const handleExport = React.useCallback((analysis: AnalysisResult, format: 'json' | 'csv' | 'png' | 'pdf') => {
    // This would need the export functions - simplified for now
    console.log('Export:', analysis.id, format);
  }, []);

  const handleView = React.useCallback((analysis: AnalysisResult) => {
    // Navigate to detail view or expand in history
    console.log('View:', analysis.id);
  }, []);

  const handleDelete = React.useCallback((id: string) => {
    removeAnalysis(id);
  }, [removeAnalysis]);

  // Load samples on mount
  React.useEffect(() => {
    loadSampleImages().then(setSamples);
  }, [loadSampleImages]);

  const stats = getStats();

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-canvas-elevated/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2" aria-label="DeepColor Home">
                <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
                  <svg className="w-5 h-5 text-brand-fg" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                  </svg>
                </div>
                <span className="text-xl font-semibold text-fg">DeepColor</span>
              </Link>

              <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
                <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
                  History
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCommandPaletteOpen(true)}>
                  Commands
                </Button>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => setCommandPaletteOpen(true)} aria-label="Command palette (⌘K)">
                <kbd className="px-2 py-1 text-xs font-mono bg-canvas-sunken border border-border rounded">⌘K</kbd>
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setHistoryOpen(true)} className="gap-1">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                History
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid lg:grid-cols-[1fr_380px] gap-8">
          {/* Left: Analyzer Workspace */}
          <div className="space-y-6">
            {/* Hero / Upload Section */}
            <Card className="overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-fg tracking-tight">Analyze Skin Tone</h1>
                  <p className="text-fg-muted mt-1">Upload a photo or use your camera to get personalized color recommendations</p>
                </div>

                <ImageUploader
                  onFileSelect={handleFileSelect}
                  onCameraClick={() => setCameraOpen(true)}
                  onSampleClick={handleSampleClick}
                  samples={samples}
                  currentImage={imageDataUrl}
                  disabled={isAnalyzing}
                />

                {error && (
                  <div className="mt-4 p-4 rounded-lg bg-error/10 border border-error/20 flex items-center gap-3">
                    <svg className="h-5 w-5 text-error flex-shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                    <p className="text-error text-sm">{error}</p>
                    <Button variant="ghost" size="sm" onClick={retry}>Try Again</Button>
                  </div>
                )}
              </div>
            </Card>

            {/* Loading Analyzer */}
            {(isAnalyzing || (stage !== 'load' && stage !== 'complete')) && (
              <Card>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-fg">Analyzing...</h2>
                    <Badge variant="secondary" className="text-xs">
                      Stage: {stage}
                    </Badge>
                  </div>
                  <LoadingAnalyzer stage={stage} progress={progress} />
                </div>
              </Card>
            )}

            {/* Results */}
            {result && !isAnalyzing && (
              <>
                <Card className="overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-semibold text-fg">Your Color Palette</h2>
                        <p className="text-fg-muted text-sm mt-0.5">
                          Based on <ToneBadge skinTone={result.skinDepth} size="sm" showConfidence={result.confidence} />
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" onClick={() => exportCurrent('png')}>
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                          PNG
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => exportCurrent('pdf')}>
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
                          PDF
                        </Button>
                        <Button variant="secondary" size="sm" onClick={reset} className="gap-1">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                          New Analysis
                        </Button>
                      </div>
                    </div>

                    <PaletteDisplay
                      analysis={result}
                      onExport={exportCurrent}
                    />
                  </div>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-brand">{formatInferenceTime(lastInferenceTime || result.metadata.processingTime)}</div>
                    <div className="text-xs text-fg-muted">Processing Time</div>
                  </Card>
                  <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-fg">{formatConfidence(result.confidence)}</div>
                    <div className="text-xs text-fg-muted">Confidence</div>
                  </Card>
                  <Card className="p-4 text-center">
                    <div className="text-2xl font-bold capitalize text-fg">{result.metadata.computeBackend}</div>
                    <div className="text-xs text-fg-muted">Compute Backend</div>
                  </Card>
                  <Card className="p-4 text-center">
                    <div className="text-2xl font-bold text-fg">{result.metadata.faceDetected ? '✓' : '✗'}</div>
                    <div className="text-xs text-fg-muted">Face Detected</div>
                  </Card>
                </div>
              </>
            )}
          </div>

          {/* Right: Sidebar */}
          <div className="space-y-6">
            {/* Model Status Card */}
            <Card>
              <div className="p-4">
                <h3 className="font-semibold text-fg mb-4">Model Status</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-fg-muted">Status</span>
                    <Badge variant={isDemoMode ? 'secondary' : modelStatus === 'ready' ? 'success' : modelStatus === 'loading' ? 'default' : 'error'}>
                      {isDemoMode ? 'Ready (Pixel Engine)' : modelStatus.charAt(0).toUpperCase() + modelStatus.slice(1)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-fg-muted">Backend</span>
                    <Badge variant={backend === 'webgpu' ? 'success' : backend === 'demo' ? 'secondary' : 'default'}>
                      {backend?.toUpperCase() || '—'}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-fg-muted">Load Time</span>
                    <span className="text-sm font-mono tabular-nums text-fg">{loadTime.toFixed(0)}ms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-fg-muted">Mode</span>
                    <Badge variant={isDemoMode ? 'secondary' : 'success'}>
                      {isDemoMode ? 'Demo / Pixel Analysis' : 'ONNX Model'}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Stats Card */}
            <Card>
              <div className="p-4">
                <h3 className="font-semibold text-fg mb-4">Session Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 rounded-lg bg-canvas-sunken">
                    <div className="text-2xl font-bold text-brand">{stats.total}</div>
                    <div className="text-xs text-fg-muted">Total Analyses</div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-canvas-sunken">
                    <div className="text-2xl font-bold text-fg">{formatConfidence(stats.avgConfidence)}</div>
                    <div className="text-xs text-fg-muted">Avg Confidence</div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Skin Tone Distribution */}
            <Card>
              <div className="p-4">
                <h3 className="font-semibold text-fg mb-4">Tone Distribution</h3>
                <div className="space-y-2">
                  {SKIN_DEPTH_ORDER.map(tone => {
                    const count = stats.bySkinDepth[tone] || 0;
                    const percentage = stats.total ? (count / stats.total) * 100 : 0;
                    const toneInfo = SKIN_DEPTHS[tone];

                    return (
                      <div key={tone} className="flex items-center gap-3">
                        <ToneBadge skinTone={tone} size="sm" variant="subtle" />
                        <div className="flex-1 h-2 bg-canvas-sunken rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: toneInfo.hex,
                            }}
                          />
                        </div>
                        <span className="text-sm font-mono tabular-nums text-fg-muted w-10 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Telemetry Bar */}
      <TelemetryBar
        modelLoaded={modelReady}
        computeBackend={backend}
        modelLoadTime={loadTime}
        lastInferenceTime={lastInferenceTime}
        modelCached={modelReady && !isDemoMode}
      />

      {/* Modals */}
      <CameraCapture
        isOpen={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCameraCapture}
      />

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        analyses={analyses}
        loading={historyLoading}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onDelete={handleDelete}
        onExport={handleExport}
        onView={handleView}
      />

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
}
