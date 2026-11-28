'use client';

import { useState, useEffect, useCallback } from 'react';
import { getAllAnalytics, clearAllAnalytics, exportAnalytics } from '@/lib/admin-storage';

interface AdminStats {
  totalProfiles: number;
  activeProfiles: number;
  totalAnalyses: number;
  analysesToday: number;
  totalWardrobeItems: number;
  avgItemsPerProfile: number;
  totalOutfitsGenerated: number;
  avgOutfitsPerSession: number;
  skinToneDistribution: Record<string, number>;
  undertoneDistribution: Record<string, number>;
  occasionUsage: Record<string, number>;
  languageUsage: Record<string, number>;
  genderDistribution: Record<string, number>;
  profileDetails: Array<{
    id: string;
    name: string;
    email: string;
    isDemo: boolean;
    gender: string;
    analysisCount: number;
    wardrobeCount: number;
    outfitCount: number;
    lastActiveAt: number;
    createdAt: number;
    skinDepth: string;
    undertone: string;
    contrastLevel: string;
    language: string;
    theme: string;
  }>;
  storage: {
    indexedDBSize: number;
    indexedDBEntries: number;
    localStorageSize: number;
    localStorageKeys: number;
    modelCacheSize: number;
    modelCached: boolean;
    analysesSize: number;
    wardrobeSize: number;
    outfitsSize: number;
    preferencesSize: number;
    exportCount: number;
    lastExport: number | null;
  };
}

interface ModelStats {
  totalInferences: number;
  avgInferenceTime: number;
  p50InferenceTime: number;
  p95InferenceTime: number;
  maxInferenceTime: number;
  avgConfidence: number;
  minConfidence: number;
  webgpuPercentage: number;
  wasmPercentage: number;
  backendDistribution: Record<string, number>;
  confidenceBuckets: Record<string, number>;
  recentInferences: Array<{
    timestamp: number;
    backend: string;
    inferenceTime: number;
    confidence: number;
    skinDepth: string;
    undertone: string;
  }>;
}

interface AdminState {
  stats: AdminStats;
  modelStats: ModelStats;
  loading: boolean;
  error: string | null;
}

const initialStats: AdminStats = {
  totalProfiles: 0,
  activeProfiles: 0,
  totalAnalyses: 0,
  analysesToday: 0,
  totalWardrobeItems: 0,
  avgItemsPerProfile: 0,
  totalOutfitsGenerated: 0,
  avgOutfitsPerSession: 0,
  skinToneDistribution: {},
  undertoneDistribution: {},
  occasionUsage: {},
  languageUsage: {},
  genderDistribution: {},
  profileDetails: [],
  storage: {
    indexedDBSize: 0,
    indexedDBEntries: 0,
    localStorageSize: 0,
    localStorageKeys: 0,
    modelCacheSize: 0,
    modelCached: false,
    analysesSize: 0,
    wardrobeSize: 0,
    outfitsSize: 0,
    preferencesSize: 0,
    exportCount: 0,
    lastExport: null,
  },
};

const initialModelStats: ModelStats = {
  totalInferences: 0,
  avgInferenceTime: 0,
  p50InferenceTime: 0,
  p95InferenceTime: 0,
  maxInferenceTime: 0,
  avgConfidence: 0,
  minConfidence: 0,
  webgpuPercentage: 0,
  wasmPercentage: 0,
  backendDistribution: {},
  confidenceBuckets: {},
  recentInferences: [],
};

export function useAdmin() {
  const [state, setState] = useState<AdminState>({
    stats: initialStats,
    modelStats: initialModelStats,
    loading: true,
    error: null,
  });

  const loadStats = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const analytics = await getAllAnalytics();
      setState(prev => ({
        ...prev,
        stats: analytics.stats,
        modelStats: analytics.modelStats,
        loading: false,
      }));
    } catch (e) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: e instanceof Error ? e.message : 'Failed to load analytics',
      }));
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const refreshStats = useCallback(async () => {
    await loadStats();
  }, [loadStats]);

  const handleClearAnalytics = useCallback(async () => {
    try {
      await clearAllAnalytics();
      await loadStats();
    } catch (e) {
      console.error('Failed to clear analytics:', e);
    }
  }, [loadStats]);

  const handleExportAnalytics = useCallback(async () => {
    try {
      const csv = await exportAnalytics();
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deepcolor-analytics-${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Failed to export analytics:', e);
    }
  }, []);

  return {
    stats: state.stats,
    modelStats: state.modelStats,
    loading: state.loading,
    error: state.error,
    refreshStats,
    clearAnalytics: handleClearAnalytics,
    exportAnalytics: handleExportAnalytics,
  };
}