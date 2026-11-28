import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { AnalysisResult, SkinDepth, Undertone, ContrastLevel } from '@/types';

interface StoredAnalysis extends AnalysisResult {
  favorite: boolean;
}

/**
 * Normalize legacy skinTone/skinDepth property from stored records
 * Legacy v1 records used 'skinTone', v2+ uses 'skinDepth'
 */
function normalizeSkinDepth(record: Record<string, unknown>): SkinDepth {
  const raw = record?.skinDepth ?? record?.skinTone ?? 'honey';
  const normalized = String(raw).toLowerCase();
  const validDepths: SkinDepth[] = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];
  return validDepths.includes(normalized as SkinDepth) ? normalized as SkinDepth : 'honey';
}

function normalizeAnalysis(record: Record<string, unknown>): AnalysisResult {
  const skinDepth = normalizeSkinDepth(record);
  return { ...record, skinDepth } as AnalysisResult;
}

// Use a minimal schema to satisfy idb's type requirements
type DeepColorDB = {
  analyses: {
    key: string;
    value: StoredAnalysis;
    indexes: { 'by-timestamp': number; 'by-skinDepth': SkinDepth; 'by-favorite': boolean };
  };
  preferences: {
    key: string;
    value: {
      id: string;
      theme: 'light' | 'dark' | 'system';
      autoSave: boolean;
      cameraEnabled: boolean;
      reduceMotion: boolean;
      language: string;
    };
    indexes: { 'by-id': string };
  };
  telemetry: {
    key: string;
    value: {
      modelLoadTime: number;
      inferenceTime: number;
      computeBackend: 'webgpu' | 'wasm' | 'demo';
      modelCached: boolean;
      timestamp: number;
      skinDepth: SkinDepth;
      undertone: Undertone;
      contrastLevel: ContrastLevel;
      confidence: number;
    };
    indexes: { 'by-timestamp': number };
  };
};

let dbPromise: Promise<IDBPDatabase<DeepColorDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<DeepColorDB>> {
  if (!dbPromise) {
    dbPromise = openDB<DeepColorDB>('DeepColor', 1, {
      upgrade(db) {
        const analysisStore = db.createObjectStore('analyses', { keyPath: 'id' });
        analysisStore.createIndex('by-timestamp', 'timestamp');
        analysisStore.createIndex('by-skinDepth', 'skinDepth');
        analysisStore.createIndex('by-favorite', 'favorite');

        const prefsStore = db.createObjectStore('preferences', { keyPath: 'id' });
        prefsStore.createIndex('by-id', 'id');

        const telemetryStore = db.createObjectStore('telemetry', { keyPath: 'id', autoIncrement: true });
        telemetryStore.createIndex('by-timestamp', 'timestamp');
      },
    });
  }
  return dbPromise;
}

export async function saveAnalysis(analysis: AnalysisResult): Promise<void> {
  const db = await getDB();
  await db.put('analyses', { ...analysis, favorite: false } as StoredAnalysis);
}

export async function getAnalysis(id: string): Promise<AnalysisResult | undefined> {
  const db = await getDB();
  const record = await db.get('analyses', id);
  return record ? normalizeAnalysis(record) : undefined;
}

export async function getAllAnalyses(): Promise<AnalysisResult[]> {
  const db = await getDB();
  const records = await db.getAllFromIndex('analyses', 'by-timestamp');
  return records.map(normalizeAnalysis);
}

export async function getAnalysesBySkinDepth(skinDepth: SkinDepth): Promise<AnalysisResult[]> {
  const db = await getDB();
  const records = await db.getAllFromIndex('analyses', 'by-skinDepth', skinDepth);
  return records.map(normalizeAnalysis);
}

export async function getRecentAnalyses(limit = 20): Promise<AnalysisResult[]> {
  const db = await getDB();
  const all = await db.getAllFromIndex('analyses', 'by-timestamp');
  return all.map(normalizeAnalysis).sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);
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
  id: string;
  theme: 'light' | 'dark' | 'system';
  autoSave: boolean;
  cameraEnabled: boolean;
  reduceMotion: boolean;
  language: string;
}> {
  const db = await getDB();
  const prefs = await db.get('preferences', 'user-prefs');
  return prefs || {
    id: 'user-prefs',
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
  await db.put('preferences', { ...current, ...prefs });
}

export async function saveTelemetry(data: {
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  modelCached: boolean;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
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
  bySkinDepth: Record<SkinDepth, number>;
  byBackend: Record<'webgpu' | 'wasm' | 'demo', number>;
}> {
  const db = await getDB();
  const all = await db.getAll('telemetry');

  const bySkinDepth: Record<SkinDepth, number> = {
    ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0,
  };
  const byBackend: Record<'webgpu' | 'wasm' | 'demo', number> = { webgpu: 0, wasm: 0, demo: 0 };

  let totalInferenceTime = 0;
  let totalConfidence = 0;

  for (const entry of all) {
    const skinDepth = entry.skinDepth as SkinDepth;
    const backend = entry.computeBackend as 'webgpu' | 'wasm' | 'demo';
    bySkinDepth[skinDepth]++;
    byBackend[backend]++;
    totalInferenceTime += entry.inferenceTime;
    totalConfidence += entry.confidence;
  }

  return {
    totalAnalyses: all.length,
    avgInferenceTime: all.length ? totalInferenceTime / all.length : 0,
    avgConfidence: all.length ? totalConfidence / all.length : 0,
    bySkinDepth,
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