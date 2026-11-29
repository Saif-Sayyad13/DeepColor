// Admin Analytics Storage - Client-side analytics aggregation
import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface DeepColorDB extends DBSchema {
  profiles: {
    key: string;
    value: {
      id: string;
      name: string;
      email: string;
      phone?: string;
      phoneVerified?: boolean;
      gender: 'male' | 'female' | 'unisex';
      isDemo: boolean;
      imageDataUrl?: string;
      createdAt: number;
      lastActiveAt: number;
      preferences: {
        theme: 'light' | 'dark' | 'system';
        language: 'en' | 'hi' | 'hinglish';
        reduceMotion: boolean;
        autoSave: boolean;
        cameraEnabled: boolean;
      };
    };
    indexes: { 'by-email': string };
  };
  analyses: {
    key: string;
    value: {
      id: string;
      timestamp: number;
      profileId: string;
      skinDepth: string;
      undertone: string;
      contrastLevel: string;
      confidence: number;
      metadata: {
        processingTime: number;
        modelVersion: string;
        faceDetected: boolean;
        computeBackend: 'webgpu' | 'wasm' | 'demo';
        wbGains?: { r: number; g: number; b: number };
        skinPixelCount?: number;
        ita?: number;
        hueAngle?: number;
        featureL?: number;
        medianSkinL?: number;
      };
      tags?: string[];
      notes?: string;
    };
    indexes: { 'by-profile': string; 'by-timestamp': number };
  };
  wardrobe: {
    key: string;
    value: {
      id: string;
      profileId: string;
      name: string;
      category: 'top' | 'bottom' | 'layer' | 'footwear';
      dominantColor: string;
      colorName: string;
      imageDataUrl: string;
      thumbnailDataUrl: string;
      tags: string[];
      favorite: boolean;
      uploadedAt: number;
      lab?: { L: number; a: number; b: number };
      secondaryColor?: string;
      secondaryColorName?: string;
      metadata: {
        width: number;
        height: number;
        fileSize: number;
        extractedColors: string[];
      };
    };
    indexes: { 'by-profile': string; 'by-category': string };
  };
  outfits: {
    key: string;
    value: {
      id: string;
      profileId: string;
      timestamp: number;
      occasion: string;
      topId?: string;
      bottomId?: string;
      layerId?: string;
      footwearId?: string;
      overallScore: number;
      skinHarmonyScore: number;
      colorTheoryScore: number;
      occasionFitScore: number;
      explanation: string;
      isStoreSuggestion: boolean;
    };
    indexes: { 'by-profile': string; 'by-timestamp': number };
  };
  telemetry: {
    key: string;
    value: {
      id: string;
      timestamp: number;
      profileId: string;
      modelLoadTime: number;
      inferenceTime: number;
      computeBackend: 'webgpu' | 'wasm' | 'demo';
      modelCached: boolean;
      skinDepth: string;
      undertone: string;
      contrastLevel: string;
      confidence: number;
    };
    indexes: { 'by-profile': string; 'by-timestamp': number };
  };
}

let dbPromise: Promise<IDBPDatabase<DeepColorDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<DeepColorDB>('deepcolor', 3, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('profiles', { keyPath: 'id' });
          db.createObjectStore('analyses', { keyPath: 'id' });
          db.createObjectStore('wardrobe', { keyPath: 'id' });
          db.createObjectStore('outfits', { keyPath: 'id' });
        }
        if (oldVersion < 2) {
          db.createObjectStore('telemetry', { keyPath: 'id' });
        }
        // Indexes are defined in the DBSchema interface, no need to create them here
      },
    });
  }
  return dbPromise;
}

async function getAllProfiles() {
  const db = await getDB();
  return db.getAll('profiles');
}

async function getAllAnalyses() {
  const db = await getDB();
  return db.getAll('analyses');
}

async function getAllWardrobeItems() {
  const db = await getDB();
  return db.getAll('wardrobe');
}

async function getAllOutfits() {
  const db = await getDB();
  return db.getAll('outfits');
}

async function getAllTelemetry() {
  const db = await getDB();
  return db.getAll('telemetry');
}

async function getStorageEstimate() {
  if ('storage' in navigator && 'estimate' in navigator.storage) {
    try {
      const estimate = await navigator.storage.estimate();
      return {
        usage: estimate.usage || 0,
        quota: estimate.quota || 0,
      };
    } catch {
      return { usage: 0, quota: 0 };
    }
  }
  return { usage: 0, quota: 0 };
}

function calculateLocalStorageSize() {
  let size = 0;
  let keys = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const value = localStorage.getItem(key) || '';
      size += key.length + value.length;
      keys++;
    }
  }
  return { size, keys };
}

// Telemetry record type for type safety
interface TelemetryRecord {
  id: string;
  timestamp: number;
  profileId: string;
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  modelCached: boolean;
  skinDepth: string;
  undertone: string;
  contrastLevel: string;
  confidence: number;
}

// Model stats type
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

// Main analytics aggregation function
export async function getAllAnalytics() {
  try {
    const [profiles, analyses, wardrobe, outfits, telemetry] = await Promise.all([
      getAllProfiles(),
      getAllAnalyses(),
      getAllWardrobeItems(),
      getAllOutfits(),
      getAllTelemetry(),
    ]);

    const now = Date.now();
    const dayStart = new Date(now).setHours(0, 0, 0, 0);

    // Profile stats
    const totalProfiles = profiles.length;
    const activeProfiles = profiles.filter(p => now - p.lastActiveAt < 30 * 24 * 60 * 60 * 1000).length; // Active in last 30 days

    // Analyses stats
    const totalAnalyses = analyses.length;
    const analysesToday = analyses.filter(a => a.timestamp >= dayStart).length;

    // Wardrobe stats
    const totalWardrobeItems = wardrobe.length;
    const avgItemsPerProfile = totalProfiles > 0 ? Math.round(totalWardrobeItems / totalProfiles) : 0;

    // Outfit stats
    const totalOutfitsGenerated = outfits.length;
    const avgOutfitsPerSession = totalAnalyses > 0 ? (totalOutfitsGenerated / totalAnalyses).toFixed(1) : '0';

    // Skin tone distribution
    const skinToneDistribution: Record<string, number> = {};
    for (const a of analyses) {
      skinToneDistribution[a.skinDepth] = (skinToneDistribution[a.skinDepth] || 0) + 1;
    }

    // Undertone distribution
    const undertoneDistribution: Record<string, number> = {};
    for (const a of analyses) {
      undertoneDistribution[a.undertone] = (undertoneDistribution[a.undertone] || 0) + 1;
    }

    // Occasion usage
    const occasionUsage: Record<string, number> = {};
    for (const o of outfits) {
      occasionUsage[o.occasion] = (occasionUsage[o.occasion] || 0) + 1;
    }

    // Language usage
    const languageUsage: Record<string, number> = {};
    for (const p of profiles) {
      languageUsage[p.preferences.language] = (languageUsage[p.preferences.language] || 0) + 1;
    }

    // Gender distribution
    const genderDistribution: Record<string, number> = {};
    for (const p of profiles) {
      genderDistribution[p.gender] = (genderDistribution[p.gender] || 0) + 1;
    }

    // Profile details
    const profileDetails = profiles.map(p => {
      const profileAnalyses = analyses.filter(a => a.profileId === p.id);
      const profileWardrobe = wardrobe.filter(w => w.profileId === p.id);
      const profileOutfits = outfits.filter(o => o.profileId === p.id);
      const latestAnalysis = profileAnalyses.sort((a, b) => b.timestamp - a.timestamp)[0];

      return {
        id: p.id,
        name: p.name,
        email: p.email,
        isDemo: p.isDemo,
        gender: p.gender,
        analysisCount: profileAnalyses.length,
        wardrobeCount: profileWardrobe.length,
        outfitCount: profileOutfits.length,
        lastActiveAt: p.lastActiveAt,
        createdAt: p.createdAt,
        skinDepth: latestAnalysis?.skinDepth || 'unknown',
        undertone: latestAnalysis?.undertone || 'unknown',
        contrastLevel: latestAnalysis?.contrastLevel || 'unknown',
        language: p.preferences.language,
        theme: p.preferences.theme,
      };
    });

    // Model stats from telemetry
    const modelStats = calculateModelStats(telemetry as unknown as TelemetryRecord[]);

    // Storage stats
    const { usage: indexedDBSize } = await getStorageEstimate();
    const { size: localStorageSize, keys: localStorageKeys } = calculateLocalStorageSize();

    // Estimate individual store sizes (rough approximation)
    const analysesSize = Math.round(indexedDBSize * (analyses.length / Math.max(1, analyses.length + wardrobe.length + outfits.length + profiles.length)));
    const wardrobeSize = Math.round(indexedDBSize * (wardrobe.length / Math.max(1, analyses.length + wardrobe.length + outfits.length + profiles.length)));
    const outfitsSize = Math.round(indexedDBSize * (outfits.length / Math.max(1, analyses.length + wardrobe.length + outfits.length + profiles.length)));
    const preferencesSize = Math.round(indexedDBSize * (profiles.length / Math.max(1, analyses.length + wardrobe.length + outfits.length + profiles.length)));

    // Model cache check
    let modelCacheSize = 0;
    let modelCached = false;
    try {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        const modelCache = cacheNames.find(name => name.includes('model'));
        if (modelCache) {
          const cache = await caches.open(modelCache);
          const keys = await cache.keys();
          for (const request of keys) {
            const response = await cache.match(request);
            if (response) {
              const blob = await response.blob();
              modelCacheSize += blob.size;
            }
          }
          modelCached = modelCacheSize > 0;
        }
      }
    } catch {
      // Ignore cache errors
    }

    // Export count from localStorage
    const exportCount = parseInt(localStorage.getItem('deepcolor_export_count') || '0', 10);
    const lastExport = localStorage.getItem('deepcolor_last_export') ? parseInt(localStorage.getItem('deepcolor_last_export')!, 10) : null;

    return {
      stats: {
        totalProfiles,
        activeProfiles,
        totalAnalyses,
        analysesToday,
        totalWardrobeItems,
        avgItemsPerProfile,
        totalOutfitsGenerated,
        avgOutfitsPerSession: parseFloat(avgOutfitsPerSession),
        skinToneDistribution,
        undertoneDistribution,
        occasionUsage,
        languageUsage,
        genderDistribution,
        profileDetails,
        storage: {
          indexedDBSize,
          indexedDBEntries: analyses.length + wardrobe.length + outfits.length + profiles.length + telemetry.length,
          localStorageSize,
          localStorageKeys,
          modelCacheSize,
          modelCached,
          analysesSize,
          wardrobeSize,
          outfitsSize,
          preferencesSize,
          exportCount,
          lastExport,
        },
      },
      modelStats,
    };
  } catch (error) {
    console.error('Failed to get analytics:', error);
    return {
      stats: {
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
      },
      modelStats: {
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
      },
    };
  }
}

function calculateModelStats(telemetry: TelemetryRecord[]): ModelStats {
  if (telemetry.length === 0) {
    return {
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
  }

  const inferenceTimes = telemetry.map(t => t.inferenceTime).sort((a, b) => a - b);
  const confidences = telemetry.map(t => t.confidence).sort((a, b) => a - b);
  const backends = telemetry.map(t => t.computeBackend);
  const webgpuCount = backends.filter(b => b === 'webgpu').length;
  const wasmCount = backends.filter(b => b === 'wasm').length;

  const p50Idx = Math.floor(inferenceTimes.length * 0.5);
  const p95Idx = Math.floor(inferenceTimes.length * 0.95);

  const confidenceBuckets: Record<string, number> = {
    '90-100%': 0,
    '70-89%': 0,
    '50-69%': 0,
    '0-49%': 0,
  };

  for (const c of confidences) {
    if (c >= 0.9) confidenceBuckets['90-100%']++;
    else if (c >= 0.7) confidenceBuckets['70-89%']++;
    else if (c >= 0.5) confidenceBuckets['50-69%']++;
    else confidenceBuckets['0-49%']++;
  }

  const backendDist: Record<string, number> = {};
  for (const b of backends) {
    backendDist[b] = (backendDist[b] || 0) + 1;
  }

  return {
    totalInferences: telemetry.length,
    avgInferenceTime: Math.round(inferenceTimes.reduce((a, b) => a + b, 0) / inferenceTimes.length),
    p50InferenceTime: inferenceTimes[p50Idx] || 0,
    p95InferenceTime: inferenceTimes[p95Idx] || 0,
    maxInferenceTime: Math.max(...inferenceTimes),
    avgConfidence: confidences.reduce((a, b) => a + b, 0) / confidences.length,
    minConfidence: Math.min(...confidences),
    webgpuPercentage: telemetry.length > 0 ? Math.round((webgpuCount / telemetry.length) * 100) : 0,
    wasmPercentage: telemetry.length > 0 ? Math.round((wasmCount / telemetry.length) * 100) : 0,
    backendDistribution: backendDist,
    confidenceBuckets,
    recentInferences: telemetry
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 50)
      .map(t => ({
        timestamp: t.timestamp,
        backend: t.computeBackend,
        inferenceTime: t.inferenceTime,
        confidence: t.confidence,
        skinDepth: t.skinDepth,
        undertone: t.undertone,
      })),
  };
}

export async function clearAllAnalytics() {
  try {
    const db = await getDB();
    const tx = db.transaction(['analyses', 'wardrobe', 'outfits', 'telemetry'], 'readwrite');
    await Promise.all([
      tx.objectStore('analyses').clear(),
      tx.objectStore('wardrobe').clear(),
      tx.objectStore('outfits').clear(),
      tx.objectStore('telemetry').clear(),
    ]);
    await tx.done;

    // Clear localStorage analytics keys
    localStorage.removeItem('deepcolor_export_count');
    localStorage.removeItem('deepcolor_last_export');
  } catch (error) {
    console.error('Failed to clear analytics:', error);
    throw error;
  }
}

export async function exportAnalytics(): Promise<string> {
  const { stats, modelStats } = await getAllAnalytics();

  const rows: string[][] = [
    // Profile stats
    ['Metric', 'Value'],
    ['Total Profiles', String(stats.totalProfiles)],
    ['Active Profiles (30d)', String(stats.activeProfiles)],
    ['Total Analyses', String(stats.totalAnalyses)],
    ['Analyses Today', String(stats.analysesToday)],
    ['Total Wardrobe Items', String(stats.totalWardrobeItems)],
    ['Avg Items/Profile', String(stats.avgItemsPerProfile)],
    ['Total Outfits Generated', String(stats.totalOutfitsGenerated)],
    ['Avg Outfits/Session', String(stats.avgOutfitsPerSession)],
    ['', ''],
    // Skin tone distribution
    ['Skin Tone Distribution', 'Count'],
    ...Object.entries(stats.skinToneDistribution).map(([k, v]) => [k, String(v)]),
    ['', ''],
    // Undertone distribution
    ['Undertone Distribution', 'Count'],
    ...Object.entries(stats.undertoneDistribution).map(([k, v]) => [k, String(v)]),
    ['', ''],
    // Occasion usage
    ['Occasion Usage', 'Count'],
    ...Object.entries(stats.occasionUsage).map(([k, v]) => [k, String(v)]),
    ['', ''],
    // Language usage
    ['Language Usage', 'Count'],
    ...Object.entries(stats.languageUsage).map(([k, v]) => [k === 'hinglish' ? 'Hinglish' : k, String(v)]),
    ['', ''],
    // Gender distribution
    ['Gender Distribution', 'Count'],
    ...Object.entries(stats.genderDistribution).map(([k, v]) => [k, String(v)]),
    ['', ''],
    // Model stats
    ['Model Performance', 'Value'],
    ['Total Inferences', String(modelStats.totalInferences)],
    ['Avg Inference Time (ms)', String(modelStats.avgInferenceTime)],
    ['P50 Inference Time (ms)', String(modelStats.p50InferenceTime)],
    ['P95 Inference Time (ms)', String(modelStats.p95InferenceTime)],
    ['Max Inference Time (ms)', String(modelStats.maxInferenceTime)],
    ['Avg Confidence', (modelStats.avgConfidence * 100).toFixed(2) + '%'],
    ['Min Confidence', (modelStats.minConfidence * 100).toFixed(2) + '%'],
    ['WebGPU Usage %', String(modelStats.webgpuPercentage)],
    ['WASM Usage %', String(modelStats.wasmPercentage)],
    ['', ''],
    // Backend distribution
    ['Backend Distribution', 'Count'],
    ...Object.entries(modelStats.backendDistribution).map(([k, v]) => [k.toUpperCase(), String(v)]),
    ['', ''],
    // Confidence buckets
    ['Confidence Buckets', 'Count'],
    ...Object.entries(modelStats.confidenceBuckets).map(([k, v]) => [k, String(v)]),
    ['', ''],
    // Storage stats
    ['Storage', 'Value'],
    ['IndexedDB Size (bytes)', String(stats.storage.indexedDBSize)],
    ['IndexedDB Entries', String(stats.storage.indexedDBEntries)],
    ['LocalStorage Size (bytes)', String(stats.storage.localStorageSize)],
    ['LocalStorage Keys', String(stats.storage.localStorageKeys)],
    ['Model Cache Size (bytes)', String(stats.storage.modelCacheSize)],
    ['Model Cached', String(stats.storage.modelCached)],
    ['Analyses Size (bytes)', String(stats.storage.analysesSize)],
    ['Wardrobe Size (bytes)', String(stats.storage.wardrobeSize)],
    ['Outfits Size (bytes)', String(stats.storage.outfitsSize)],
    ['Preferences Size (bytes)', String(stats.storage.preferencesSize)],
    ['Export Count', String(stats.storage.exportCount)],
    ['Last Export', stats.storage.lastExport ? new Date(stats.storage.lastExport).toISOString() : 'Never'],
    ['', ''],
    // Profile details
    ['Profile Details', '', '', '', '', '', '', '', ''],
    ['ID', 'Name', 'Email', 'Demo', 'Gender', 'Analyses', 'Wardrobe', 'Outfits', 'Last Active', 'Skin Tone', 'Language', 'Theme'],
    ...stats.profileDetails.map(p => [
      p.id,
      p.name,
      p.email,
      p.isDemo ? 'Yes' : 'No',
      p.gender,
      String(p.analysisCount),
      String(p.wardrobeCount),
      String(p.outfitCount),
      new Date(p.lastActiveAt).toISOString(),
      `${p.skinDepth}/${p.undertone}/${p.contrastLevel}`,
      p.language === 'hinglish' ? 'Hinglish' : p.language,
      p.theme,
    ]),
  ];

  return rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
}

// Increment export counter
export function incrementExportCount() {
  const count = parseInt(localStorage.getItem('deepcolor_export_count') || '0', 10) + 1;
  localStorage.setItem('deepcolor_export_count', String(count));
  localStorage.setItem('deepcolor_last_export', String(Date.now()));
}