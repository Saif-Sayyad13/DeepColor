import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  AnalysisResult,
  SkinDepth,
  Undertone,
  ContrastLevel,
  UserProfile,
  ProfileStorage,
  GarmentItem,
  GarmentCategory,
  TelemetryData,
  Gender,
} from '@/types';

const DB_NAME = 'DeepColor';
const DB_VERSION = 2;
export const STORAGE_KEY = 'deepcolor_profile_storage';
export const SCHEMA_VERSION = 2;

/**
 * Normalize legacy skinTone/skinDepth property from stored records
 * Legacy v1 records used 'skinTone', v2+ uses 'skinDepth'
 */
export function normalizeSkinDepth(record: Record<string, unknown>): SkinDepth {
  const raw = record?.skinDepth ?? record?.skinTone ?? 'honey';
  const normalized = String(raw).toLowerCase();
  const validDepths: SkinDepth[] = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];
  return validDepths.includes(normalized as SkinDepth) ? normalized as SkinDepth : 'honey';
}

export function normalizeAnalysis(record: Record<string, unknown> | StoredAnalysis): AnalysisResult {
  const r = record as Record<string, unknown>;
  const skinDepth = normalizeSkinDepth(r);
  // Omit stored-only fields (favorite, source) and ensure all required AnalysisResult fields exist
  const { favorite, source, ...rest } = r as Record<string, unknown> & { favorite?: boolean; source?: string };
  return {
    ...rest,
    skinDepth,
    profileId: (r.profileId as string) || 'legacy',
    metadata: r.metadata || {
      processingTime: 0,
      modelVersion: 'unknown',
      faceDetected: false,
      boundingBox: null,
      imageWidth: 0,
      imageHeight: 0,
      computeBackend: 'demo' as const,
    },
    palette: r.palette || { primary: [], secondary: [], neutrals: [], glow: [], avoid: [], all: [] },
    allScores: r.allScores || {
      depth: {} as Record<SkinDepth, number>,
      undertone: {} as Record<Undertone, number>,
      contrast: {} as Record<ContrastLevel, number>,
    },
    confidence: Number(r.confidence) || 0,
    undertone: (r.undertone as Undertone) || 'neutral',
    contrastLevel: (r.contrastLevel as ContrastLevel) || 'medium',
    id: String(r.id || generateId()),
    timestamp: Number(r.timestamp) || Date.now(),
  } as AnalysisResult;
}

export function normalizeProfile(record: Record<string, unknown> | StoredProfile): UserProfile {
  const prefs = (record as Record<string, unknown>).preferences as Record<string, unknown> | undefined;
  return {
    id: String((record as Record<string, unknown>).id || generateId()),
    name: String((record as Record<string, unknown>).name || 'User'),
    email: String((record as Record<string, unknown>).email || ''),
    phone: (record as Record<string, unknown>).phone ? String((record as Record<string, unknown>).phone) : undefined,
    phoneVerified: Boolean((record as Record<string, unknown>).phoneVerified),
    gender: ((record as Record<string, unknown>).gender as Gender) || 'unisex',
    isDemo: Boolean((record as Record<string, unknown>).isDemo),
    createdAt: Number((record as Record<string, unknown>).createdAt) || Date.now(),
    lastActiveAt: Number((record as Record<string, unknown>).lastActiveAt) || Date.now(),
    preferences: {
      theme: (prefs?.theme as 'light' | 'dark' | 'system') || 'system',
      language: (prefs?.language as 'en' | 'hi' | 'hinglish') || 'en',
      reduceMotion: Boolean(prefs?.reduceMotion),
      autoSave: prefs?.autoSave !== false,
      cameraEnabled: prefs?.cameraEnabled !== false,
    },
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// --- IndexedDB Schema ---
// Define minimal shapes for IndexedDB that avoid complex nested types
interface StoredAnalysisResult {
  id: string;
  timestamp: number;
  profileId: string;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  allScores: {
    depth: Record<SkinDepth, number>;
    undertone: Record<Undertone, number>;
    contrast: Record<ContrastLevel, number>;
  };
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    glow: string[];
    avoid: string[];
    all: string[];
  };
  metadata: {
    processingTime: number;
    modelVersion: string;
    faceDetected: boolean;
    boundingBox: { x: number; y: number; width: number; height: number } | null;
    imageWidth: number;
    imageHeight: number;
    computeBackend: 'webgpu' | 'wasm' | 'demo';
    wbGains?: { r: number; g: number; b: number };
    skinPixelCount?: number;
    ita?: number;
    hueAngle?: number;
    featureL?: number;
    medianSkinL?: number;
    override?: { skinDepth?: SkinDepth; undertone?: Undertone; contrastLevel?: ContrastLevel };
  };
  imageDataUrl?: string;
  tags?: string[];
  notes?: string;
}

interface StoredGarmentItem {
  id: string;
  name: string;
  category: GarmentCategory;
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
  secondaryLab?: { L: number; a: number; b: number };
  metadata: {
    width: number;
    height: number;
    fileSize: number;
    extractedColors: string[];
  };
  profileId: string;
}

interface StoredTelemetryData {
  id: number;
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  modelCached: boolean;
  timestamp: number;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  profileId: string;
}

interface StoredPreferences {
  id: string;
  activeProfileId: string | null;
  schemaVersion: number;
}

// Use a type that satisfies DBSchema without strict value checking
// We use proper types for DB values
interface StoredProfile {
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
    theme: 'system' | 'light' | 'dark';
    language: 'en' | 'hi' | 'hinglish';
    reduceMotion: boolean;
    autoSave: boolean;
    cameraEnabled: boolean;
  };
}

interface StoredAnalysis {
  id: string;
  timestamp: number;
  profileId: string;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  allScores: {
    depth: Record<SkinDepth, number>;
    undertone: Record<Undertone, number>;
    contrast: Record<ContrastLevel, number>;
  };
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    glow: string[];
    avoid: string[];
    all: string[];
  };
  favorite: boolean;
  source: 'pixel' | 'onnx';
  imageData?: string;
  metadata?: {
    processingTime: number;
    modelVersion: string;
    faceDetected: boolean;
    boundingBox: { x: number; y: number; width: number; height: number } | null;
    imageWidth: number;
    imageHeight: number;
    computeBackend: 'webgpu' | 'wasm' | 'demo';
    wbGains?: { r: number; g: number; b: number };
    skinPixelCount?: number;
    ita?: number;
    hueAngle?: number;
    featureL?: number;
    medianSkinL?: number;
    override?: { skinDepth?: SkinDepth; undertone?: Undertone; contrastLevel?: ContrastLevel };
  };
}

interface StoredWardrobeItem {
  id: string;
  profileId: string;
  name: string;
  category: GarmentCategory;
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
  secondaryLab?: { L: number; a: number; b: number };
  metadata?: {
    width: number;
    height: number;
    fileSize: number;
    extractedColors: string[];
  };
  isSample?: boolean;
}

interface StoredTelemetry {
  id: number;
  timestamp: number;
  profileId: string;
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  modelCached: boolean;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
}

interface StoredPreferences {
  id: string;
  activeProfileId: string | null;
  schemaVersion: number;
}

type DeepColorDB = DBSchema & {
  profiles: { key: string; value: StoredProfile; indexes: { 'by-email': string; 'by-active': number } };
  analyses: { key: string; value: StoredAnalysis; indexes: { 'by-timestamp': number; 'by-skinDepth': string; 'by-profile': string; 'by-favorite': boolean } };
  wardrobe: { key: string; value: StoredWardrobeItem; indexes: { 'by-category': string; 'by-uploadedAt': number; 'by-profile': string } };
  telemetry: { key: number; value: StoredTelemetry; indexes: { 'by-timestamp': number; 'by-profile': string } };
  preferences: { key: string; value: StoredPreferences; indexes: { 'by-id': string } };
};

let dbPromise: Promise<IDBPDatabase<DeepColorDB> | null> | null = null;
let indexedDBAvailable: boolean | null = null;
let indexedDBBlocked = false;

async function checkIndexedDBAvailable(): Promise<boolean> {
  if (indexedDBAvailable !== null) return indexedDBAvailable;
  try {
    const testDb = await openDB<DeepColorDB>('__deepcolor_test__', 1, {
      upgrade(db) { db.createObjectStore('preferences', { keyPath: 'id' }); },
    });
    await testDb.close();
    await indexedDB.deleteDatabase('__deepcolor_test__');
    indexedDBAvailable = true;
  } catch {
    indexedDBAvailable = false;
  }
  return indexedDBAvailable;
}

// Timeout wrapper for IndexedDB operations
async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

export async function getDB(): Promise<IDBPDatabase<DeepColorDB> | null> {
  const available = await checkIndexedDBAvailable();
  if (!available || indexedDBBlocked) return null;

  if (!dbPromise) {
    dbPromise = (async (): Promise<IDBPDatabase<DeepColorDB> | null> => {
      try {
        // Use a short timeout for the initial connection to detect blocking
        const db = await withTimeout(
          openDB<DeepColorDB>(DB_NAME, DB_VERSION, {
            upgrade(db, oldVersion) {
              // v1 -> v2: add profileId indexes and profiles store
              if (oldVersion < 1) {
                const analysisStore = db.createObjectStore('analyses', { keyPath: 'id' });
                analysisStore.createIndex('by-timestamp', 'timestamp');
                analysisStore.createIndex('by-skinDepth', 'skinDepth');
                analysisStore.createIndex('by-favorite', 'favorite');
                analysisStore.createIndex('by-profile', 'profileId');

                const wardrobeStore = db.createObjectStore('wardrobe', { keyPath: 'id' });
                wardrobeStore.createIndex('by-category', 'category');
                wardrobeStore.createIndex('by-uploadedAt', 'uploadedAt');
                wardrobeStore.createIndex('by-profile', 'profileId');

                const telemetryStore = db.createObjectStore('telemetry', { keyPath: 'id', autoIncrement: true });
                telemetryStore.createIndex('by-timestamp', 'timestamp');
                telemetryStore.createIndex('by-profile', 'profileId');

                const prefsStore = db.createObjectStore('preferences', { keyPath: 'id' });
                prefsStore.createIndex('by-id', 'id');
              }
              if (oldVersion < 2) {
                // Add profiles store
                if (!db.objectStoreNames.contains('profiles')) {
                  const profileStore = db.createObjectStore('profiles', { keyPath: 'id' });
                  profileStore.createIndex('by-email', 'email');
                  profileStore.createIndex('by-active', 'lastActiveAt');
                }
              }
            },
            blocked() {
              console.warn('IndexedDB upgrade blocked');
              indexedDBBlocked = true;
            },
            blocking() {
              console.warn('IndexedDB blocking other connections');
            },
          }),
          2000, // 2 second timeout
          null as IDBPDatabase<DeepColorDB> | null
        );

        if (!db) {
          indexedDBBlocked = true;
          return null;
        }

        return db;
      } catch (error) {
        console.warn('IndexedDB connection failed, falling back to localStorage:', error);
        indexedDBBlocked = true;
        return null;
      }
    })();
  }

  // Also add timeout to the promise itself
  if (!dbPromise) return null;
  return withTimeout(dbPromise, 2000, null);
}

// --- localStorage Fallback ---
export function getLocalStorage(): ProfileStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        profiles: parsed.profiles?.map(normalizeProfile) || [],
        activeProfileId: parsed.activeProfileId || null,
        schemaVersion: parsed.schemaVersion || 1,
      };
    }
  } catch (e) {
    console.warn('localStorage read failed:', e);
  }
  return { profiles: [], activeProfileId: null, schemaVersion: SCHEMA_VERSION };
}

export function setLocalStorage(storage: ProfileStorage): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storage));
  } catch (e) {
    console.error('localStorage write failed:', e);
  }
}

// --- Migration ---
async function migrateLegacyData(db: IDBPDatabase<DeepColorDB> | null): Promise<void> {
  const local = getLocalStorage();
  if (local.schemaVersion >= SCHEMA_VERSION && local.profiles.length > 0) return;

  // Migrate analyses from old db.ts (key: 'deepcolor_history')
  try {
    const oldAnalysesRaw = localStorage.getItem('deepcolor_history');
    if (oldAnalysesRaw) {
      const oldAnalyses = JSON.parse(oldAnalysesRaw);
      const migratedProfileId = 'migrated-profile';
      let migratedProfile = local.profiles.find(p => p.id === migratedProfileId);
      if (!migratedProfile) {
        migratedProfile = {
          id: migratedProfileId,
          name: 'Migrated Profile',
          email: 'migrated@local',
          gender: 'unisex',
          isDemo: false,
          phoneVerified: false,
          createdAt: Date.now(),
          lastActiveAt: Date.now(),
          preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true },
        };
        local.profiles.push(migratedProfile);
      }

      for (const analysis of oldAnalyses) {
        const normalized = normalizeAnalysis(analysis);
        normalized.profileId = migratedProfileId;
        if (db) {
          // Convert AnalysisResult to StoredAnalysis (add favorite, source)
          const storedAnalysis: StoredAnalysis = {
            ...normalized,
            favorite: false,
            source: 'pixel',
          };
          await db.put('analyses', storedAnalysis);
        } else {
          // Will be stored in localStorage fallback
        }
      }
    }
  } catch (e) {
    console.warn('Analysis migration failed:', e);
  }

  // Migrate wardrobe from old use-wardrobe.ts (key: 'deepcolor_wardrobe')
  try {
    const oldWardrobeRaw = localStorage.getItem('deepcolor_wardrobe');
    if (oldWardrobeRaw) {
      const oldWardrobe = JSON.parse(oldWardrobeRaw);
      for (const item of oldWardrobe.items || []) {
        if (db) {
          await db.put('wardrobe', { ...item, profileId: 'migrated-profile' });
        }
      }
    }
  } catch (e) {
    console.warn('Wardrobe migration failed:', e);
  }

  // Migrate preferences
  try {
    const oldPrefsRaw = localStorage.getItem('deepcolor_preferences');
    if (oldPrefsRaw) {
      const oldPrefs = JSON.parse(oldPrefsRaw);
      if (db) {
        await db.put('preferences', {
          id: 'global',
          activeProfileId: 'migrated-profile',
          schemaVersion: SCHEMA_VERSION,
        });
      }
    }
  } catch (e) {
    console.warn('Preferences migration failed:', e);
  }

  local.schemaVersion = SCHEMA_VERSION;
  setLocalStorage(local);
}

// --- Profile API ---
export async function getProfiles(): Promise<UserProfile[]> {
  const db = await getDB();
  if (db) {
    const profiles = await db.getAllFromIndex('profiles', 'by-active');
    return profiles.map(normalizeProfile).sort((a, b) => b.lastActiveAt - a.lastActiveAt);
  }
  return getLocalStorage().profiles;
}

export async function getProfile(id: string): Promise<UserProfile | undefined> {
  const db = await getDB();
  if (db) {
    const profile = await db.get('profiles', id);
    return profile ? normalizeProfile(profile) : undefined;
  }
  return getLocalStorage().profiles.find(p => p.id === id);
}

export async function getProfileByEmail(email: string): Promise<UserProfile | undefined> {
  const db = await getDB();
  if (db) {
    const profile = await db.getFromIndex('profiles', 'by-email', email.toLowerCase());
    return profile ? normalizeProfile(profile) : undefined;
  }
  return getLocalStorage().profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
}

export async function createProfile(profile: Omit<UserProfile, 'id' | 'createdAt' | 'lastActiveAt'> & { id?: string }): Promise<UserProfile> {
  const newProfile: UserProfile = {
    ...profile,
    id: profile.id || generateId(),
    createdAt: Date.now(),
    lastActiveAt: Date.now(),
  };
  const db = await getDB();
  if (db) {
    await db.put('profiles', newProfile);
  } else {
    const local = getLocalStorage();
    local.profiles.push(newProfile);
    setLocalStorage(local);
  }
  return newProfile;
}

export async function updateProfile(id: string, updates: Partial<UserProfile>): Promise<UserProfile | undefined> {
  const db = await getDB();
  const profile = await getProfile(id);
  if (!profile) return undefined;

  const updated = { ...profile, ...updates, lastActiveAt: Date.now() };
  if (db) {
    await db.put('profiles', updated);
  } else {
    const local = getLocalStorage();
    local.profiles = local.profiles.map(p => p.id === id ? updated : p);
    setLocalStorage(local);
  }
  return updated;
}

export async function deleteProfile(id: string): Promise<void> {
  const db = await getDB();
  if (db) {
    await db.delete('profiles', id);
    // Cascade delete profile data
    const analyses = await db.getAllFromIndex('analyses', 'by-profile', id);
    for (const a of analyses) await db.delete('analyses', a.id);
    const wardrobe = await db.getAllFromIndex('wardrobe', 'by-profile', id);
    for (const w of wardrobe) await db.delete('wardrobe', w.id);
    const telemetry = await db.getAllFromIndex('telemetry', 'by-profile', id);
    for (const t of telemetry) await db.delete('telemetry', t.id);
  } else {
    const local = getLocalStorage();
    local.profiles = local.profiles.filter(p => p.id !== id);
    if (local.activeProfileId === id) local.activeProfileId = null;
    setLocalStorage(local);
  }
}

export async function getActiveProfile(): Promise<UserProfile | null> {
  const db = await getDB();
  if (db) {
    const pref = await db.get('preferences', 'global');
    if (pref?.activeProfileId) {
      const profile = await getProfile(pref.activeProfileId);
      return profile ?? null;
    }
    // Fallback to most recent
    const profiles = await getProfiles();
    return profiles[0] ?? null;
  }
  const local = getLocalStorage();
  if (local.activeProfileId) {
    return local.profiles.find(p => p.id === local.activeProfileId) ?? null;
  }
  return local.profiles[0] ?? null;
}

export async function setActiveProfile(id: string): Promise<void> {
  const db = await getDB();
  if (db) {
    await db.put('preferences', { id: 'global', activeProfileId: id, schemaVersion: SCHEMA_VERSION });
  } else {
    const local = getLocalStorage();
    local.activeProfileId = id;
    setLocalStorage(local);
  }
  // Update lastActiveAt
  await updateProfile(id, { lastActiveAt: Date.now() });
}

export async function ensureDemoProfiles(): Promise<void> {
  const existing = await getProfiles();
  if (existing.some(p => p.isDemo)) return;

  // Create Aarav (Male Demo)
  const aarav = await createProfile({
    id: 'demo-aarav',
    name: 'Aarav',
    email: 'demo-aarav@deepcolor.app',
    gender: 'male',
    isDemo: true,
    phoneVerified: true,
    preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true },
  });

  // Create Ananya (Female Demo)
  const ananya = await createProfile({
    id: 'demo-ananya',
    name: 'Ananya',
    email: 'demo-ananya@deepcolor.app',
    gender: 'female',
    isDemo: true,
    phoneVerified: true,
    preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true },
  });

  // Set Aarav as default active
  await setActiveProfile(aarav.id);
}

// --- Analysis API (namespaced by profile) ---
export async function saveAnalysis(analysis: AnalysisResult): Promise<void> {
  const db = await getDB();
  if (db) {
    // Convert AnalysisResult to StoredAnalysis (add favorite, source)
    const storedAnalysis: StoredAnalysis = {
      ...analysis,
      favorite: false,
      source: 'pixel',
    };
    await db.put('analyses', storedAnalysis);
  } else {
    // Fallback: store in localStorage under profile key
    const key = `deepcolor_analyses_${analysis.profileId}`;
    try {
      const raw = localStorage.getItem(key);
      const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
      arr.unshift(analysis);
      if (arr.length > 100) arr.length = 100;
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {
      console.error('Analysis localStorage save failed:', e);
    }
  }
}

export async function getAnalysis(id: string, profileId: string): Promise<AnalysisResult | undefined> {
  const db = await getDB();
  if (db) {
    const record = await db.get('analyses', id);
    return record && record.profileId === profileId ? normalizeAnalysis(record) : undefined;
  }
  const key = `deepcolor_analyses_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
    return arr.find(a => a.id === id);
  } catch {
    return undefined;
  }
}

export async function getAllAnalyses(profileId: string): Promise<AnalysisResult[]> {
  const db = await getDB();
  if (db) {
    const records = await db.getAllFromIndex('analyses', 'by-profile', profileId);
    return records.map(normalizeAnalysis).sort((a: AnalysisResult, b: AnalysisResult) => b.timestamp - a.timestamp);
  }
  const key = `deepcolor_analyses_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    return (raw ? JSON.parse(raw) : []).map(normalizeAnalysis).sort((a: AnalysisResult, b: AnalysisResult) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

export async function getRecentAnalyses(profileId: string, limit = 20): Promise<AnalysisResult[]> {
  const all = await getAllAnalyses(profileId);
  return all.slice(0, limit);
}

export async function deleteAnalysis(id: string, profileId: string): Promise<void> {
  const db = await getDB();
  if (db) {
    const record = await db.get('analyses', id);
    if (record && record.profileId === profileId) await db.delete('analyses', id);
  } else {
    const key = `deepcolor_analyses_${profileId}`;
    try {
      const raw = localStorage.getItem(key);
      const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
      const filtered = arr.filter(a => a.id !== id);
      localStorage.setItem(key, JSON.stringify(filtered));
    } catch (e) {
      console.error('Analysis delete failed:', e);
    }
  }
}

export async function clearAllAnalyses(profileId: string): Promise<void> {
  const db = await getDB();
  if (db) {
    const records = await db.getAllFromIndex('analyses', 'by-profile', profileId);
    for (const r of records) await db.delete('analyses', r.id);
  } else {
    localStorage.removeItem(`deepcolor_analyses_${profileId}`);
  }
}

// --- Wardrobe API (namespaced by profile) ---
export async function saveWardrobeItem(item: GarmentItem, profileId: string): Promise<void> {
  const db = await getDB();
  const itemWithProfile = { ...item, profileId } as GarmentItem & { profileId: string };
  if (db) {
    await db.put('wardrobe', itemWithProfile);
  } else {
    const key = `deepcolor_wardrobe_${profileId}`;
    try {
      const raw = localStorage.getItem(key);
      const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
      const idx = arr.findIndex(i => i.id === item.id);
      if (idx >= 0) arr[idx] = itemWithProfile;
      else arr.unshift(itemWithProfile);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {
      console.error('Wardrobe localStorage save failed:', e);
    }
  }
}

export async function getWardrobeItems(profileId: string): Promise<GarmentItem[]> {
  const db = await getDB();
  if (db) {
    const records = await db.getAllFromIndex('wardrobe', 'by-profile', profileId);
    return records.map(r => ({
      ...r,
      metadata: r.metadata || { width: 0, height: 0, fileSize: 0, extractedColors: [] },
    })) as unknown as GarmentItem[];
  }
  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    return (raw ? JSON.parse(raw) : []) as GarmentItem[];
  } catch {
    return [];
  }
}

export async function getWardrobeItem(id: string, profileId: string): Promise<GarmentItem | undefined> {
  const db = await getDB();
  if (db) {
    const record = await db.get('wardrobe', id);
    if (record && record.profileId === profileId) {
      return {
        ...record,
        metadata: record.metadata || { width: 0, height: 0, fileSize: 0, extractedColors: [] },
      } as GarmentItem;
    }
    return undefined;
  }
  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
    return arr.find(i => i.id === id);
  } catch {
    return undefined;
  }
}

export async function deleteWardrobeItem(id: string, profileId: string): Promise<void> {
  const db = await getDB();
  if (db) {
    const record = await db.get('wardrobe', id);
    if (record && record.profileId === profileId) {
      // Revoke blob URL
      if (record.imageDataUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(record.imageDataUrl);
      }
      await db.delete('wardrobe', id);
    }
  } else {
    const key = `deepcolor_wardrobe_${profileId}`;
    try {
      const raw = localStorage.getItem(key);
      const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
      const item = arr.find(i => i.id === id);
      if (item?.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(item.imageDataUrl);
      localStorage.setItem(key, JSON.stringify(arr.filter(i => i.id !== id)));
    } catch (e) {
      console.error('Wardrobe delete failed:', e);
    }
  }
}

export async function clearWardrobe(profileId: string): Promise<void> {
  const db = await getDB();
  if (db) {
    const records = await db.getAllFromIndex('wardrobe', 'by-profile', profileId);
    for (const r of records) {
      if (r.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(r.imageDataUrl);
      await db.delete('wardrobe', r.id);
    }
  } else {
    const key = `deepcolor_wardrobe_${profileId}`;
    try {
      const raw = localStorage.getItem(key);
      const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
      for (const r of arr) if (r.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(r.imageDataUrl);
      localStorage.removeItem(key);
    } catch (e) {
      console.error('Wardrobe clear failed:', e);
    }
  }
}

// --- Telemetry API ---
export async function saveTelemetry(data: TelemetryData): Promise<void> {
  const db = await getDB();
  if (db) {
    // id is auto-incremented, so we don't include it
    // Also ensure timestamp is set (data already has it, but ensure it's current)
    const entry = { ...data, timestamp: Date.now() };
    // Omit id since it's auto-incremented - cast through unknown to satisfy type checker
    const { id, ...entryWithoutId } = entry as Record<string, unknown> & { id?: number };
    await db.add('telemetry', entryWithoutId as unknown as StoredTelemetry);
  }
}

export async function getTelemetryStats(profileId: string): Promise<{
  totalAnalyses: number;
  avgInferenceTime: number;
  avgConfidence: number;
  bySkinDepth: Record<SkinDepth, number>;
  byBackend: Record<'webgpu' | 'wasm' | 'demo', number>;
}> {
  const db = await getDB();
  if (db) {
    const all = await db.getAllFromIndex('telemetry', 'by-profile', profileId);
    const bySkinDepth: Record<SkinDepth, number> = { ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0 };
    const byBackend: Record<'webgpu' | 'wasm' | 'demo', number> = { webgpu: 0, wasm: 0, demo: 0 };
    let totalInferenceTime = 0;
    let totalConfidence = 0;

    for (const entry of all) {
      bySkinDepth[entry.skinDepth]++;
      byBackend[entry.computeBackend]++;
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
  return { totalAnalyses: 0, avgInferenceTime: 0, avgConfidence: 0, bySkinDepth: { ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0 }, byBackend: { webgpu: 0, wasm: 0, demo: 0 } };
}

// --- Export/Delete All Data ---
export async function exportAllData(profileId: string): Promise<{
  profile: UserProfile | undefined;
  analyses: AnalysisResult[];
  wardrobe: GarmentItem[];
  telemetry: Awaited<ReturnType<typeof getTelemetryStats>>;
}> {
  const [profile, analyses, wardrobe, telemetry] = await Promise.all([
    getProfile(profileId),
    getAllAnalyses(profileId),
    getWardrobeItems(profileId),
    getTelemetryStats(profileId),
  ]);
  return { profile, analyses, wardrobe, telemetry };
}

export async function deleteAllData(profileId: string): Promise<void> {
  await Promise.all([
    clearAllAnalyses(profileId),
    clearWardrobe(profileId),
    deleteProfile(profileId),
  ]);
}

// --- Initialize ---
export async function initializeStorage(): Promise<void> {
  const db = await getDB();
  await migrateLegacyData(db);
  await ensureDemoProfiles();
}

// Re-export demo wardrobes from constants for test compatibility
export { DEMO_AARAV_WARDROBE, DEMO_ANANYA_WARDROBE } from '@/lib/constants';