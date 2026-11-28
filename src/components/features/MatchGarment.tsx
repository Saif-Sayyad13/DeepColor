'use client';

import * as React from 'react';
import { useMatchGarment } from '@/hooks/use-match-garment';
import { GarmentSwatch, ColorPicker, HarmonyScore } from '@/components/ui/garment-swatch';
import { OutfitPreviewCard } from '@/components/ui/outfit-preview-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { CameraCapture } from '@/components/features/CameraCapture';
import { cn } from '@/lib/utils';
import type { GarmentItem, HarmonyMatch, GarmentCategory } from '@/types';
import { GARMENT_CATEGORIES } from '@/types';
import { extractGarmentColor } from '@/lib/garment-color';
import {
  Upload,
  Palette,
  Shirt,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Box,
  Save,
  Download,
  Camera,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface MatchGarmentProps {
  wardrobeItems: GarmentItem[];
  skinDepth?: string;
  undertone?: string;
  onGarmentSelect?: (garment: GarmentItem) => void;
}

export function MatchGarment({ wardrobeItems, skinDepth, undertone, onGarmentSelect }: MatchGarmentProps) {
  const { t } = useI18n();
  const {
    selectedCategory,
    setSelectedCategory,
    selectedGarment,
    setSelectedGarment,
    pickedColor,
    setPickedColor,
    matches,
    loading,
    uploadGarment,
    clearSelection,
    targetCategory,
  } = useMatchGarment(wardrobeItems, skinDepth, undertone);

  const [activeTab, setActiveTab] = React.useState<'picker' | 'wardrobe' | 'camera'>('picker');
  const [dragActive, setDragActive] = React.useState(false);
  const [isCameraOpen, setIsCameraOpen] = React.useState(false);
  const [cameraCategory, setCameraCategory] = React.useState<GarmentCategory>('top');
  const [cameraExtractedColor, setCameraExtractedColor] = React.useState<string | null>(null);
  const [cameraColorName, setCameraColorName] = React.useState<string | null>(null);
  const [cameraPalette, setCameraPalette] = React.useState<string[]>([]);
  const [cameraConfidence, setCameraConfidence] = React.useState<number>(0);
  const [showSaveToWardrobe, setShowSaveToWardrobe] = React.useState(false);

  const filteredItems = wardrobeItems.filter(item => item.category === selectedCategory);
  const targetItems = wardrobeItems.filter(item => item.category === targetCategory);
  const targetCat = targetCategory as GarmentCategory;

  const getCategoryConfig = (category: GarmentCategory) => GARMENT_CATEGORIES[category];

  // Wrapper functions for Tabs compatibility
  const handleCategoryChange = (value: string) => setSelectedCategory(value as GarmentCategory);
  const handleTabChange = (value: string) => setActiveTab(value as 'picker' | 'wardrobe' | 'camera');

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    await uploadGarment(file, selectedCategory);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    e.target.value = '';
  };

  const handleCameraCapture = async (dataUrl: string, videoElement: HTMLVideoElement) => {
    try {
      // Extract garment color from captured image
      const extracted = await extractGarmentColor(videoElement, cameraCategory);

      // Set the extracted color as picked color
      setPickedColor(extracted.dominantColor);
      setCameraExtractedColor(extracted.dominantColor);
      setCameraColorName(extracted.colorName);
      setCameraPalette(extracted.palette);
      setCameraConfidence(extracted.confidence);

      // Show save to wardrobe option
      setShowSaveToWardrobe(true);

      // Clear any previously selected garment
      clearSelection();
    } catch (error) {
      console.error('Failed to extract garment color:', error);
    }
  };

  const handleSaveCameraToWardrobe = async () => {
    if (!cameraExtractedColor || !cameraColorName) return;

    // Create a blob from the data URL for saving
    const response = await fetch(cameraExtractedColor);
    const blob = await response.blob();
    const file = new File([blob], `${cameraCategory}-${Date.now()}.jpg`, { type: 'image/jpeg' });

    // Use the upload function from the hook
    await uploadGarment(file, cameraCategory);

    // Reset state
    setShowSaveToWardrobe(false);
    setCameraExtractedColor(null);
    setCameraColorName(null);
    setCameraPalette([]);
    setCameraConfidence(0);
  };

  const renderUploadZone = () => (
    <div
      className={cn(
        'relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200',
        'hover:border-brand/50',
        dragActive && 'border-brand bg-brand/5',
        loading && 'opacity-50 pointer-events-none'
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        disabled={loading}
        aria-label={`Upload ${getCategoryConfig(selectedCategory).label.toLowerCase()} image`}
      />
      <Upload className="mx-auto h-12 w-12 text-fg-muted mb-4 opacity-50" />
      <h3 className="text-lg font-semibold text-fg mb-1">
        {loading ? t('matchGarment.uploadZoneProcessing') : `${t('matchGarment.uploadZoneTitle')} ${getCategoryConfig(selectedCategory).label}`}
      </h3>
      <p className="text-fg-muted text-sm mb-4">
        {t('matchGarment.uploadZoneDescription')}
      </p>
      <p className="text-fg-subtle text-xs">
        {t('matchGarment.uploadZoneExtract')}
      </p>
    </div>
  );

  const renderColorPicker = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-fg mb-3">{t('matchGarment.pickColorLabel')}</label>
        <ColorPicker value={pickedColor || '#312E81'} onChange={setPickedColor} />
      </div>

      <div>
        <label className="block text-sm font-medium text-fg mb-3">{t('matchGarment.wardrobeLabel')}</label>
        {filteredItems.length === 0 ? (
          <div className="text-center py-8 text-fg-muted">
            <Shirt className="mx-auto h-12 w-12 mb-3 opacity-30" />
            <p>{t('matchGarment.noItemsInWardrobe')} {getCategoryConfig(selectedCategory).label.toLowerCase()} in wardrobe yet</p>
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setActiveTab('wardrobe')}>
              {t('matchGarment.addToWardrobe')}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-60 overflow-y-auto">
            {filteredItems.map((item) => (
              <GarmentSwatch
                key={item.id}
                color={item.dominantColor}
                name={item.name}
                category={item.category}
                size="md"
                selected={selectedGarment?.id === item.id}
                onClick={() => setSelectedGarment(item)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderResults = () => {
    if (!selectedGarment && !pickedColor) {
      return (
        <div className="text-center py-12 text-fg-muted">
          <Sparkles className="mx-auto h-16 w-16 mb-4 opacity-30" />
          <h3 className="text-lg font-semibold text-fg mb-2">{t('matchGarment.selectGarmentOrColor')}</h3>
          <p className="text-sm">{t('matchGarment.selectGarmentOrColorDesc')}</p>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-2 text-fg-muted">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            <span>{t('matchGarment.analyzingColors')}</span>
          </div>
        </div>
      );
    }

    if (matches.length === 0) {
      return (
        <div className="text-center py-12 text-fg-muted">
          <Box className="mx-auto h-16 w-16 mb-4 opacity-30" />
          <h3 className="text-lg font-semibold text-fg mb-2">{t('matchGarment.noMatchesFound')}</h3>
          <p className="text-sm">{t('matchGarment.addItemsToWardrobe')} {getCategoryConfig(targetCat).label.toLowerCase()} {t('matchGarment.toYourWardrobe') || 'to your wardrobe to see matches'}</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Selected Garment Preview */}
        <div className="bg-canvas-sunken/50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-fg">{t('matchGarment.yourItem')} {selectedCategory === 'top' ? t('matchGarment.shirt') || 'Shirt' : t('matchGarment.pant') || 'Pant'}</h4>
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              <ChevronLeft className="h-4 w-4 mr-1" />
              {t('matchGarment.change')}
            </Button>
          </div>
          <div className="flex items-center gap-4">
            <GarmentSwatch
              color={selectedGarment?.dominantColor || pickedColor!}
              name={selectedGarment?.name || 'Picked Color'}
              category={selectedCategory}
              size="lg"
            />
            <div>
              <p className="font-medium text-fg">{selectedGarment?.name || 'Custom Color'}</p>
              <p className="text-sm font-mono text-fg-muted">
                {selectedGarment?.dominantColor || pickedColor}
              </p>
              {selectedGarment && (
                <div className="flex gap-1 mt-2">
                  {selectedGarment.metadata.extractedColors.slice(0, 5).map((c, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded border border-border"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Matches */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-fg">
              {t('matchGarment.bestMatching')} {getCategoryConfig(targetCat).label}
              <span className="text-fg-muted text-normal font-normal ml-2">({matches.length})</span>
            </h4>
            <Badge variant="secondary" className="text-xs">
              {t('matchGarment.sortedByHarmony')}
            </Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, 9).map((match, index) => {
              const sourceColor = selectedGarment?.dominantColor ?? pickedColor ?? undefined;
              return (
                <OutfitPreviewCard
                  key={match.matchedColor + index}
                  topColor={selectedCategory === 'top' ? sourceColor : match.matchedColor}
                  topName={selectedCategory === 'top' ? (selectedGarment?.name || 'Custom') : match.matchedName}
                  bottomColor={selectedCategory === 'bottom' ? sourceColor : match.matchedColor}
                  bottomName={selectedCategory === 'bottom' ? (selectedGarment?.name || 'Custom') : match.matchedName}
                  score={match.harmonyScore}
                  explanation={match.reasoning}
                  size="sm"
                />
              );
            })}
          </div>

          {matches.length > 9 && (
            <div className="text-center mt-4">
              <Button variant="ghost" size="sm">
                {t('matchGarment.showMoreMatches')} {matches.length - 9} more matches
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={handleCategoryChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="top">
            <Shirt className="h-4 w-4 mr-2" />
            {t('matchGarment.shirtsTops')}
          </TabsTrigger>
          <TabsTrigger value="bottom">
            <Box className="h-4 w-4 mr-2" />
            {t('matchGarment.pantsBottoms')}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Input Method Tabs */}
      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="picker">
            <Palette className="h-4 w-4 mr-2" />
            {t('matchGarment.colorPicker')}
          </TabsTrigger>
          <TabsTrigger value="wardrobe">
            <Shirt className="h-4 w-4 mr-2" />
            {t('matchGarment.myWardrobe')}
          </TabsTrigger>
          <TabsTrigger value="camera">
            <Sparkles className="h-4 w-4 mr-2" />
            {t('matchGarment.camera')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="picker" className="mt-4">
          {renderColorPicker()}
        </TabsContent>

        <TabsContent value="wardrobe" className="mt-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-fg">{t('matchGarment.yourItems')} {getCategoryConfig(selectedCategory).label}</h4>
              <Button variant="secondary" size="sm" onClick={() => setActiveTab('picker')}>
                <Upload className="h-4 w-4 mr-1" />
                {t('matchGarment.uploadNew')}
              </Button>
            </div>
            {filteredItems.length === 0 ? (
              <Card className="p-8 text-center">
                <Shirt className="mx-auto h-16 w-16 text-fg-muted/30 mb-4" />
                <h4 className="font-medium text-fg mb-1">{t('matchGarment.noItemsYet')} {getCategoryConfig(selectedCategory).label} {t('matchGarment.yet') || 'Yet'}</h4>
                <p className="text-fg-muted text-sm mb-4">
                  {t('matchGarment.addItemsToMatch')}
                </p>
                <Button onClick={() => setActiveTab('picker')}>
                  <Upload className="h-4 w-4 mr-1" />
                  {t('matchGarment.uploadFirstItem')}
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredItems.map((item) => (
                  <GarmentSwatch
                    key={item.id}
                    color={item.dominantColor}
                    name={item.name}
                    category={item.category}
                    size="md"
                    selected={selectedGarment?.id === item.id}
                    onClick={() => setSelectedGarment(item)}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="camera" className="mt-4">
          <div className="space-y-4">
            {!cameraExtractedColor ? (
              <Card className="p-6 text-center">
                <Sparkles className="mx-auto h-12 w-12 text-brand mb-3" />
                <h4 className="font-semibold text-fg mb-2">{t('matchGarment.scanWithCamera')}</h4>
                <p className="text-fg-muted text-sm mb-4">
                  {t('matchGarment.takePhotoDesc')} {getCategoryConfig(selectedCategory).label.toLowerCase()} {t('matchGarment.toExtractColor')}
                </p>
                <Button
                  onClick={() => {
                    setCameraCategory(selectedCategory);
                    setIsCameraOpen(true);
                  }}
                  className="gap-2"
                  size="lg"
                >
                  <Camera className="h-4 w-4" />
                  {t('matchGarment.openCamera')}
                </Button>
              </Card>
            ) : (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-fg">{t('matchGarment.capturedColor')}</h4>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(cameraConfidence * 100)}% confidence
                  </Badge>
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="w-20 h-20 rounded-xl border border-border flex-shrink-0"
                    style={{ backgroundColor: cameraExtractedColor }}
                  />
                  <div>
                    <p className="font-medium text-fg">{cameraColorName || 'Custom Color'}</p>
                    <p className="text-sm font-mono text-fg-muted">{cameraExtractedColor}</p>
                    <div className="flex gap-1 mt-2">
                      {cameraPalette.slice(0, 5).map((c, i) => (
                        <span
                          key={i}
                          className="w-6 h-6 rounded border border-border"
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setCameraExtractedColor(null);
                      setCameraColorName(null);
                      setCameraPalette([]);
                      setCameraConfidence(0);
                      setShowSaveToWardrobe(false);
                    }}
                    className="flex-1"
                  >
                    {t('matchGarment.retake')}
                  </Button>
                  {showSaveToWardrobe && (
                    <Button
                      onClick={handleSaveCameraToWardrobe}
                      className="flex-1 gap-2"
                    >
                      <Save className="h-4 w-4" />
                      {t('matchGarment.saveToWardrobe')}
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      clearSelection();
                      setCameraExtractedColor(null);
                      setCameraColorName(null);
                      setCameraPalette([]);
                      setCameraConfidence(0);
                      setShowSaveToWardrobe(false);
                    }}
                    className="flex-1"
                  >
                    {t('matchGarment.useForMatching')}
                  </Button>
                </div>
              </Card>
            )}
          </div>

          <CameraCapture
            isOpen={isCameraOpen}
            onClose={() => setIsCameraOpen(false)}
            onCapture={handleCameraCapture}
            facingMode="environment"
          />
        </TabsContent>
      </Tabs>

      {/* Results */}
      <Card className="p-6">
        {renderResults()}
      </Card>
    </div>
  );
}