import { useState, useCallback, useEffect } from 'react';
import type { GarmentItem, GarmentCategory, WardrobeData } from '@/types';
import { STORAGE_KEYS, SAMPLE_WARDROBE_ITEMS } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { extractGarmentColor, generateThumbnail } from '@/lib/garment-color';
import { openDB } from 'idb';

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

let dbPromise: Promise<any> | null = null;

async function getWardrobeDB() {
  if (!dbPromise) {
    dbPromise = openDB('DeepColorWardrobe', 1, {
      upgrade(db) {
        const store = db.createObjectStore('wardrobe', { keyPath: 'id' });
        store.createIndex('by-category', 'category');
        store.createIndex('by-uploadedAt', 'uploadedAt');
      },
    });
  }
  return dbPromise;
}

export function useWardrobe() {
  const [state, setState] = useState<WardrobeState>(initialState);

  // Load wardrobe from IndexedDB
  const loadWardrobe = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      const db = await getWardrobeDB();
      const items = await db.getAllFromIndex('wardrobe', 'by-uploadedAt');
      // Sort newest first
      items.sort((a: GarmentItem, b: GarmentItem) => b.uploadedAt - a.uploadedAt);
      setState({ items, loading: false, error: null });
    } catch (error) {
      console.error('Failed to load wardrobe:', error);
      setState(prev => ({ ...prev, loading: false, error: 'Failed to load wardrobe' }));
    }
  }, []);

  useEffect(() => {
    loadWardrobe();
  }, [loadWardrobe]);

  // Add item to wardrobe
  const addItem = useCallback(async (
    file: File,
    category: GarmentCategory,
    name?: string,
    tags: string[] = []
  ): Promise<GarmentItem | null> => {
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
      const { dominantColor, colorName, palette, confidence } = await extractGarmentColor(img, category);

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
        metadata: {
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
          fileSize: file.size,
          extractedColors: palette,
        },
      };

      // Save to IndexedDB
      const db = await getWardrobeDB();
      await db.put('wardrobe', item);

      // Update state
      setState(prev => ({ ...prev, items: [item, ...prev.items] }));

      return item;
    } catch (error) {
      console.error('Failed to add wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to add item to wardrobe' }));
      return null;
    }
  }, []);

  // Remove item from wardrobe
  const removeItem = useCallback(async (id: string) => {
    try {
      const db = await getWardrobeDB();
      await db.delete('wardrobe', id);
      setState(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
    } catch (error) {
      console.error('Failed to remove wardrobe item:', error);
      setState(prev => ({ ...prev, error: 'Failed to remove item' }));
    }
  }, []);

  // Toggle favorite
  const toggleFavorite = useCallback(async (id: string) => {
    try {
      const db = await getWardrobeDB();
      const item = await db.get('wardrobe', id);
      if (item) {
        item.favorite = !item.favorite;
        await db.put('wardrobe', item);
        setState(prev => ({
          ...prev,
          items: prev.items.map(i => i.id === id ? { ...i, favorite: !i.favorite } : i),
        }));
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  }, []);

  // Update item
  const updateItem = useCallback(async (id: string, updates: Partial<GarmentItem>) => {
    try {
      const db = await getWardrobeDB();
      const item = await db.get('wardrobe', id);
      if (item) {
        const updated = { ...item, ...updates };
        await db.put('wardrobe', updated);
        setState(prev => ({
          ...prev,
          items: prev.items.map(i => i.id === id ? updated : i),
        }));
      }
    } catch (error) {
      console.error('Failed to update wardrobe item:', error);
    }
  }, []);

  // Get items by category
  const getItemsByCategory = useCallback((category: GarmentCategory) => {
    return state.items.filter(item => item.category === category);
  }, [state.items]);

  // Get favorite items
  const getFavorites = useCallback(() => {
    return state.items.filter(item => item.favorite);
  }, [state.items]);

  // Load sample wardrobe items
  const loadSampleWardrobe = useCallback(async () => {
    try {
      const db = await getWardrobeDB();
      const count = await db.count('wardrobe');
      if (count > 0) return; // Already has items

      for (const sample of SAMPLE_WARDROBE_ITEMS) {
        const response = await fetch(sample.src);
        const blob = await response.blob();
        const file = new File([blob], `${sample.id}.svg`, { type: 'image/svg+xml' });
        await addItem(file, sample.category, sample.name, []);
      }
    } catch (error) {
      console.error('Failed to load sample wardrobe:', error);
    }
  }, [addItem]);

  // Clear wardrobe
  const clearWardrobe = useCallback(async () => {
    try {
      const db = await getWardrobeDB();
      await db.clear('wardrobe');
      setState({ items: [], loading: false, error: null });
    } catch (error) {
      console.error('Failed to clear wardrobe:', error);
    }
  }, []);

  return {
    ...state,
    addItem,
    removeItem,
    toggleFavorite,
    updateItem,
    getItemsByCategory,
    getFavorites,
    loadSampleWardrobe,
    clearWardrobe,
    refresh: loadWardrobe,
  };
}