import { useState, useCallback, useEffect } from 'react';
import type { GarmentItem, HarmonyMatch, GarmentCategory } from '@/types';
import { extractGarmentColor, generateThumbnail } from '@/lib/garment-color';
import { calculateHarmonyMatches } from '@/lib/outfit-engine';
import { generateId } from '@/lib/utils';

interface MatchGarmentState {
  selectedGarment: GarmentItem | null;
  selectedCategory: GarmentCategory;
  matches: HarmonyMatch[];
  loading: boolean;
  error: string | null;
  pickedColor: string | null;
}

const initialState: MatchGarmentState = {
  selectedGarment: null,
  selectedCategory: 'top',
  matches: [],
  loading: false,
  error: null,
  pickedColor: null,
};

export function useMatchGarment(
  wardrobeItems: GarmentItem[],
  skinDepth?: string,
  undertone?: string
) {
  const [state, setState] = useState<MatchGarmentState>(initialState);

  // Set selected category (top or bottom)
  const setSelectedCategory = useCallback((category: GarmentCategory) => {
    setState(prev => ({
      ...prev,
      selectedCategory: category === 'top' || category === 'bottom' ? category : prev.selectedCategory,
      selectedGarment: null,
      matches: [],
      pickedColor: null,
    }));
  }, []);

  // Set picked color from color picker
  const setPickedColor = useCallback((color: string) => {
    setState(prev => ({
      ...prev,
      pickedColor: color,
      selectedGarment: null,
      matches: [],
    }));
    // Calculate matches for picked color
    if (color) {
      calculateMatchesForColor(color, wardrobeItems, skinDepth, undertone);
    }
  }, [wardrobeItems, skinDepth, undertone]);

  // Set selected garment from wardrobe
  const setSelectedGarment = useCallback((garment: GarmentItem | null) => {
    setState(prev => ({
      ...prev,
      selectedGarment: garment,
      pickedColor: null,
      matches: [],
    }));
    if (garment) {
      calculateMatchesForGarment(garment, wardrobeItems, skinDepth, undertone);
    }
  }, [wardrobeItems, skinDepth, undertone]);

  // Upload garment image and extract color
  const uploadGarment = useCallback(async (file: File, category: GarmentCategory) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = url;
      });

      const { dominantColor, colorName, palette, confidence } = await extractGarmentColor(img, category);
      const thumbnailDataUrl = await generateThumbnail(img);

      const garment: GarmentItem = {
        id: generateId(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        category,
        dominantColor,
        colorName,
        imageDataUrl: url,
        thumbnailDataUrl,
        tags: [],
        favorite: false,
        uploadedAt: Date.now(),
        metadata: {
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          fileSize: file.size,
          extractedColors: palette,
        },
      };

      setState(prev => ({ ...prev, selectedGarment: garment, loading: false }));
      calculateMatchesForGarment(garment, wardrobeItems, skinDepth, undertone);

      return garment;
    } catch (error) {
      console.error('Failed to upload garment:', error);
      setState(prev => ({ ...prev, loading: false, error: 'Failed to process garment image' }));
      return null;
    }
  }, [wardrobeItems, skinDepth, undertone]);

  // Calculate matches for a picked color
  const calculateMatchesForColor = useCallback((
    color: string,
    items: GarmentItem[],
    skinDepth?: string,
    undertone?: string
  ) => {
    const targetCategory = state.selectedCategory === 'top' ? 'bottom' : 'top';
    const matches = calculateHarmonyMatches(
      color,
      'Picked Color',
      targetCategory,
      items,
      skinDepth as any,
      undertone as any
    );
    setState(prev => ({ ...prev, matches }));
  }, [state.selectedCategory]);

  // Calculate matches for a garment
  const calculateMatchesForGarment = useCallback((
    garment: GarmentItem,
    items: GarmentItem[],
    skinDepth?: string,
    undertone?: string
  ) => {
    const targetCategory = garment.category === 'top' ? 'bottom' : 'top';
    const matches = calculateHarmonyMatches(
      garment.dominantColor,
      garment.name,
      targetCategory,
      items,
      skinDepth as any,
      undertone as any
    );
    setState(prev => ({ ...prev, matches }));
  }, []);

  // Clear selection
  const clearSelection = useCallback(() => {
    setState(initialState);
  }, []);

  // Get match by index
  const getMatch = useCallback((index: number) => {
    return state.matches[index] || null;
  }, [state.matches]);

  return {
    ...state,
    setSelectedCategory,
    setPickedColor,
    setSelectedGarment,
    uploadGarment,
    clearSelection,
    getMatch,
    targetCategory: state.selectedCategory === 'top' ? 'bottom' : 'top',
  };
}