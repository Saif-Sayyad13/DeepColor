import { useState, useCallback, useEffect } from 'react';
import type { AnalysisResult, HistoryFilters, SkinDepth } from '@/types';
import {
  getAllAnalyses,
  saveAnalysis,
  deleteAnalysis,
  clearAllAnalyses,
  getActiveProfile,
} from '@/lib/storage';
import { generateId } from '@/lib/utils';

type AnyAnalysis = AnalysisResult & { [key: string]: any };

/**
 * Normalize legacy skinTone/skinDepth property from stored records
 * Legacy v1 records used 'skinTone', v2+ uses 'skinDepth'
 */
function normalizeSkinDepth(record: any): SkinDepth {
  const raw = record?.skinDepth ?? record?.skinTone ?? 'honey';
  const normalized = String(raw).toLowerCase();
  const validDepths: SkinDepth[] = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];
  return validDepths.includes(normalized as SkinDepth) ? normalized as SkinDepth : 'honey';
}

function normalizeAnalysis(record: any): AnalysisResult {
  const skinDepth = normalizeSkinDepth(record);
  return { ...record, skinDepth };
}

export function useHistory(profileId?: string) {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<HistoryFilters>({
    search: '',
    skinDepth: 'all',
    undertone: 'all',
    contrastLevel: 'all',
    dateRange: 'all',
    sortBy: 'newest',
  });

  // Load analyses
  const loadAnalyses = useCallback(async (pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) {
      setAnalyses([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getAllAnalyses(targetProfileId);
      // Additional safety normalization in case db layer is bypassed
      const normalized = data.map(normalizeAnalysis);
      setAnalyses(normalized.sort((a: AnalysisResult, b: AnalysisResult) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error('Failed to load analyses:', error);
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    loadAnalyses();
  }, [loadAnalyses]);

  // Filter analyses
  const filteredAnalyses = analyses.filter(analysis => {
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matchesSkinDepth = analysis.skinDepth.toLowerCase().includes(search);
      const matchesId = analysis.id.toLowerCase().includes(search);
      const matchesTags = analysis.tags?.some(t => t.toLowerCase().includes(search));
      if (!matchesSkinDepth && !matchesId && !matchesTags) return false;
    }

    if (filters.skinDepth !== 'all' && analysis.skinDepth !== filters.skinDepth) {
      return false;
    }

    if (filters.undertone !== 'all' && analysis.undertone !== filters.undertone) {
      return false;
    }

    if (filters.contrastLevel !== 'all' && analysis.contrastLevel !== filters.contrastLevel) {
      return false;
    }

    if (filters.dateRange !== 'all') {
      const now = Date.now();
      const day = 86400000;
      const week = 604800000;
      const month = 2592000000;

      let cutoff = 0;
      switch (filters.dateRange) {
        case 'today': cutoff = now - day; break;
        case 'week': cutoff = now - week; break;
        case 'month': cutoff = now - month; break;
      }

      if (analysis.timestamp < cutoff) return false;
    }

    return true;
  });

  // Sort analyses
  const sortedAnalyses = [...filteredAnalyses].sort((a: AnalysisResult, b: AnalysisResult) => {
    switch (filters.sortBy) {
      case 'newest': return b.timestamp - a.timestamp;
      case 'oldest': return a.timestamp - b.timestamp;
      case 'confidence': return b.confidence - a.confidence;
    }
  });

  // Add analysis
  const addAnalysis = useCallback(async (analysis: Omit<AnalysisResult, 'id' | 'timestamp'>, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return null;

    const newAnalysis: AnalysisResult = {
      ...analysis,
      id: generateId(),
      timestamp: Date.now(),
      profileId: targetProfileId,
    };
    await saveAnalysis(newAnalysis);
    setAnalyses(prev => [newAnalysis, ...prev]);
    return newAnalysis;
  }, [profileId]);

  // Remove analysis
  const removeAnalysis = useCallback(async (id: string, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
    await deleteAnalysis(id, targetProfileId);
    setAnalyses(prev => prev.filter(a => a.id !== id));
  }, [profileId]);

  // Clear all
  const clearHistory = useCallback(async (pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
    await clearAllAnalyses(targetProfileId);
    setAnalyses([]);
  }, [profileId]);

  // Update analysis (tags, notes)
  const updateAnalysis = useCallback(async (id: string, updates: Partial<AnalysisResult>, pid?: string) => {
    const targetProfileId = pid || profileId || (await getActiveProfile())?.id;
    if (!targetProfileId) return;
    const analysis = analyses.find(a => a.id === id);
    if (!analysis) return;

    const updated = { ...analysis, ...updates };
    await saveAnalysis(updated);
    setAnalyses(prev => prev.map(a => a.id === id ? updated : a));
  }, [analyses, profileId]);

  // Get stats
  const getStats = useCallback(() => {
    const bySkinDepth: Record<SkinDepth, number> = {
      ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0,
    };

    let totalConfidence = 0;

    for (const analysis of analyses) {
      bySkinDepth[analysis.skinDepth]++;
      totalConfidence += analysis.confidence;
    }

    return {
      total: analyses.length,
      bySkinDepth,
      avgConfidence: analyses.length ? totalConfidence / analyses.length : 0,
    };
  }, [analyses]);

  return {
    analyses: sortedAnalyses,
    allAnalyses: analyses,
    loading,
    filters,
    setFilters,
    addAnalysis,
    removeAnalysis,
    clearHistory,
    updateAnalysis,
    getStats,
    refresh: loadAnalyses,
  };
}