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
import { MatchGarment } from '@/components/features/MatchGarment';
import { Wardrobe } from '@/components/features/Wardrobe';
import { OccasionOutfits } from '@/components/features/OccasionOutfits';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAnalyzer } from '@/hooks/use-analyzer';
import { useHistory } from '@/hooks/use-history';
import { useModel } from '@/hooks/use-model';
import { useTelemetry } from '@/hooks/use-telemetry';
import { useWardrobe } from '@/hooks/use-wardrobe';
import { useProfile } from '@/hooks/use-profile';
import type { Gender } from '@/types';
import { registerDefaultShortcuts, initKeyboardShortcuts } from '@/lib/shortcuts';
import { SAMPLE_IMAGES } from '@/lib/constants';
import type { AnalysisResult, AnalysisStage, SampleImage, OutfitRecommendation } from '@/types';
import { SKIN_DEPTHS, SKIN_DEPTH_ORDER } from '@/types';
import {
  Shirt,
  Sparkles,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  Box,
  MessageSquare,
  ALargeSmall,
  Palette,
} from 'lucide-react';
import { ProfileSwitcher } from '@/components/features/ProfileSwitcher';
import { useI18n } from '@/lib/i18n';
import { StylistChat, ChatButton } from '@/components/features/StylistChat';
import { useTheme } from '@/providers/ThemeProvider';
import type { GarmentItem } from '@/types';

export function AnalyzerWorkspace() {
  const { t } = useI18n();
  const { activeProfile, editProfile } = useProfile();
  const profileId = activeProfile?.id;

  const largeText = activeProfile?.preferences.largeText ?? false;
  const colorBlindSafe = activeProfile?.preferences.colorBlindSafe ?? false;

  const togglePref = React.useCallback((key: 'largeText' | 'colorBlindSafe') => {
    if (!activeProfile || !editProfile) return;
    void editProfile(activeProfile.id, {
      preferences: {
        ...activeProfile.preferences,
        [key]: !activeProfile.preferences[key],
      },
    });
  }, [activeProfile, editProfile]);
  const userGender: Gender = (activeProfile?.gender as Gender) || 'unisex';
  const userBudgetTier = activeProfile?.preferences.budgetTier;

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
  } = useAnalyzer(profileId);

  const {
    analyses,
    loading: historyLoading,
    filters,
    setFilters,
    removeAnalysis,
    getStats,
  } = useHistory(profileId);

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
  } = useTelemetry(profileId);

  const {
    items: wardrobeItems,
    loading: wardrobeLoading,
    addItem: addWardrobeItem,
    loadSampleWardrobe,
  } = useWardrobe(profileId);

  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = React.useState(false);
  const [chatOpen, setChatOpen] = React.useState(false);
  const [samples, setSamples] = React.useState<SampleImage[]>([...SAMPLE_IMAGES] as SampleImage[]);
  const [lastInferenceTime, setLastInferenceTime] = React.useState(0);
  const [activeTab, setActiveTab] = React.useState<'skin' | 'match' | 'wardrobe' | 'occasion'>('skin');
  const [bestOutfit, setBestOutfit] = React.useState<OutfitRecommendation | null>(null);

  const { easyMode, setEasyMode } = useTheme();

  // Wrapper function for Tabs compatibility
  const handleTabChange = (value: string) => setActiveTab(value as 'skin' | 'match' | 'wardrobe' | 'occasion');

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

  const exportStoryCard = React.useCallback(async (outfit?: OutfitRecommendation) => {
    if (!result) return;
    const { exportToStoryCard, downloadBlob, generateFilename } = await import('@/lib/export');
    const blob = await exportToStoryCard(result, outfit ? {
      topColor: outfit.top?.dominantColor || '',
      topName: outfit.top?.name || 'Top',
      bottomColor: outfit.bottom?.dominantColor || '',
      bottomName: outfit.bottom?.name || 'Bottom',
    } : undefined);
    await downloadBlob(blob, generateFilename(result, 'png').replace('.png', '-story.png'));
  }, [result]);

  // Register default shortcuts
  React.useEffect(() => {
    registerDefaultShortcuts({
      newAnalysis: () => { reset(); setImageFromFile(new File([''], '')); },
      openHistory: () => setHistoryOpen(true),
      openFavorites: () => {},
      exportCurrent: () => result && exportCurrent('png'),
      openCommandPalette: () => setCommandPaletteOpen(true),
      toggleTheme: () => {},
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
    console.log('Export:', analysis.id, format);
  }, []);

  const handleView = React.useCallback((analysis: AnalysisResult) => {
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

  // Build chatbot context from current state
  const chatContext = React.useMemo(() => ({
    skinDepth: result?.skinDepth,
    undertone: result?.undertone,
    contrastLevel: result?.contrastLevel,
    wardrobeItems: wardrobeItems as GarmentItem[],
    occasion: undefined as undefined, // Could be set from occasion tab
    gender: userGender,
    budgetTier: userBudgetTier,
  }), [result, wardrobeItems, userGender, userBudgetTier]);

  const tabs = [
    { id: 'skin', label: t('nav.skinAnalysis'), icon: LayoutDashboard },
    { id: 'match', label: t('nav.matchGarment'), icon: Shirt },
    { id: 'wardrobe', label: t('nav.myWardrobe'), icon: Box },
    { id: 'occasion', label: t('nav.occasionOutfits'), icon: Sparkles },
  ];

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

              {/* Desktop Tab Navigation */}
              <Tabs value={activeTab} onValueChange={handleTabChange} className="hidden md:flex">
                <TabsList className="bg-canvas-sunken p-1 rounded-lg gap-1">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="flex items-center gap-2 px-3 py-2 text-sm font-medium"
                    >
                      <tab.icon className="h-4 w-4" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            <div className="flex items-center gap-3">
              <ProfileSwitcher />
              {/* Accessibility: Easy / Large Text */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => togglePref('largeText')}
                aria-pressed={largeText}
                title={largeText ? t('accessibility.largeTextOff') : t('accessibility.largeTextOn')}
                className={cn(
                  largeText ? 'bg-brand text-brand-fg' : 'text-fg-muted hover:bg-canvas-sunken hover:text-fg'
                )}
              >
                <ALargeSmall className="h-5 w-5" />
              </Button>
              {/* Accessibility: Color-Blind Labels */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => togglePref('colorBlindSafe')}
                aria-pressed={colorBlindSafe}
                title={colorBlindSafe ? t('accessibility.colorBlindOff') : t('accessibility.colorBlindOn')}
                className={cn(
                  colorBlindSafe ? 'bg-brand text-brand-fg' : 'text-fg-muted hover:bg-canvas-sunken hover:text-fg'
                )}
              >
                <Palette className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setEasyMode(!easyMode)} aria-label={easyMode ? 'Disable Easy Mode' : 'Enable Easy Mode'} title={easyMode ? 'Easy Mode: ON (click to disable)' : 'Easy Mode: OFF (click to enable)'}>
                <span className="relative flex items-center justify-center w-8 h-8 rounded-lg transition-colors" style={{ backgroundColor: easyMode ? 'var(--brand-muted)' : 'transparent' }}>
                  <svg className="h-5 w-5 transition-colors" style={{ color: easyMode ? 'var(--brand)' : 'var(--fg-muted)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-canvas-elevated" style={{ backgroundColor: easyMode ? 'var(--success)' : 'var(--fg-subtle)' }} />
                </span>
              </Button>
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

        {/* Mobile Tab Bar */}
        <div className="md:hidden border-t border-border">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-4 p-1 bg-canvas-sunken">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="flex flex-col items-center gap-1 px-2 py-2 text-xs font-medium"
                >
                  <tab.icon className="h-5 w-5" />
                  <span className="hidden sm:inline">{tab.label.split(' ')[0]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </header>

      {/* Main Content - wrapped in Tabs provider for context */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex-1">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          {/* Skin Analysis Tab */}
          <TabsContent value="skin" className="animate-fade-in">
          <div className="space-y-6">
            {/* Hero / Upload Section */}
            <Card className="overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-fg tracking-tight">{t('skinAnalysis.title')}</h1>
                  <p className="text-fg-muted mt-1">{t('skinAnalysis.subtitle')}</p>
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
                        <h2 className="text-xl font-semibold text-fg">{t('skinAnalysis.resultsTitle')}</h2>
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
                          {t('skinAnalysis.newAnalysis')}
                        </Button>
                      </div>
                    </div>

                    <PaletteDisplay
                      analysis={result}
                      onExport={exportCurrent}
                      onExportStoryCard={exportStoryCard}
                      bestOutfit={bestOutfit}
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
        </TabsContent>

        {/* Match Garment Tab */}
        <TabsContent value="match" className={activeTab === 'match' ? 'block' : 'hidden'}>
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-fg tracking-tight">{t('matchGarment.title')}</h1>
                  <p className="text-fg-muted mt-1">{t('matchGarment.subtitle')}</p>
                </div>

                <MatchGarment
                  wardrobeItems={wardrobeItems}
                  skinDepth={result?.skinDepth}
                  undertone={result?.undertone}
                />
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Wardrobe Tab */}
        <TabsContent value="wardrobe" className={activeTab === 'wardrobe' ? 'block' : 'hidden'}>
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-fg tracking-tight">{t('wardrobe.title')}</h1>
                  <p className="text-fg-muted mt-1">{t('wardrobe.subtitle')}</p>
                </div>

                <Wardrobe
                  skinDepth={result?.skinDepth}
                  undertone={result?.undertone}
                />
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Occasion Outfits Tab */}
        <TabsContent value="occasion" className={activeTab === 'occasion' ? 'block' : 'hidden'}>
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="p-6">
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-fg tracking-tight">{t('occasion.title')}</h1>
                  <p className="text-fg-muted mt-1">{t('occasion.subtitle')}</p>
                </div>

                <OccasionOutfits
                  wardrobeItems={wardrobeItems}
                  skinDepth={result?.skinDepth || 'sand'}
                  undertone={result?.undertone || 'neutral'}
                  contrastLevel={result?.contrastLevel || 'medium'}
                  gender={userGender}
                />
              </div>
            </Card>
          </div>
        </TabsContent>
        </main>
      </Tabs>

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

      {/* Stylist Chatbot */}
      <StylistChat
        context={chatContext}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
      />
      <ChatButton
        isOpen={chatOpen}
        onToggle={() => setChatOpen(!chatOpen)}
      />
    </div>
  );
}