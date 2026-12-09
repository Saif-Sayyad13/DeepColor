import { useState, useCallback, useEffect, useRef } from 'react';
import type { TelemetryData } from '@/types';
import { saveTelemetry, getTelemetryStats } from '@/lib/storage';

export function useTelemetry(profileId?: string) {
  const [stats, setStats] = useState<{
    totalAnalyses: number;
    avgInferenceTime: number;
    avgConfidence: number;
    bySkinDepth: Record<string, number>;
    byBackend: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const isInitialLoadRef = useRef(true);

  const loadStats = useCallback(async () => {
    if (!profileId) {
      setStats(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await getTelemetryStats(profileId);
      setStats(data);
    } catch (error) {
      console.error('Failed to load telemetry:', error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      loadStats();
    }
  }, [loadStats]);

  const record = useCallback(async (data: Omit<TelemetryData, 'timestamp'>) => {
    if (!profileId) return;
    await saveTelemetry({ ...data, profileId, timestamp: Date.now() });
    loadStats();
  }, [profileId, loadStats]);

  const formatInferenceTime = useCallback((ms: number): string => {
    if (ms < 1000) return `${ms.toFixed(0)}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  }, []);

  const formatConfidence = useCallback((confidence: number): string => {
    return `${(confidence * 100).toFixed(1)}%`;
  }, []);

  return {
    stats,
    loading,
    record,
    loadStats,
    formatInferenceTime,
    formatConfidence,
  };
}
