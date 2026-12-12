import { useState, useCallback, useEffect, useMemo } from 'react';
import type { OutfitRecommendation, Occasion, GarmentItem, SkinDepth, Undertone, ContrastLevel, Gender } from '@/types';
import { generateOutfitRecommendations, generateWearAvoidBreakdown, type WearAvoidBreakdown } from '@/lib/outfit-engine';
import { OCCASIONS, OCCASION_ORDER } from '@/lib/constants';

interface OccasionState {
  selectedOccasion: Occasion;
  recommendations: OutfitRecommendation[];
  generating: boolean;
  error: string | null;
}

const initialState: OccasionState = {
  selectedOccasion: 'college-fit',
  recommendations: [],
  generating: false,
  error: null,
};

export function useOccasion(
  wardrobeItems: GarmentItem[],
  skinDepth: SkinDepth,
  undertone: Undertone,
  contrastLevel: ContrastLevel,
  gender: Gender = 'unisex'
) {
  const [state, setState] = useState<OccasionState>(initialState);

  const occasions = OCCASION_ORDER.map(id => OCCASIONS[id]);

  // Set selected occasion
  const setSelectedOccasion = useCallback((occasion: Occasion) => {
    setState(prev => ({ ...prev, selectedOccasion: occasion, recommendations: [] }));
  }, []);

  // Generate outfit recommendations
  const generateOutfits = useCallback(async () => {
    if (wardrobeItems.length === 0) {
      setState(prev => ({ ...prev, error: 'Add items to your wardrobe first', generating: false }));
      return;
    }

    setState(prev => ({ ...prev, generating: true, error: null }));

    try {
      const recommendations = generateOutfitRecommendations(
        wardrobeItems,
        skinDepth,
        undertone,
        contrastLevel,
        state.selectedOccasion,
        gender,
        10
      );

      setState(prev => ({
        ...prev,
        recommendations,
        generating: false,
      }));
    } catch (error) {
      console.error('Failed to generate outfits:', error);
      setState(prev => ({
        ...prev,
        generating: false,
        error: 'Failed to generate outfit recommendations',
      }));
    }
  }, [wardrobeItems, skinDepth, undertone, contrastLevel, state.selectedOccasion, gender]);

  // Clear recommendations
  const clearRecommendations = useCallback(() => {
    setState(prev => ({ ...prev, recommendations: [] }));
  }, []);

  // Get occasion config
  const getOccasionConfig = useCallback((occasion: Occasion) => {
    return OCCASIONS[occasion];
  }, []);

  // Generate wear/avoid breakdown for current occasion and skin tone
  const wearAvoidBreakdown = useMemo(() => {
    return generateWearAvoidBreakdown(
      state.selectedOccasion,
      skinDepth,
      undertone,
      contrastLevel,
      gender
    );
  }, [state.selectedOccasion, skinDepth, undertone, contrastLevel, gender]);

  return {
    ...state,
    occasions,
    setSelectedOccasion,
    generateOutfits,
    clearRecommendations,
    getOccasionConfig,
    wearAvoidBreakdown,
  };
}