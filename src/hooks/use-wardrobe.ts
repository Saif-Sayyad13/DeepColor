import { useState, useCallback, useEffect } from 'react';
import type { GarmentItem, GarmentCategory } from '@/types';
import { DEMO_AARAV_WARDROBE, DEMO_ANANYA_WARDROBE } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { extractGarmentColor, generateThumbnail } from '@/lib/garment-color';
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

export function useWardrobe(profileId?: string) {
  const [state, setState] = useState<WardrobeState>(initialState);

  // Load wardrobe from storage
  const loadWardrobe = useCallback(async (pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) {
      setState({ items: [], loading: false, error: null });
      return;
    }
    setState(prev => ({ ...prev, loading: true }));
    try {
      const items = await getWardrobeItems(targetProfileId);
      setState({ items, loading: false, error: null });
    } catch (error) {
      console.error('Failed to load wardrobe:', error);
      setState(prev => ({ ...prev, loading: false, error: 'Failed to load wardrobe' }));
    }
  }, [profileId]);

  useEffect(() => {
    loadWardrobe();
  }, [loadWardrobe]);

  // Add item to wardrobe
  const addItem = useCallback(async (
    file: File,
    category: GarmentCategory,
    name?: string,
    tags: string[] = [],
    pid?: string
  ): Promise<GarmentItem | null> => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) {
      setState(prev => ({ ...prev, error: 'No active profile' }));
      return null;
    }
    try {
      // Load image
      const url = URL.createObjectURL(file);
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = url;
      });

      // Extract dominant color
      const { dominantColor, colorName, palette, confidence, lab, secondaryColor, secondaryColorName, secondaryLab } =
        await extractGarmentColor(img, category);

      // Generate thumbnail
      const thumbnailDataUrl = generateThumbnail(img);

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
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          fileSize: file.size,
          extractedColors: palette,
        },
      };

      // Save to storage
      await saveWardrobeItem(item, targetProfileId);

      // Update state
      setState(prev => ({ ...prev, items: [item, ...prev.items] }));

      return item;
    } catch (error) {
      console.error('Failed to add wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to add item to wardrobe' }));
      return null;
    }
  }, [profileId]);

  // Remove item from wardrobe
  const removeItem = useCallback(async (id: string, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
    try {
      await deleteWardrobeItem(id, targetProfileId);
      setState(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
    } catch (error) {
      console.error('Failed to remove wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to remove item' }));
    }
  }, [profileId]);

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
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
  }, [profileId, state.items]);

  // Update item
  const updateItem = useCallback(async (id: string, updates: Partial<GarmentItem>, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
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
  }, [profileId, state.items]);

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
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;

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
  }, [profileId, addItem]);

  // Clear wardrobe
  const clearWardrobeItems = useCallback(async (pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
    try {
      await clearWardrobe(targetProfileId);
      setState({ items: [], loading: false, error: null });
    } catch (error) {
      console.error('Failed to clear wardrobe:', error);
    }
  }, [profileId]);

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