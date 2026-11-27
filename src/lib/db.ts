import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AnalysisResult, SkinTone } from '@/types';

interface DeepColorDB extends DBSchema {
  analyses: {
    key: string;
    value: AnalysisResult;
    indexes: { 'by-timestamp': number; 'by-skinTone': SkinTone; 'by-favorite': boolean };
  };
  preferences: {
    key: string;
    value: {
      theme: 'light' | 'dark' | 'system';
      autoSave: boolean;
      cameraEnabled: boolean;
      reduceMotion: boolean;
      language: string;
    };
  };
  telemetry: {
    key: string;
    value: {
      modelLoadTime: number;
      inferenceTime: number;
      computeBackend: 'webgpu' | 'wasm';
      modelCached: boolean;
      timestamp: number;
      skinTone: SkinTone;
      confidence: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<DeepColorDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<DeepColorDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DeepColorDB>('DeepColor', 1, {
      upgrade(db) {
        const analysisStore = db.createObjectStore('analyses', { keyPath: 'id' });
        analysisStore.createIndex('by-timestamp', 'timestamp');
        analysisStore.createIndex('by-skinTone', 'skinTone');
        analysisStore.createIndex('by-favorite', 'favorite');

        db.createObjectStore('preferences', { keyPath: 'id' });

        const telemetryStore = db.createObjectStore('telemetry', { keyPath: 'id', autoIncrement: true });
        telemetryStore.createIndex('by-timestamp', 'timestamp');
      },
    });
  }
  return dbPromise;
}

export async function saveAnalysis(analysis: AnalysisResult): Promise<void> {
  const db = await getDB();
  await db.put('analyses', analysis);
}

export async function getAnalysis(id: string): Promise<AnalysisResult | undefined> {
  const db = await getDB();
  return db.get('analyses', id);
}

export async function getAllAnalyses(): Promise<AnalysisResult[]> {
  const db = await getDB();
  return db.getAllFromIndex('analyses', 'by-timestamp');
}

export async function getAnalysesBySkinTone(skinTone: SkinTone): Promise<AnalysisResult[]> {
  const db = await getDB();
  return db.getAllFromIndex('analyses', 'by-skinTone', skinTone);
}

export async function getRecentAnalyses(limit = 20): Promise<AnalysisResult[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('analyses', 'by-timestamp');
  return all.sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
}

export async function deleteAnalysis(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('analyses', id);
}

export async function clearAllAnalyses(): Promise<void> {
  const db = await getDB();
  await db.clear('analyses');
}

export async function getPreferences(): Promise<{
  theme: 'light' | 'dark' | 'system';
  autoSave: boolean;
  cameraEnabled: boolean;
  reduceMotion: boolean;
  language: string;
}> {
  const db = await getDB();
  const prefs = await db.get('preferences', 'user-prefs');
  return prefs || {
    theme: 'system',
    autoSave: true,
    cameraEnabled: true,
    reduceMotion: false,
    language: 'en',
  };
}

export async function savePreferences(prefs: Partial<{
  theme: 'light' | 'dark' | 'system';
  autoSave: boolean;
  cameraEnabled: boolean;
  reduceMotion: boolean;
  language: string;
}>): Promise<void> {
  const db = await getDB();
  const current = await getPreferences();
  await db.put('preferences', { id: 'user-prefs', ...current, ...prefs });
}

export async function saveTelemetry(data: {
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm';
  modelCached: boolean;
  skinTone: SkinTone;
  confidence: number;
}): Promise<void> {
  const db = await getDB();
  await db.add('telemetry', {
    ...data,
    timestamp: Date.now(),
  });
}

export async function getTelemetryStats(): Promise<{
  totalAnalyses: number;
  avgInferenceTime: number;
  avgConfidence: number;
  bySkinTone: Record<SkinTone, number>;
  byBackend: Record<'webgpu' | 'wasm', number>;
}> {
  const db = await getDB();
  const all = await db.getAll('telemetry');

  const bySkinTone: Record<SkinTone, number> = {
    ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0,
  };
  const byBackend: Record<'webgpu' | 'wasm', number> = { webgpu: 0, wasm: 0 };

  let totalInferenceTime = 0;
  let totalConfidence = 0;

  for (const entry of all) {
    bySkinTone[entry.skinTone]++;
    byBackend[entry.computeBackend]++;
    totalInferenceTime += entry.inferenceTime;
    totalConfidence += entry.confidence;
  }

  return {
    totalAnalyses: all.length,
    avgInferenceTime: all.length ? totalInferenceTime / all.length : 0,
    avgConfidence: all.length ? totalConfidence / all.length : 0,
    bySkinTone,
    byBackend,
  };
}

export async function exportAllData(): Promise<{
  analyses: AnalysisResult[];
  preferences: Awaited<ReturnType<typeof getPreferences>>;
  telemetry: Awaited<ReturnType<typeof getTelemetryStats>>;
}> {
  const [analyses, preferences, telemetry] = await Promise.all([
    getAllAnalyses(),
    getPreferences(),
    getTelemetryStats(),
  ]);

  return { analyses, preferences, telemetry };
}