import { useState, useCallback, useEffect, useRef } from 'react';
import type { GarmentItem, GarmentCategory } from '@/types';
import { DEMO_AARAV_WARDROBE, DEMO_ANANYA_WARDROBE } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { extractGarmentColor, generateThumbnail } from '@/lib/garment-color';
import { resolveToDrawable } from '@/lib/model';
import {
  getWardrobeItems,
  saveWardrobeItem,
  deleteWardrobeItem,
  clearWardrobe,
  getActiveProfile,
} from '@/lib/storage';

interface WardrobeState {
  items: GarmentItem[];
  loading: boolean;
  error: string | null;
}

const initialState: WardrobeState = {
  items: [],
  loading: true,
  error: null,
};

// Fallback profile ID for users who skipped onboarding
const FALLBACK_PROFILE_ID = 'guest';

export function useWardrobe(profileId?: string) {
  const [state, setState] = useState<WardrobeState>(initialState);
  const isInitialLoadRef = useRef(true);

  // Resolve profile ID - fallback to 'guest' if no active profile
  const resolveProfileId = useCallback(async (pid?: string): Promise<string> => {
    return pid || profileId || (await getActiveProfile())?.id || FALLBACK_PROFILE_ID;
  }, [profileId]);

  // Load wardrobe from storage
  const loadWardrobe = useCallback(async (pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);
    setState(prev => ({ ...prev, loading: true }));
    try {
      const items = await getWardrobeItems(targetProfileId);
      setState({ items, loading: false, error: null });
    } catch (error) {
      console.error('Failed to load wardrobe:', error);
      setState(prev => ({ ...prev, loading: false, error: 'Failed to load wardrobe' }));
    }
  }, [resolveProfileId]);

  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      loadWardrobe();
    }
  }, [loadWardrobe]);

  // Add item to wardrobe
  const addItem = useCallback(async (
    file: File,
    category: GarmentCategory,
    name?: string,
    tags: string[] = [],
    pid?: string
  ): Promise<GarmentItem | null> => {
    const targetProfileId = await resolveProfileId(pid);
    try {
      // Load image safely using shared resolver
      const url = URL.createObjectURL(file);
      const { element: img, width, height } = await resolveToDrawable(url);

      // Extract dominant color - img is HTMLImageElement when loading from URL
      const { dominantColor, colorName, palette, confidence, lab, secondaryColor, secondaryColorName, secondaryLab } =
        await extractGarmentColor(img as HTMLImageElement, category);

      // Generate thumbnail (now async)
      const thumbnailDataUrl = await generateThumbnail(img as HTMLImageElement);

      // Create garment item
      const item: GarmentItem = {
        id: generateId(),
        name: name || file.name.replace(/\.[^/.]+$/, ''),
        category,
        dominantColor,
        colorName,
        imageDataUrl: url,
        thumbnailDataUrl,
        tags,
        favorite: false,
        uploadedAt: Date.now(),
        lab,
        secondaryColor,
        secondaryColorName,
        metadata: {
          width,
          height,
          fileSize: file.size,
          extractedColors: palette,
        },
      };

      // Save to storage
      await saveWardrobeItem(item, targetProfileId);

      // Update state
      setState(prev => ({ ...prev, items: [item, ...prev.items], error: null }));

      return item;
    } catch (error) {
      console.error('Failed to add wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to add item to wardrobe' }));
      return null;
    }
  }, [resolveProfileId]);

  // Remove item from wardrobe
  const removeItem = useCallback(async (id: string, pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);
    try {
      await deleteWardrobeItem(id, targetProfileId);
      setState(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id), error: null }));
    } catch (error) {
      console.error('Failed to remove wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to remove item' }));
    }
  }, [resolveProfileId]);

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string, pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);
    try {
      const item = state.items.find(i => i.id === id);
      if (item) {
        const updated = { ...item, favorite: !item.favorite };
        await saveWardrobeItem(updated, targetProfileId);
        setState(prev => ({
          ...prev,
          items: prev.items.map(i => i.id === id ? updated : i),
        }));
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  }, [resolveProfileId, state.items]);

  // Update item
  const updateItem = useCallback(async (id: string, updates: Partial<GarmentItem>, pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);
    try {
      const item = state.items.find(i => i.id === id);
      if (item) {
        const updated = { ...item, ...updates };
        await saveWardrobeItem(updated, targetProfileId);
        setState(prev => ({
          ...prev,
          items: prev.items.map(i => i.id === id ? updated : i),
        }));
      }
    } catch (error) {
      console.error('Failed to update wardrobe item:', error);
    }
  }, [resolveProfileId, state.items]);

  // Get items by category
  const getItemsByCategory = useCallback((category: GarmentCategory) => {
    return state.items.filter(item => item.category === category);
  }, [state.items]);

  // Get favorite items
  const getFavorites = useCallback(() => {
    return state.items.filter(item => item.favorite);
  }, [state.items]);

  // Load sample wardrobe items for demo profiles
  const loadSampleWardrobe = useCallback(async (pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);

    const isAarav = targetProfileId === 'demo-aarav';
    const isAnanya = targetProfileId === 'demo-ananya';
    const samples = isAarav ? DEMO_AARAV_WARDROBE : isAnanya ? DEMO_ANANYA_WARDROBE : [];

    if (samples.length === 0) return;

    try {
      for (const sample of samples) {
        // Create SVG from color
        const svg = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
            <rect width="200" height="200" fill="${sample.color}"/>
            <text x="100" y="100" font-family="system-ui" font-size="14" fill="white" text-anchor="middle" dominant-baseline="middle" opacity="0.7">
              ${sample.name}
            </text>
          </svg>
        `;
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const file = new File([blob], `${sample.name.toLowerCase().replace(/\s+/g, '-')}.svg`, { type: 'image/svg+xml' });
        await addItem(file, sample.category, sample.name, [...sample.tags], targetProfileId);
      }
    } catch (error) {
      console.error('Failed to load sample wardrobe:', error);
    }
  }, [resolveProfileId, addItem]);

  // Clear wardrobe
  const clearWardrobeItems = useCallback(async (pid?: string) => {
    const targetProfileId = await resolveProfileId(pid);
    try {
      await clearWardrobe(targetProfileId);
      setState({ items: [], loading: false, error: null });
    } catch (error) {
      console.error('Failed to clear wardrobe:', error);
    }
  }, [resolveProfileId]);

  return {
    ...state,
    addItem,
    removeItem,
    toggleFavorite,
    updateItem,
    getItemsByCategory,
    getFavorites,
    loadSampleWardrobe,
    clearWardrobe: clearWardrobeItems,
    refresh: loadWardrobe,
  };
}