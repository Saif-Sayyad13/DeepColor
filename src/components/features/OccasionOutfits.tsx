'use client';

import * as React from 'react';
import { useOccasion } from '@/hooks/use-occasion';
import { CompactOutfitCard, OutfitPreviewCard } from '@/components/ui/outfit-preview-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';
import type { OutfitRecommendation, Occasion, GarmentItem, Gender, SkinDepth, Undertone, ContrastLevel, BudgetTier } from '@/types';
import { BUDGET_TIERS } from '@/types';
import { BudgetTierSelector } from '@/components/features/BudgetTierSelector';
import { GarmentPreview } from '@/components/features/GarmentPreview';
import { OCCASIONS, OCCASION_ORDER, getFestiveColorsForOccasion, CATALOG_ITEMS } from '@/lib/constants';
import {
  Shirt,
  Footprints,
  Sparkles,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Download,
  Share2,
  Box,
  Layers,
  Palette,
  Sparkle,
  CheckCircle,
  XCircle,
  Tag,
} from 'lucide-react';

interface OccasionOutfitsProps {
  wardrobeItems: GarmentItem[];
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  gender?: Gender;
}

export function OccasionOutfits({ wardrobeItems, skinDepth, undertone, contrastLevel, gender = 'unisex' }: OccasionOutfitsProps) {
  const { t } = useI18n();
  const {
    selectedOccasion,
    setSelectedOccasion,
    recommendations,
    generating,
    error,
    generateOutfits,
    clearRecommendations,
    getOccasionConfig,
    wearAvoidBreakdown,
  } = useOccasion(wardrobeItems, skinDepth, undertone, contrastLevel, gender);

  const [expandedOutfit, setExpandedOutfit] = React.useState<string | null>(null);
  const [showStoreSuggestions, setShowStoreSuggestions] = React.useState<string | null>(null);
  const [budgetTier, setBudgetTier] = React.useState<BudgetTier>('mid-range');
  const [showFestiveColors, setShowFestiveColors] = React.useState(false);
  const [showWearAvoid, setShowWearAvoid] = React.useState(true);

  const occasionConfig = getOccasionConfig(selectedOccasion);
  const festiveColors = getFestiveColorsForOccasion(selectedOccasion, gender);

  // Wrapper function for Tabs compatibility
  const handleOccasionChange = (value: string) => setSelectedOccasion(value as Occasion);

  const renderOccasionTabs = () => (
    <Tabs value={selectedOccasion} onValueChange={handleOccasionChange} className="w-full">
      <TabsList className="grid w-full grid-cols-5 overflow-x-auto pb-2">
        <div className="flex flex-col gap-2 mb-4">
          <h4 className="font-semibold text-fg text-sm">
            Shopping budget <span className="font-normal text-fg-muted">({BUDGET_TIERS[budgetTier].priceRangeINR})</span>
          </h4>
          <BudgetTierSelector value={budgetTier} onChange={setBudgetTier} />
        </div>

        {OCCASION_ORDER.map((occasionId: Occasion) => {
          const config = OCCASIONS[occasionId];
          return (
            <TabsTrigger key={occasionId} value={occasionId} className="px-3 py-2 min-w-[120px]">
              <div className="flex flex-col items-center gap-1">
                <span className="text-lg">{getOccasionIcon(config.icon)}</span>
                <span className="text-xs font-medium whitespace-nowrap">{config.name}</span>
              </div>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );

  const getOccasionIcon = (iconName: string) => {
    const icons: Record<string, React.ReactNode> = {
      'graduation-cap': <Shirt className="h-5 w-5" />,
      'briefcase': <Layers className="h-5 w-5" />,
      'heart': <Shirt className="h-5 w-5" />,
      'crown': <Layers className="h-5 w-5" />,
      'music': <Shirt className="h-5 w-5" />,
    };
    return icons[iconName] || <Sparkles className="h-5 w-5" />;
  };

  const renderOutfitCard = (outfit: OutfitRecommendation, _index: number) => {
    const isExpanded = expandedOutfit === outfit.id;

    return (
      <Card className={cn('overflow-hidden transition-all duration-300', isExpanded && 'shadow-lg')}>
        {/* Compact view */}
        <CompactOutfitCard
          outfit={{
            top: outfit.top ? { color: outfit.top.dominantColor, name: outfit.top.name } : null,
            bottom: outfit.bottom ? { color: outfit.bottom.dominantColor, name: outfit.bottom.name } : null,
            layer: outfit.layer ? { color: outfit.layer.dominantColor, name: outfit.layer.name } : null,
            footwear: outfit.footwear ? { color: outfit.footwear.dominantColor, name: outfit.footwear.name } : null,
            score: outfit.overallScore,
            explanation: outfit.explanation,
          }}
          onClick={() => setExpandedOutfit(isExpanded ? null : outfit.id)}
        />

        {/* Expanded view */}
        {isExpanded && (
          <div className="border-t border-border pt-4 mt-4 animate-slide-down">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg font-bold text-brand">{OCCASIONS[outfit.occasion].name}</span>
                  <Badge variant={outfit.overallScore >= 85 ? 'success' : outfit.overallScore >= 70 ? 'secondary' : 'default'}>
                    {outfit.overallScore}% Match
                  </Badge>
                  {outfit.isStoreSuggestion && (
                    <Badge variant="secondary" className="bg-brand/10 text-brand">
                      <ShoppingBag className="h-3 w-3 mr-1" />
                      Store Suggestion
                    </Badge>
                  )}
                </div>
                <p className="text-fg text-sm leading-relaxed">{outfit.explanation}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setExpandedOutfit(null)} aria-label="Close">
                <ChevronUp className="h-5 w-5" />
              </Button>
            </div>

            {/* Score Breakdown */}
            <div className="grid grid-cols-3 gap-4 mb-4 p-4 rounded-xl bg-canvas-sunken/50">
              <div className="text-center">
                <div className="text-2xl font-bold text-brand">{outfit.skinHarmonyScore}%</div>
                <div className="text-xs text-fg-muted">Skin Harmony</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-brand">{outfit.colorTheoryScore}%</div>
                <div className="text-xs text-fg-muted">Color Theory</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-brand">{outfit.occasionFitScore}%</div>
                <div className="text-xs text-fg-muted">Occasion Fit</div>
              </div>
            </div>

            {/* Detailed Outfit Preview */}
            <OutfitPreviewCard
              topColor={outfit.top?.dominantColor}
              topName={outfit.top?.name}
              bottomColor={outfit.bottom?.dominantColor}
              bottomName={outfit.bottom?.name}
              layerColor={outfit.layer?.dominantColor}
              layerName={outfit.layer?.name}
              footwearColor={outfit.footwear?.dominantColor}
              footwearName={outfit.footwear?.name}
              score={outfit.overallScore}
              explanation={outfit.explanation}
              size="md"
            />

            {/* Garment Details */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {outfit.top && (
                <GarmentDetailItem
                  item={outfit.top}
                  label="Top"
                  icon={<Shirt className="h-4 w-4" />}
                />
              )}
              {outfit.bottom && (
                <GarmentDetailItem
                  item={outfit.bottom}
                  label="Bottom"
                  icon={<Box className="h-4 w-4" />}
                />
              )}
              {outfit.layer && (
                <GarmentDetailItem
                  item={outfit.layer}
                  label="Layer"
                  icon={<Layers className="h-4 w-4" />}
                />
              )}
              {outfit.footwear && (
                <GarmentDetailItem
                  item={outfit.footwear}
                  label="Footwear"
                  icon={<Footprints className="h-4 w-4" />}
                />
              )}
            </div>

            {/* Store Suggestions */}
            {outfit.storeSuggestions && outfit.storeSuggestions.length > 0 && (
              <div className="mt-4">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => setShowStoreSuggestions(outfit.id)}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  View Suggested Additions ({outfit.storeSuggestions.length})
                  <ChevronDown className="h-4 w-4 ml-auto" />
                </Button>
                {showStoreSuggestions === outfit.id && (
                  <div className="mt-3 space-y-2 animate-slide-down">
                    {outfit.storeSuggestions
                      .filter((s) => {
                        if (budgetTier === 'luxury') return true; // luxury shows all
                        const max = BUDGET_TIERS[budgetTier] === BUDGET_TIERS.everyday ? 1500 : 7000;
                        const cat = CATALOG_ITEMS.find(
                          (c) => c.category === s.category && c.hex.toLowerCase() === s.color.toLowerCase()
                        );
                        return !cat || cat.priceRangeINR.min <= max;
                      })
                      .map((suggestion, i) => (
                        <StoreSuggestionCard key={i} suggestion={suggestion} />
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" className="flex-1 sm:flex-none">
                <Download className="h-4 w-4 mr-2" />
                Save Outfit
              </Button>
              <Button variant="ghost" className="flex-1 sm:flex-none">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="ghost" className="flex-1 sm:flex-none">
                <ExternalLink className="h-4 w-4 mr-2" />
                Find Similar
              </Button>
            </div>
          </div>
        )}
      </Card>
    );
  };

  if (wardrobeItems.length === 0) {
    return (
      <div className="space-y-6">
        {renderOccasionTabs()}

        <Card className="p-12 text-center">
          <Sparkles className="mx-auto h-20 w-20 text-brand/30 mb-6" />
          <h3 className="text-xl font-semibold text-fg mb-3">Build Your Wardrobe First</h3>
          <p className="text-fg-muted mb-6 max-w-md mx-auto">
            Add items to your wardrobe to get personalized outfit recommendations for any occasion.
            We&apos;ll match your clothes based on your skin tone, color theory, and the event dress code.
          </p>
          <Button size="lg" onClick={() => { /* navigate to wardrobe tab */ }}>
            <Shirt className="h-4 w-4 mr-2" />
            Go to Wardrobe
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Occasion Tabs */}
      {renderOccasionTabs()}

      {/* Occasion Description */}
      <Card className="p-4 bg-brand/5 border-brand/20">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-brand/10">
            {getOccasionIcon(occasionConfig.icon)}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-fg">{occasionConfig.name}</h3>
            <p className="text-fg-muted text-sm mt-1">{occasionConfig.description}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge variant="secondary" className="text-xs">
                Formality: {occasionConfig.formality}/5
              </Badge>
              <Badge variant="secondary" className="text-xs">
                Preferred: {occasionConfig.preferredContrast.join(', ')} contrast
              </Badge>
              {occasionConfig.colorTemperature !== 'any' && (
                <Badge variant="secondary" className="text-xs">
                  {occasionConfig.colorTemperature} tones preferred
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Generate Button */}
      <div className="flex items-center justify-between">
        <Button
          size="lg"
          onClick={generateOutfits}
          disabled={generating || wardrobeItems.length === 0}
          className="w-full sm:w-auto"
        >
          {generating ? (
            <>
              <div className="w-5 h-5 border-2 border-brand-fg/30 border-t-brand-fg rounded-full animate-spin mr-2" />
              Generating Outfits...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5 mr-2" />
              Generate Best Outfits
            </>
          )}
        </Button>

        {recommendations.length > 0 && (
          <Button variant="ghost" onClick={clearRecommendations} size="lg">
            Clear Results
          </Button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-error/10 border border-error/20 flex items-center gap-3 text-error">
          <Sparkles className="h-5 w-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Results */}
      {recommendations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-fg">
            Top {recommendations.length} Outfit{'s' + (recommendations.length !== 1 ? 's' : '')} for {occasionConfig.name}
          </h3>
          <div className="space-y-4">
            {recommendations.map((outfit, index) => renderOutfitCard(outfit, index))}
          </div>
        </div>
      )}

      {/* Styling Tips */}
      <Card className="p-6">
        <h4 className="font-semibold text-fg mb-4 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-brand" />
          Styling Tips for {occasionConfig.name}
        </h4>
        <ul className="space-y-2 text-sm text-fg-muted">
          {occasionConfig.styleGuidelines.map((tip: string, i: number) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-brand mt-0.5">•</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Festive Color Suggestions */}
      {festiveColors.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-fg flex items-center gap-2">
              <Palette className="h-5 w-5 text-brand" />
              {t('occasion.festiveColors') || 'Festive Color Suggestions'}
            </h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFestiveColors(!showFestiveColors)}
              className="gap-1"
            >
              <Sparkle className="h-4 w-4" />
              {showFestiveColors ? 'Hide' : 'Show'} Cultural Colors
            </Button>
          </div>
          {showFestiveColors && (
            <div className="space-y-4 animate-slide-down">
              <p className="text-sm text-fg-muted">
                Traditional colors for {occasionConfig.name} ({t('occasion.culturalContext') || 'cultural context'}):
              </p>
              <div className="flex flex-wrap gap-3">
                {festiveColors.map((color, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl bg-canvas-sunken/50 border border-border min-w-[180px]"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex-shrink-0 border-2"
                      style={{
                        backgroundColor: color.hex,
                        borderColor: color.hex,
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-fg truncate">{color.name}</p>
                      {color.indianName && (
                        <p className="text-xs text-fg-muted">{color.indianName}</p>
                      )}
                      <p className="text-xs text-fg-subtle truncate">{color.context}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* What to Wear vs What to Avoid */}
      {wearAvoidBreakdown && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-fg flex items-center gap-2">
              <Palette className="h-5 w-5 text-brand" />
              {t('occasion.wearAvoid') || 'What to Wear vs What to Avoid'}
            </h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowWearAvoid(!showWearAvoid)}
              className="gap-1"
            >
              <Sparkle className="h-4 w-4" />
              {showWearAvoid ? 'Hide' : 'Show'} Guide
            </Button>
          </div>
          {showWearAvoid && (
            <div className="space-y-6 animate-slide-down">
              {/* Wear Colors */}
              <div>
                <h5 className="font-medium text-fg mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-success" />
                  Wear These Colors
                </h5>
                <p className="text-sm text-fg-muted mb-3">
                  Optimized for your {skinDepth} skin with {undertone} undertone and {occasionConfig.name}
                </p>
                <div className="flex flex-wrap gap-3">
                  {wearAvoidBreakdown.wearColors.map((color, i) => (
                    <div
                      key={i}
                      className="group flex items-center gap-3 p-3 rounded-xl bg-success/5 border border-success/20 min-w-[200px] transition-all hover:bg-success/10"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex-shrink-0 border-2 flex items-center justify-center"
                        style={{ backgroundColor: color.hex, borderColor: color.hex }}
                      >
                        <CheckCircle className="h-5 w-5" style={{ color: getTextColorForBg(color.hex) }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-fg truncate">{color.name}</p>
                        <p className="text-xs text-fg-muted capitalize">{color.category}</p>
                        <p className="text-xs text-fg-subtle truncate">{color.reason}</p>
                      </div>
                      <span className="text-xs font-mono text-fg-subtle">{color.hex.toUpperCase()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Avoid Colors */}
              <div>
                <h5 className="font-medium text-fg mb-3 flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-error" />
                  Avoid These Colors
                </h5>
                <p className="text-sm text-fg-muted mb-3">
                  These clash with your natural coloring or the {occasionConfig.name} dress code
                </p>
                <div className="flex flex-wrap gap-3">
                  {wearAvoidBreakdown.avoidColors.map((color, i) => (
                    <div
                      key={i}
                      className="group flex items-center gap-3 p-3 rounded-xl bg-error/5 border border-error/20 min-w-[200px] transition-all hover:bg-error/10"
                    >
                      <div
                        className="w-10 h-10 rounded-lg flex-shrink-0 border-2 flex items-center justify-center"
                        style={{ backgroundColor: color.hex, borderColor: color.hex }}
                      >
                        <XCircle className="h-5 w-5" style={{ color: getTextColorForBg(color.hex) }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-fg truncate">{color.name}</p>
                        <p className="text-xs text-fg-subtle truncate">{color.reason}</p>
                      </div>
                      <span className="text-xs font-mono text-fg-subtle">{color.hex.toUpperCase()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* General Guidelines */}
              <div className="pt-4 border-t border-border">
                <h5 className="font-medium text-fg mb-3 flex items-center gap-2">
                  <Tag className="h-5 w-5 text-brand" />
                  Styling Guidelines
                </h5>
                <ul className="space-y-2 text-sm text-fg-muted">
                  {wearAvoidBreakdown.generalGuidelines.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-brand mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

// Helper function for text color on colored backgrounds
function getTextColorForBg(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#0A0A0A';
  const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
  return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : null;
}

function GarmentDetailItem({ item, label, icon }: { item: GarmentItem; label: string; icon: React.ReactNode }) {
  const getTextColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  };

  function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
      : null;
  }

  return (
    <div className="p-3 rounded-xl bg-canvas-sunken/50">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-fg-muted">{icon}</span>
        <span className="font-medium text-fg">{label}</span>
      </div>
      <div
        className="w-full h-20 rounded-lg flex items-center justify-center font-mono text-sm font-bold"
        style={{ backgroundColor: item.dominantColor, color: getTextColor(item.dominantColor) }}
      >
        {item.name} • {item.dominantColor.toUpperCase()}
      </div>
    </div>
  );
}

function StoreSuggestionCard({ suggestion }: { suggestion: { category: string; color: string; reason: string } }) {
  const getTextColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  }

  function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
      : null;
  }

  const categoryIcons: Record<string, React.ReactNode> = {
    top: <Shirt className="h-4 w-4" />,
    bottom: <Box className="h-4 w-4" />,
    layer: <Layers className="h-4 w-4" />,
    footwear: <Footprints className="h-4 w-4" />,
  };

  return (
    <div className="p-3 rounded-xl bg-brand/5 border border-brand/20 flex items-center gap-3">
      <div
        className="w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center font-mono text-xs font-bold"
        style={{ backgroundColor: suggestion.color, color: getTextColor(suggestion.color) }}
      >
        {suggestion.color.toUpperCase()}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          {categoryIcons[suggestion.category]}
          <span className="font-medium text-fg capitalize">{suggestion.category}</span>
        </div>
        <p className="text-sm text-fg-muted">{suggestion.reason}</p>
      </div>
      <Button variant="ghost" size="icon" className="text-brand">
        <ShoppingBag className="h-4 w-4" />
      </Button>
    </div>
  );
}