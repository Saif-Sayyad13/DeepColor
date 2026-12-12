import type { GarmentItem, OutfitRecommendation, Occasion, SkinDepth, Undertone, ContrastLevel, GarmentCategory, OccasionConfig, Gender } from '@/types';
import { OUTFIT_SCORING_WEIGHTS, getFestiveColorsForOccasion } from '@/lib/constants';
import { MALE_OCCASION_TEMPLATES, FEMALE_OCCASION_TEMPLATES, CATALOG_ITEMS } from '@/lib/constants';
import { OCCASIONS } from '@/types';
import { SKIN_DEPTHS, UNDERTONES } from '@/types';
import { hexToHsl } from '@/lib/color-theory';

interface ScoredOutfit {
  top: GarmentItem | null;
  bottom: GarmentItem | null;
  layer: GarmentItem | null;
  footwear: GarmentItem | null;
  score: number;
  skinHarmonyScore: number;
  colorTheoryScore: number;
  occasionFitScore: number;
  explanation: string;
  isStoreSuggestion: boolean;
  storeSuggestions?: { category: GarmentCategory; color: string; reason: string }[];
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const { r, g, b } = rgb;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function getColorTemperature(hex: string): 'cool' | 'warm' | 'neutral' {
  const hsl = hexToHsl(hex);
  if (!hsl) return 'neutral';

  const { h } = hsl;
  // Cool: 180-270 (blues, purples), Warm: 0-60, 300-360 (reds, oranges, yellows)
  if ((h >= 180 && h <= 270) || (h >= 0 && h <= 30)) return 'cool';
  if ((h >= 0 && h <= 60) || (h >= 300 && h <= 360)) return 'warm';
  return 'neutral';
}

function calculateSkinHarmonyScore(
  garmentColor: string,
  skinDepth: SkinDepth,
  undertone: Undertone
): number {
  const skinInfo = SKIN_DEPTHS[skinDepth];
  const undertoneInfo = UNDERTONES[undertone];

  // Check if color is in glow palette
  const allGlowColors = [
    ...skinInfo.palette.glow,
    ...undertoneInfo.glowColors,
  ];

  const allAvoidColors = [
    ...skinInfo.palette.avoid,
    ...undertoneInfo.avoidColors,
  ];

  // Normalize color for comparison
  const colorLower = garmentColor.toLowerCase();

  // Exact match in glow colors
  if (allGlowColors.some(c => c.toLowerCase() === colorLower)) {
    return 100;
  }

  // Exact match in avoid colors
  if (allAvoidColors.some(c => c.toLowerCase() === colorLower)) {
    return 0;
  }

  // Check color temperature match
  const colorTemp = getColorTemperature(garmentColor);
  const undertoneTemp = undertone === 'cool' ? 'cool' : undertone === 'warm' ? 'warm' : 'neutral';

  if (undertoneTemp !== 'neutral' && colorTemp === undertoneTemp) {
    return 85;
  }

  if (undertoneTemp === 'neutral') {
    return 75;
  }

  // Use type assertion to avoid TypeScript comparison issue
  if ((undertoneTemp as string) !== 'neutral' && colorTemp !== undertoneTemp && colorTemp !== 'neutral') {
    return 40;
  }

  return 60;
}

function calculateColorTheoryScore(topColor: string, bottomColor: string): number {
  const topHsl = hexToHsl(topColor);
  const bottomHsl = hexToHsl(bottomColor);

  if (!topHsl || !bottomHsl) return 50;

  const hueDiff = Math.abs(topHsl.h - bottomHsl.h);
  const normalizedDiff = hueDiff > 180 ? 360 - hueDiff : hueDiff;

  const topLum = getLuminance(topColor);
  const bottomLum = getLuminance(bottomColor);
  const contrast = Math.abs(topLum - bottomLum);

  // Complementary (opposite on color wheel ~180°)
  if (normalizedDiff >= 150 && normalizedDiff <= 210) {
    return 95 + contrast * 5; // Bonus for good light/dark contrast
  }

  // Triadic (~120°)
  if (normalizedDiff >= 100 && normalizedDiff <= 140) {
    return 85 + contrast * 5;
  }

  // Analogous (adjacent ~30°)
  if (normalizedDiff <= 45) {
    return 80 + contrast * 10; // Need contrast for analogous
  }

  // Near-neutral pairing (one is near-neutral)
  const topSat = topHsl.s;
  const bottomSat = bottomHsl.s;
  if ((topSat < 20 && bottomSat > 30) || (bottomSat < 20 && topSat > 30)) {
    return 75 + contrast * 10;
  }

  // Monochrome (same hue, different lightness)
  if (normalizedDiff <= 15 && contrast > 0.3) {
    return 85;
  }

  // Earth tone combination (both warm, muted)
  const topTemp = getColorTemperature(topColor);
  const bottomTemp = getColorTemperature(bottomColor);
  if (topTemp === 'warm' && bottomTemp === 'warm' && topSat < 60 && bottomSat < 60) {
    return 90;
  }

  return 50 + contrast * 20; // Base score with contrast bonus
}

// Get gender-specific occasion template
function getOccasionTemplate(occasion: Occasion, gender: Gender): typeof MALE_OCCASION_TEMPLATES[0] | undefined {
  if (gender === 'male') {
    return MALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);
  } else if (gender === 'female') {
    return FEMALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);
  }
  // For unisex, prefer male template as default
  return MALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);
}

function calculateOccasionFitScore(
  top: GarmentItem | null,
  bottom: GarmentItem | null,
  layer: GarmentItem | null,
  footwear: GarmentItem | null,
  occasionConfig: OccasionConfig,
  occasionTemplate: typeof MALE_OCCASION_TEMPLATES[0] | undefined,
  gender: Gender
): number {
  let score = 50;
  const items = [top, bottom, layer, footwear].filter(Boolean) as GarmentItem[];
  const categories = items.map(i => i.category);

  // Check required items from base config
  for (const required of occasionConfig.requiredItems) {
    if (categories.includes(required)) {
      score += 10;
    } else {
      score -= 15;
    }
  }

  // Check banned colors
  for (const item of items) {
    if (occasionConfig.bannedColors.includes(item.dominantColor.toUpperCase())) {
      score -= 20;
    }
  }

  // Check color temperature preference
  if (occasionConfig.colorTemperature !== 'any') {
    let tempMatches = 0;
    for (const item of items) {
      if (getColorTemperature(item.dominantColor) === occasionConfig.colorTemperature) {
        tempMatches++;
      }
    }
    if (tempMatches > 0) score += 10 * tempMatches;
  }

  // Check contrast preference
  if (top && bottom) {
    const topLum = getLuminance(top.dominantColor);
    const bottomLum = getLuminance(bottom.dominantColor);
    const contrast = Math.abs(topLum - bottomLum);

    const contrastLevel = contrast > 0.5 ? 'high' : contrast > 0.2 ? 'medium' : 'low';
    if (occasionConfig.preferredContrast.includes(contrastLevel)) {
      score += 15;
    }
  }

  // Formality bonus for having layers/footwear when formal
  if (occasionConfig.formality >= 4) {
    if (layer) score += 5;
    if (footwear) score += 5;
  }

  // Bonus for matching occasion template colors (gender-aware)
  if (occasionTemplate && occasionTemplate.slots) {
    const templateSlots = occasionTemplate.slots;
    const itemMap = new Map(items.map(i => [i.category, i]));

    for (const [category, templateSlot] of Object.entries(templateSlots)) {
      if (templateSlot && itemMap.has(category as GarmentCategory)) {
        const item = itemMap.get(category as GarmentCategory)!;
        // Check if the item color is close to template color
        const itemHsl = hexToHsl(item.dominantColor);
        const templateHsl = hexToHsl(templateSlot.color);
        if (itemHsl && templateHsl) {
          const hueDiff = Math.abs(itemHsl.h - templateHsl.h);
          const normalizedDiff = hueDiff > 180 ? 360 - hueDiff : hueDiff;
          if (normalizedDiff <= 30) {
            score += 8; // Color matches template
          }
        }
      }
    }
  }

  return Math.max(0, Math.min(100, score));
}

function generateExplanation(
  top: GarmentItem | null,
  bottom: GarmentItem | null,
  layer: GarmentItem | null,
  footwear: GarmentItem | null,
  skinDepth: SkinDepth,
  undertone: Undertone,
  occasion: Occasion,
  scores: { skinHarmony: number; colorTheory: number; occasionFit: number }
): string {
  const occasionConfig = OCCASIONS[occasion];
  const parts: string[] = [];

  // Skin harmony
  if (scores.skinHarmony >= 85) {
    parts.push('colors harmonize perfectly with your skin tone');
  } else if (scores.skinHarmony >= 70) {
    parts.push('colors complement your natural coloring well');
  } else {
    parts.push('colors work adequately with your skin tone');
  }

  // Color theory
  if (top && bottom) {
    const topHsl = hexToHsl(top.dominantColor);
    const bottomHsl = hexToHsl(bottom.dominantColor);
    if (topHsl && bottomHsl) {
      const hueDiff = Math.abs(topHsl.h - bottomHsl.h);
      const normalizedDiff = hueDiff > 180 ? 360 - hueDiff : hueDiff;

      if (normalizedDiff >= 150) {
        parts.push('the complementary shirt-pant pairing creates striking contrast');
      } else if (normalizedDiff <= 45) {
        parts.push('the analogous color scheme feels cohesive and polished');
      } else if (normalizedDiff <= 15) {
        parts.push('the monochromatic look elongates your silhouette');
      } else {
        parts.push('the color combination is balanced and versatile');
      }
    }
  }

  // Occasion fit
  if (scores.occasionFit >= 80) {
    parts.push(`ideal for ${occasionConfig.name.toLowerCase()}`);
  } else if (scores.occasionFit >= 60) {
    parts.push(`well-suited for ${occasionConfig.name.toLowerCase()}`);
  }

  // Layer/footwear mention
  if (layer) parts.push(`${layer.colorName} ${layer.category} adds sophistication`);
  if (footwear) parts.push(`${footwear.colorName} ${footwear.category} complete the look`);

  return parts.join('. ') + '.';
}

function generateStoreSuggestions(
  top: GarmentItem | null,
  bottom: GarmentItem | null,
  layer: GarmentItem | null,
  footwear: GarmentItem | null,
  occasionConfig: OccasionConfig,
  skinDepth: SkinDepth,
  undertone: Undertone,
  gender: Gender
): { category: GarmentCategory; color: string; reason: string; catalogItem?: typeof CATALOG_ITEMS[0] }[] {
  const suggestions: { category: GarmentCategory; color: string; reason: string; catalogItem?: typeof CATALOG_ITEMS[0] }[] = [];
  const categories: GarmentCategory[] = ['top', 'bottom', 'layer', 'footwear'];
  const items = { top, bottom, layer, footwear };

  const skinInfo = SKIN_DEPTHS[skinDepth];
  const glowColors = skinInfo.palette.glow;

  // Filter catalog items by gender
  const genderCatalog = CATALOG_ITEMS.filter(item =>
    item.gender.includes(gender) || item.gender.includes('unisex')
  );

  for (const category of categories) {
    if (!items[category] && occasionConfig.requiredItems.includes(category)) {
      // First try to find a matching catalog item
      const catalogMatch = genderCatalog.find(c => c.category === category);
      if (catalogMatch) {
        suggestions.push({
          category,
          color: catalogMatch.hex,
          reason: `Add ${catalogMatch.name} (₹${catalogMatch.priceRangeINR.min.toLocaleString()}–${catalogMatch.priceRangeINR.max.toLocaleString()}) to complete this ${occasionConfig.name.toLowerCase()} look`,
          catalogItem: catalogMatch,
        });
      } else {
        // Fallback to glow color
        const suggestedColor = glowColors[Math.floor(Math.random() * glowColors.length)];
        suggestions.push({
          category,
          color: suggestedColor,
          reason: `Add a ${category} in your glow color to complete this ${occasionConfig.name.toLowerCase()} look`,
        });
      }
    }
  }

  return suggestions;
}

export function generateOutfitRecommendations(
  wardrobeItems: GarmentItem[],
  skinDepth: SkinDepth,
  undertone: Undertone,
  contrastLevel: ContrastLevel,
  occasion: Occasion,
  gender: Gender = 'unisex',
  maxResults = 5
): OutfitRecommendation[] {
  const occasionConfig = OCCASIONS[occasion];
  const occasionTemplate = getOccasionTemplate(occasion, gender);

  const tops = wardrobeItems.filter(i => i.category === 'top');
  const bottoms = wardrobeItems.filter(i => i.category === 'bottom');
  const layers = wardrobeItems.filter(i => i.category === 'layer');
  const footwear = wardrobeItems.filter(i => i.category === 'footwear');

  const scoredOutfits: ScoredOutfit[] = [];

  // Generate all valid combinations
  for (const top of tops) {
    for (const bottom of bottoms) {
      // Check basic compatibility (not exact same color unless monochrome)
      if (top.dominantColor.toLowerCase() === bottom.dominantColor.toLowerCase()) {
        const topHsl = hexToHsl(top.dominantColor);
        const bottomHsl = hexToHsl(bottom.dominantColor);
        if (topHsl && bottomHsl && Math.abs(topHsl.l - bottomHsl.l) < 15) {
          continue; // Too similar, skip unless user wants monochrome
        }
      }

      for (const layerItem of [null, ...layers]) {
        for (const footwearItem of [null, ...footwear]) {
          // Calculate scores
          const skinHarmonyTop = calculateSkinHarmonyScore(top.dominantColor, skinDepth, undertone);
          const skinHarmonyBottom = calculateSkinHarmonyScore(bottom.dominantColor, skinDepth, undertone);
          const skinHarmonyLayer = layerItem ? calculateSkinHarmonyScore(layerItem.dominantColor, skinDepth, undertone) : 75;
          const skinHarmonyFootwear = footwearItem ? calculateSkinHarmonyScore(footwearItem.dominantColor, skinDepth, undertone) : 75;

          const skinHarmonyScore = (skinHarmonyTop + skinHarmonyBottom + skinHarmonyLayer + skinHarmonyFootwear) / 4;

          const colorTheoryScore = calculateColorTheoryScore(top.dominantColor, bottom.dominantColor);

          const occasionFitScore = calculateOccasionFitScore(top, bottom, layerItem, footwearItem, occasionConfig, occasionTemplate, gender);

          const overallScore =
            skinHarmonyScore * OUTFIT_SCORING_WEIGHTS.skinHarmony +
            colorTheoryScore * OUTFIT_SCORING_WEIGHTS.colorTheory +
            occasionFitScore * OUTFIT_SCORING_WEIGHTS.occasionFit;

          const explanation = generateExplanation(
            top, bottom, layerItem, footwearItem,
            skinDepth, undertone, occasion,
            { skinHarmony: skinHarmonyScore, colorTheory: colorTheoryScore, occasionFit: occasionFitScore }
          );

          const storeSuggestions = generateStoreSuggestions(
            top, bottom, layerItem, footwearItem,
            occasionConfig, skinDepth, undertone, gender
          );

          scoredOutfits.push({
            top,
            bottom,
            layer: layerItem,
            footwear: footwearItem,
            score: overallScore,
            skinHarmonyScore,
            colorTheoryScore,
            occasionFitScore,
            explanation,
            isStoreSuggestion: storeSuggestions.length > 0,
            storeSuggestions,
          });
        }
      }
    }
  }

  // Sort by score descending
  scoredOutfits.sort((a, b) => b.score - a.score);

  // Convert to OutfitRecommendation format
  return scoredOutfits.slice(0, maxResults).map((outfit, index) => ({
    id: `outfit-${occasion}-${Date.now()}-${index}`,
    top: outfit.top,
    bottom: outfit.bottom,
    layer: outfit.layer,
    footwear: outfit.footwear,
    occasion,
    overallScore: Math.round(outfit.score),
    skinHarmonyScore: Math.round(outfit.skinHarmonyScore),
    colorTheoryScore: Math.round(outfit.colorTheoryScore),
    occasionFitScore: Math.round(outfit.occasionFitScore),
    explanation: outfit.explanation,
    isStoreSuggestion: outfit.isStoreSuggestion,
    storeSuggestions: outfit.storeSuggestions,
  }));
}

// ---- What to Wear vs What to Avoid for Occasions ----
export interface WearAvoidBreakdown {
  occasion: Occasion;
  skinDepth: SkinDepth;
  undertone: Undertone;
  wearColors: { hex: string; name: string; reason: string; category: 'top' | 'bottom' | 'layer' | 'footwear' | 'accessory' }[];
  avoidColors: { hex: string; name: string; reason: string }[];
  generalGuidelines: string[];
}

function getColorName(hex: string): string {
  const indianNames: Record<string, string> = {
    '#FFFFFF': 'Crisp White',
    '#FFFFF0': 'Ivory',
    '#F5F5DC': 'Beige',
    '#F4E4BC': 'Sand',
    '#DCC896': 'Khaki',
    '#C3B091': 'Light Khaki',
    '#1A1A1A': 'Jet Black',
    '#36454F': 'Charcoal',
    '#1B2A4A': 'Midnight Navy',
    '#4A6FA5': 'Denim Blue',
    '#8B4513': 'Saddle Brown',
    '#D2B48C': 'Tan',
    '#C19A6B': 'Camel',
    '#800020': 'Burgundy',
    '#DC143C': 'Crimson',
    '#FF69B4': 'Hot Pink',
    '#FFB6C1': 'Pastel Pink',
    '#E2725B': 'Rust',
    '#50C878': 'Emerald Green',
    '#6B8E23': 'Olive Green',
    '#228B22': 'Forest Green',
    '#8FBC8F': 'Sage Green',
    '#FFDB58': 'Mustard Yellow',
    '#F59E0B': 'Amber',
    '#FF9933': 'Saffron Orange',
    '#FFA500': 'Orange',
    '#FF6347': 'Tomato Red',
    '#FF0000': 'Bright Red',
    '#800080': 'Purple',
    '#9370DB': 'Medium Purple',
    '#4169E1': 'Royal Blue',
    '#00CED1': 'Dark Turquoise',
    '#A8D0E6': 'Sky Blue',
    '#6366F1': 'Indigo',
    '#84CC16': 'Lime Green',
    '#65A30D': 'Olive',
    '#FFD700': 'Gold',
    '#C0C0C0': 'Silver',
    '#A0522D': 'Sienna',
    '#CD5C5C': 'Indian Red',
    '#DAA520': 'Goldenrod',
    '#FF8C00': 'Dark Orange',
    '#4682B4': 'Steel Blue',
    '#9400D3': 'Dark Violet',
    '#F0F8FF': 'Alice Blue',
    '#FF1493': 'Deep Pink',
    '#00FFFF': 'Cyan',
    '#20B2AA': 'Light Sea Green',
    '#8A2BE2': 'Blue Violet',
    '#9932CC': 'Dark Orchid',
    '#FF2400': 'Red',
    '#000080': 'Navy',
    '#0000CD': 'Medium Blue',
  };
  return indianNames[hex.toUpperCase()] || hex;
}

function getOccasionWearColors(
  occasion: Occasion,
  skinDepth: SkinDepth,
  undertone: Undertone,
  gender: Gender
): { hex: string; name: string; reason: string; category: 'top' | 'bottom' | 'layer' | 'footwear' | 'accessory' }[] {
  const skinInfo = SKIN_DEPTHS[skinDepth];
  const undertoneInfo = UNDERTONES[undertone];
  const occasionConfig = OCCASIONS[occasion];
  const festiveColors = getFestiveColorsForOccasion(occasion, gender);

  const glowColors = [...skinInfo.palette.glow, ...undertoneInfo.glowColors];
  const uniqueGlow = [...new Set(glowColors.map(c => c.toLowerCase()))].map(c => c.charAt(0).toUpperCase() + c.slice(1));

  const wearColors: { hex: string; name: string; reason: string; category: 'top' | 'bottom' | 'layer' | 'footwear' | 'accessory' }[] = [];

  // Add festive/cultural colors first (highest priority for festive occasions)
  for (const fc of festiveColors.slice(0, 3)) {
    wearColors.push({
      hex: fc.hex,
      name: fc.indianName || getColorName(fc.hex),
      reason: `${fc.context} — cultural significance for ${occasionConfig.name}`,
      category: 'top',
    });
  }

  // Add glow colors that match occasion color temperature
  const matchingGlow = uniqueGlow.filter(hex => {
    const temp = getColorTemperature(hex);
    return occasionConfig.colorTemperature === 'any' || occasionConfig.colorTemperature === temp;
  });

  const categories: ('top' | 'bottom' | 'layer' | 'footwear' | 'accessory')[] = ['top', 'bottom', 'layer', 'footwear', 'accessory'];
  let catIndex = 0;

  for (const hex of matchingGlow.slice(0, 5)) {
    wearColors.push({
      hex,
      name: getColorName(hex),
      reason: `Harmonizes with your ${skinDepth} skin depth and ${undertone} undertone`,
      category: categories[catIndex % categories.length],
    });
    catIndex++;
  }

  // Add occasion-specific template colors
  const template = getOccasionTemplate(occasion, gender);
  if (template?.slots) {
    for (const [category, slot] of Object.entries(template.slots)) {
      if (slot && wearColors.length < 8) {
        wearColors.push({
          hex: slot.color,
          name: slot.name,
          reason: `Classic ${occasionConfig.name} staple — ${slot.tags.join(', ')}`,
          category: category as 'top' | 'bottom' | 'layer' | 'footwear' | 'accessory',
        });
      }
    }
  }

  return wearColors.slice(0, 8);
}

function getOccasionAvoidColors(
  occasion: Occasion,
  skinDepth: SkinDepth,
  undertone: Undertone
): { hex: string; name: string; reason: string }[] {
  const skinInfo = SKIN_DEPTHS[skinDepth];
  const undertoneInfo = UNDERTONES[undertone];
  const occasionConfig = OCCASIONS[occasion];

  const avoidColors: { hex: string; name: string; reason: string }[] = [];

  // Colors that wash out this skin tone
  const allAvoidColors = [...skinInfo.palette.avoid, ...undertoneInfo.avoidColors];
  const uniqueAvoid = [...new Set(allAvoidColors.map(c => c.toLowerCase()))].map(c => c.charAt(0).toUpperCase() + c.slice(1));

  for (const hex of uniqueAvoid.slice(0, 4)) {
    avoidColors.push({
      hex,
      name: getColorName(hex),
      reason: `Washes out ${skinDepth} skin with ${undertone} undertone`,
    });
  }

  // Occasion-banned colors
  for (const hex of occasionConfig.bannedColors.slice(0, 3)) {
    if (!avoidColors.some(c => c.hex.toLowerCase() === hex.toLowerCase())) {
      avoidColors.push({
        hex,
        name: getColorName(hex),
        reason: `Not appropriate for ${occasionConfig.name} dress code`,
      });
    }
  }

  // Colors with wrong temperature for occasion
  if (occasionConfig.colorTemperature !== 'any') {
    const wrongTempColors = ['#FF0000', '#00FFFF', '#FF00FF', '#FFFF00', '#800080', '#FFA500'];
    for (const hex of wrongTempColors) {
      const temp = getColorTemperature(hex);
      if (temp !== occasionConfig.colorTemperature && temp !== 'neutral' && avoidColors.length < 6) {
        if (!avoidColors.some(c => c.hex.toLowerCase() === hex.toLowerCase())) {
          avoidColors.push({
            hex,
            name: getColorName(hex),
            reason: `${occasionConfig.colorTemperature} tones preferred for ${occasionConfig.name}`,
          });
        }
      }
    }
  }

  return avoidColors.slice(0, 6);
}

export function generateWearAvoidBreakdown(
  occasion: Occasion,
  skinDepth: SkinDepth,
  undertone: Undertone,
  contrastLevel: ContrastLevel,
  gender: Gender = 'unisex'
): WearAvoidBreakdown {
  const occasionConfig = OCCASIONS[occasion];

  const wearColors = getOccasionWearColors(occasion, skinDepth, undertone, gender);
  const avoidColors = getOccasionAvoidColors(occasion, skinDepth, undertone);

  const generalGuidelines = [
    ...occasionConfig.styleGuidelines,
    `Your ${skinDepth} skin with ${undertone} undertone glows in ${wearColors.slice(0, 3).map(c => c.name).join(', ')}`,
    `Avoid ${avoidColors.slice(0, 2).map(c => c.name).join(' and ')} — they clash with your natural coloring`,
    contrastLevel === 'high' ? 'High contrast outfits (light top + dark bottom) will flatter you most' :
    contrastLevel === 'low' ? 'Monochromatic and tone-on-tone looks work beautifully for you' :
    'Balanced contrast with one focal point creates your best look',
  ];

  return {
    occasion,
    skinDepth,
    undertone,
    wearColors,
    avoidColors,
    generalGuidelines,
  };
}

export function calculateHarmonyMatches(
  garmentColor: string,
  garmentName: string,
  targetCategory: 'top' | 'bottom',
  availableItems: GarmentItem[],
  skinDepth?: SkinDepth,
  undertone?: Undertone
): Array<{
  garmentColor: string;
  garmentName: string;
  matchedColor: string;
  matchedName: string;
  harmonyScore: number;
  harmonyType: 'complementary' | 'analogous' | 'triadic' | 'monochrome' | 'earth-tone' | 'neutral';
  reasoning: string;
}> {
  const targetItems = availableItems.filter(i => i.category === targetCategory);
  const garmentHsl = hexToHsl(garmentColor);

  if (!garmentHsl) return [];

  const matches = targetItems.map(item => {
    const itemHsl = hexToHsl(item.dominantColor);
    if (!itemHsl) return null;

    const hueDiff = Math.abs(garmentHsl.h - itemHsl.h);
    const normalizedDiff = hueDiff > 180 ? 360 - hueDiff : hueDiff;

    const garmentLum = getLuminance(garmentColor);
    const itemLum = getLuminance(item.dominantColor);
    const contrast = Math.abs(garmentLum - itemLum);

    let harmonyType: 'complementary' | 'analogous' | 'triadic' | 'monochrome' | 'earth-tone' | 'neutral' = 'neutral';
    let score = 50;
    let reasoning = '';

    // Determine harmony type and score
    if (normalizedDiff >= 150 && normalizedDiff <= 210) {
      harmonyType = 'complementary';
      score = 90 + contrast * 10;
      reasoning = 'Complementary colors create vibrant, high-contrast pairings';
    } else if (normalizedDiff <= 45) {
      harmonyType = 'analogous';
      score = 80 + contrast * 15;
      reasoning = 'Analogous colors sit next to each other on the color wheel for harmonious look';
    } else if (normalizedDiff >= 100 && normalizedDiff <= 140) {
      harmonyType = 'triadic';
      score = 85 + contrast * 5;
      reasoning = 'Triadic colors are evenly spaced for balanced, dynamic contrast';
    } else if (normalizedDiff <= 15 && contrast > 0.3) {
      harmonyType = 'monochrome';
      score = 85;
      reasoning = 'Monochromatic pairing in same hue with different values elongates silhouette';
    } else {
      const garmentTemp = getColorTemperature(garmentColor);
      const itemTemp = getColorTemperature(item.dominantColor);
      const garmentSat = garmentHsl.s;
      const itemSat = itemHsl.s;

      if (garmentTemp === 'warm' && itemTemp === 'warm' && garmentSat < 60 && itemSat < 60) {
        harmonyType = 'earth-tone';
        score = 88;
        reasoning = 'Earth tone combination feels natural and grounded';
      } else if ((garmentSat < 20 && itemSat > 30) || (itemSat < 20 && garmentSat > 30)) {
        harmonyType = 'neutral';
        score = 75 + contrast * 10;
        reasoning = 'Neutral paired with color provides versatile, balanced styling';
      } else {
        score = 60 + contrast * 15;
        reasoning = 'Colors work together with moderate harmony';
      }
    }

    // Boost score if matches user's skin tone
    if (skinDepth && undertone) {
      const skinHarmony = calculateSkinHarmonyScore(item.dominantColor, skinDepth, undertone);
      score = (score + skinHarmony) / 2;
    }

    return {
      garmentColor,
      garmentName,
      matchedColor: item.dominantColor,
      matchedName: item.name,
      harmonyScore: Math.round(Math.max(0, Math.min(100, score))),
      harmonyType,
      reasoning,
    };
  }).filter(Boolean) as Array<{
    garmentColor: string;
    garmentName: string;
    matchedColor: string;
    matchedName: string;
    harmonyScore: number;
    harmonyType: 'complementary' | 'analogous' | 'triadic' | 'monochrome' | 'earth-tone' | 'neutral';
    reasoning: string;
  }>;

  // Sort by harmony score descending
  matches.sort((a, b) => b.harmonyScore - a.harmonyScore);

  return matches;
}