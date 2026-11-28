import { useState, useCallback, useEffect, useRef } from 'react';
import type { TelemetryData } from '@/types';
import { saveTelemetry, getTelemetryStats } from '@/lib/db';

export function useTelemetry() {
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
    setLoading(true);
    try {
      const data = await getTelemetryStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load telemetry:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false;
      loadStats();
    }
  }, [loadStats]);

  const record = useCallback(async (data: Omit<TelemetryData, 'timestamp'>) => {
    await saveTelemetry(data);
    loadStats();
  }, [loadStats]);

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
