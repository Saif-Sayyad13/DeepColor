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
const DB_VERSION = 4;
export const STORAGE_KEY = 'deepcolor_profile_storage';
export const SCHEMA_VERSION = 3;

/**
 * Normalize legacy skinTone/skinDepth property from stored records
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
      largeText: Boolean(prefs?.largeText),
      colorBlindSafe: Boolean(prefs?.colorBlindSafe),
      budgetTier: (prefs?.budgetTier as UserProfile['preferences']['budgetTier']) || 'mid-range',
    },
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// ============================================================================
// STORED TYPE DEFINITIONS
// ============================================================================

type StoredProfile = {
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
    largeText?: boolean;
    colorBlindSafe?: boolean;
    budgetTier?: 'everyday' | 'mid-range' | 'luxury';
  };
};

type StoredAnalysis = {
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
};

type StoredWardrobeItem = {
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
};

type StoredTelemetry = {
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
};

type StoredPreferences = {
  id: string;
  activeProfileId: string | null;
  schemaVersion: number;
};

// ============================================================================
// SCHEMA DEFINITION - Single source of truth
// ============================================================================

interface StoreSchema {
  keyPath: string;
  autoIncrement?: boolean;
  indexes: Record<string, string>;
}

const STORE_SCHEMAS: Record<string, StoreSchema> = {
  profiles: {
    keyPath: 'id',
    indexes: { 'by-email': 'email', 'by-active': 'lastActiveAt' },
  },
  analyses: {
    keyPath: 'id',
    indexes: { 'by-timestamp': 'timestamp', 'by-skinDepth': 'skinDepth', 'by-profile': 'profileId', 'by-favorite': 'favorite' },
  },
  wardrobe: {
    keyPath: 'id',
    indexes: { 'by-category': 'category', 'by-uploadedAt': 'uploadedAt', 'by-profile': 'profileId' },
  },
  telemetry: {
    keyPath: 'id',
    autoIncrement: true,
    indexes: { 'by-timestamp': 'timestamp', 'by-profile': 'profileId' },
  },
  preferences: {
    keyPath: 'id',
    indexes: { 'by-id': 'id' },
  },
};

const STORE_NAMES = Object.keys(STORE_SCHEMAS) as Array<'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences'>;

type DeepColorDB = DBSchema & {
  profiles: { key: string; value: StoredProfile; indexes: { 'by-email': string; 'by-active': number } };
  analyses: { key: string; value: StoredAnalysis; indexes: { 'by-timestamp': number; 'by-skinDepth': string; 'by-profile': string; 'by-favorite': boolean } };
  wardrobe: { key: string; value: StoredWardrobeItem; indexes: { 'by-category': string; 'by-uploadedAt': number; 'by-profile': string } };
  telemetry: { key: number; value: StoredTelemetry; indexes: { 'by-timestamp': number; 'by-profile': string } };
  preferences: { key: string; value: StoredPreferences; indexes: { 'by-id': string } };
};

/**
 * Structural type for the object-store operations used in upgrade callbacks.
 * Compatible with stores created in a versionchange transaction. Indexes can
 * only be created in a versionchange transaction (createIndex throws
 * InvalidStateError outside one), so stores opened readwrite are only queried.
 */
type ReadStore = {
  indexNames: { contains(name: string): boolean };
};

type UpgradeStore = ReadStore & {
  createIndex(name: string, keyPath: string): unknown;
};

// ============================================================================
// DATABASE CONNECTION MANAGEMENT
// ============================================================================

let dbPromise: Promise<IDBPDatabase<DeepColorDB> | null> | null = null;
let indexedDBAvailable: boolean | null = null;
let indexedDBBlocked = false;
let dbInstance: IDBPDatabase<DeepColorDB> | null = null;

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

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

function verifySchema(db: IDBPDatabase<DeepColorDB>): boolean {
  try {
    for (const storeName of STORE_NAMES) {
      const storeDef = STORE_SCHEMAS[storeName];
      if (!db.objectStoreNames.contains(storeName)) {
        console.warn(`[Storage] Store "${storeName}" missing`);
        return false;
      }
      const storeNameTyped = storeName as 'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences';
      const tx = db.transaction(storeNameTyped, 'readonly');
      const store: ReadStore = tx.objectStore(storeNameTyped);
      for (const indexName of Object.keys(storeDef.indexes)) {
        if (!store.indexNames.contains(indexName)) {
          console.warn(`[Storage] Index "${indexName}" missing on store "${storeName}"`);
          return false;
        }
      }
    }
    return true;
  } catch (e) {
    console.warn('[Storage] Schema verification failed:', e);
    return false;
  }
}

async function exportStoreRecords(db: IDBPDatabase<DeepColorDB>, storeName: string): Promise<unknown[]> {
  try {
    const storeNameTyped = storeName as 'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences';
    const tx = db.transaction(storeNameTyped, 'readonly');
    const store = tx.objectStore(storeNameTyped);
    const records: unknown[] = [];
    let cursor = await store.openCursor();
    while (cursor) {
      records.push(cursor.value);
      cursor = await cursor.continue();
    }
    await tx.done;
    return records;
  } catch (e) {
    console.warn(`[Storage] Failed to export "${storeName}":`, e);
    return [];
  }
}

async function rebuildDatabase(exportedData: Map<string, unknown[]>): Promise<IDBPDatabase<DeepColorDB> | null> {
  try {
    await indexedDB.deleteDatabase(DB_NAME);

    const db = await openDB<DeepColorDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        for (const storeName of STORE_NAMES) {
          const storeDef = STORE_SCHEMAS[storeName];
          if (!db.objectStoreNames.contains(storeName)) {
            const storeNameTyped = storeName as 'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences';
            const store: UpgradeStore = db.createObjectStore(storeNameTyped, {
              keyPath: storeDef.keyPath,
              autoIncrement: storeDef.autoIncrement,
            });
            for (const [indexName, indexKeyPath] of Object.entries(storeDef.indexes)) {
              store.createIndex(indexName, indexKeyPath);
            }
          }
        }
      },
      blocked() { console.warn('[Storage] IndexedDB upgrade blocked during rebuild'); },
    });

    const tx = db.transaction(STORE_NAMES as Array<'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences'>, 'readwrite');
    for (const [storeName, records] of exportedData) {
      const storeNameTyped = storeName as 'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences';
      const store = tx.objectStore(storeNameTyped);
      for (const record of records) {
        try {
          await store.put(record as StoredAnalysis | StoredProfile | StoredWardrobeItem | StoredTelemetry | StoredPreferences);
        } catch (e) {
          console.warn(`[Storage] Failed to re-import record into "${storeName}":`, e);
        }
      }
    }
    await tx.done;

    return db;
  } catch (e) {
    console.error('[Storage] Database rebuild failed:', e);
    return null;
  }
}

async function openDatabaseWithFallback(): Promise<IDBPDatabase<DeepColorDB> | null> {
  const available = await checkIndexedDBAvailable();
  if (!available) return null;

  // Attempt 1: Open with upgrade
  try {
    const db = await withTimeout(
      openDB<DeepColorDB>(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion) {
          console.log(`[Storage] Upgrading from version ${oldVersion} to ${DB_VERSION}`);
          for (const storeName of STORE_NAMES) {
            const storeDef = STORE_SCHEMAS[storeName];
            const storeNameTyped = storeName as 'profiles' | 'analyses' | 'wardrobe' | 'telemetry' | 'preferences';
            if (!db.objectStoreNames.contains(storeName)) {
              const store: UpgradeStore = db.createObjectStore(storeNameTyped, {
                keyPath: storeDef.keyPath,
                autoIncrement: storeDef.autoIncrement,
              });
              for (const [indexName, indexKeyPath] of Object.entries(storeDef.indexes)) {
                if (!store.indexNames.contains(indexName)) {
                  store.createIndex(indexName, indexKeyPath);
                }
              }
            } else {
              // Store already exists: indexes can only be created in a
              // versionchange transaction, so verify they are present instead.
              const tx = db.transaction(storeNameTyped, 'readonly');
              const store: ReadStore = tx.objectStore(storeNameTyped);
              for (const indexName of Object.keys(storeDef.indexes)) {
                if (!store.indexNames.contains(indexName)) {
                  console.warn(`[Storage] Index "${indexName}" missing on store "${storeName}"`);
                }
              }
            }
          }
        },
        blocked() { indexedDBBlocked = true; console.warn('[Storage] IndexedDB upgrade blocked'); },
        blocking() { console.warn('[Storage] IndexedDB blocking other connections'); },
        terminated() { console.warn('[Storage] IndexedDB connection terminated'); dbInstance = null; },
      }),
      3000,
      null as IDBPDatabase<DeepColorDB> | null
    );

    if (db && verifySchema(db)) {
      db.addEventListener('versionchange', () => {
        console.log('[Storage] Version change detected, closing connection');
        db.close();
        dbInstance = null;
        dbPromise = null;
      });
      return db;
    }
    if (db) {
      console.warn('[Storage] Schema verification failed, attempting rebuild...');
      const exportedData = new Map<string, unknown[]>();
      for (const storeName of STORE_NAMES) {
        exportedData.set(storeName, await exportStoreRecords(db, storeName));
      }
      db.close();
      const rebuilt = await rebuildDatabase(exportedData);
      if (rebuilt && verifySchema(rebuilt)) return rebuilt;
    }
  } catch (e) {
    console.warn('[Storage] First open attempt failed:', e);
  }

  // Attempt 2: Open without upgrade
  try {
    const db = await withTimeout(
      openDB<DeepColorDB>(DB_NAME, DB_VERSION, {
        blocked() { indexedDBBlocked = true; },
        blocking() { console.warn('[Storage] Blocking other connections'); },
      }),
      2000,
      null as IDBPDatabase<DeepColorDB> | null
    );
    if (db && verifySchema(db)) return db;
    if (db) db.close();
  } catch (e) {
    console.warn('[Storage] Second open attempt failed:', e);
  }

  // Attempt 3: Full rebuild
  console.warn('[Storage] Attempting full database rebuild...');
  try {
    const exportedData = new Map<string, unknown[]>();
    const tempDb = await openDB<DeepColorDB>(DB_NAME, 1, { upgrade: () => {} }).catch(() => null);
    if (tempDb) {
      for (const storeName of STORE_NAMES) {
        if (tempDb.objectStoreNames.contains(storeName)) {
          exportedData.set(storeName, await exportStoreRecords(tempDb, storeName));
        }
      }
      tempDb.close();
    }
    const rebuilt = await rebuildDatabase(exportedData);
    if (rebuilt && verifySchema(rebuilt)) return rebuilt;
  } catch (e) {
    console.error('[Storage] Rebuild attempt failed:', e);
  }

  return null;
}

export async function getDB(): Promise<IDBPDatabase<DeepColorDB> | null> {
  if (indexedDBBlocked) return null;
  if (dbInstance) return dbInstance;

  if (!dbPromise) {
    dbPromise = openDatabaseWithFallback().then(db => {
      dbInstance = db;
      return db;
    });
  }

  return withTimeout(dbPromise, 3000, null);
}

export async function resetDBConnection(): Promise<void> {
  if (dbInstance) {
    try { dbInstance.close(); } catch {}
    dbInstance = null;
  }
  dbPromise = null;
  indexedDBBlocked = false;
}

// ============================================================================
// localStorage Fallback
// ============================================================================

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
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(storage)); } catch (e) { console.error('localStorage write failed:', e); }
}

// ============================================================================
// Migration
// ============================================================================

async function migrateLegacyData(db: IDBPDatabase<DeepColorDB> | null): Promise<void> {
  const local = getLocalStorage();
  if (local.schemaVersion >= SCHEMA_VERSION && local.profiles.length > 0) return;

  try {
    const oldAnalysesRaw = localStorage.getItem('deepcolor_history');
    if (oldAnalysesRaw) {
      const oldAnalyses = JSON.parse(oldAnalysesRaw);
      const migratedProfileId = 'migrated-profile';
      let migratedProfile = local.profiles.find(p => p.id === migratedProfileId);
      if (!migratedProfile) {
        migratedProfile = { id: migratedProfileId, name: 'Migrated Profile', email: 'migrated@local', gender: 'unisex', isDemo: false, phoneVerified: false, createdAt: Date.now(), lastActiveAt: Date.now(), preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true, largeText: false, colorBlindSafe: false, budgetTier: 'mid-range' } };
        local.profiles.push(migratedProfile);
      }
      for (const analysis of oldAnalyses) {
        const normalized = normalizeAnalysis(analysis);
        normalized.profileId = migratedProfileId;
        if (db) {
          await db.put('analyses', { ...normalized, favorite: false, source: 'pixel' });
        }
      }
    }
  } catch (e) { console.warn('Analysis migration failed:', e); }

  try {
    const oldWardrobeRaw = localStorage.getItem('deepcolor_wardrobe');
    if (oldWardrobeRaw) {
      const oldWardrobe = JSON.parse(oldWardrobeRaw);
      for (const item of oldWardrobe.items || []) {
        if (db) await db.put('wardrobe', { ...item, profileId: 'migrated-profile' });
      }
    }
  } catch (e) { console.warn('Wardrobe migration failed:', e); }

  try {
    const oldPrefsRaw = localStorage.getItem('deepcolor_preferences');
    if (oldPrefsRaw) {
      const oldPrefs = JSON.parse(oldPrefsRaw);
      if (db) await db.put('preferences', { id: 'global', activeProfileId: 'migrated-profile', schemaVersion: SCHEMA_VERSION });
    }
  } catch (e) { console.warn('Preferences migration failed:', e); }

  local.schemaVersion = SCHEMA_VERSION;
  setLocalStorage(local);
}

// ============================================================================
// Safe wrapper
// ============================================================================

async function safeDBOperation<T>(operation: (db: IDBPDatabase<DeepColorDB>) => Promise<T>, fallback: T): Promise<T> {
  const db = await getDB();
  if (!db) return fallback;
  try {
    return await operation(db);
  } catch (e) {
    console.error('[Storage] Operation failed:', e);
    if (e instanceof Error && (e.name === 'VersionError' || e.message.includes('object store') || e.message.includes('index'))) {
      console.warn('[Storage] Schema mismatch, resetting connection...');
      await resetDBConnection();
      const newDb = await getDB();
      if (newDb) {
        try { return await operation(newDb); } catch (e2) { console.error('[Storage] Retry failed:', e2); }
      }
    }
    return fallback;
  }
}

// ============================================================================
// Profile API
// ============================================================================

export async function getProfiles(): Promise<UserProfile[]> {
  return safeDBOperation(async (db) => {
    const profiles = await db.getAllFromIndex('profiles', 'by-active');
    return profiles.map(normalizeProfile).sort((a, b) => b.lastActiveAt - a.lastActiveAt);
  }, getLocalStorage().profiles);
}

export async function getProfile(id: string): Promise<UserProfile | undefined> {
  return safeDBOperation(async (db) => {
    const profile = await db.get('profiles', id);
    return profile ? normalizeProfile(profile) : undefined;
  }, getLocalStorage().profiles.find(p => p.id === id));
}

export async function getProfileByEmail(email: string): Promise<UserProfile | undefined> {
  return safeDBOperation(async (db) => {
    const profile = await db.getFromIndex('profiles', 'by-email', email.toLowerCase());
    return profile ? normalizeProfile(profile) : undefined;
  }, getLocalStorage().profiles.find(p => p.email.toLowerCase() === email.toLowerCase()));
}

export async function createProfile(profile: Omit<UserProfile, 'id' | 'createdAt' | 'lastActiveAt'> & { id?: string }): Promise<UserProfile> {
  const newProfile: UserProfile = { ...profile, id: profile.id || generateId(), createdAt: Date.now(), lastActiveAt: Date.now() };
  await safeDBOperation(async (db) => { await db.put('profiles', newProfile); }, undefined);
  const local = getLocalStorage();
  local.profiles.push(newProfile);
  setLocalStorage(local);
  return newProfile;
}

export async function updateProfile(id: string, updates: Partial<UserProfile>): Promise<UserProfile | undefined> {
  const profile = await getProfile(id);
  if (!profile) return undefined;
  const updated = { ...profile, ...updates, lastActiveAt: Date.now() };
  await safeDBOperation(async (db) => { await db.put('profiles', updated); }, undefined);
  const local = getLocalStorage();
  local.profiles = local.profiles.map(p => p.id === id ? updated : p);
  setLocalStorage(local);
  return updated;
}

export async function deleteProfile(id: string): Promise<void> {
  await safeDBOperation(async (db) => {
    await db.delete('profiles', id);
    const analyses = await db.getAllFromIndex('analyses', 'by-profile', id);
    for (const a of analyses) await db.delete('analyses', a.id);
    const wardrobe = await db.getAllFromIndex('wardrobe', 'by-profile', id);
    for (const w of wardrobe) await db.delete('wardrobe', w.id);
    const telemetry = await db.getAllFromIndex('telemetry', 'by-profile', id);
    for (const t of telemetry) await db.delete('telemetry', t.id);
  }, undefined);
  const local = getLocalStorage();
  local.profiles = local.profiles.filter(p => p.id !== id);
  if (local.activeProfileId === id) local.activeProfileId = null;
  setLocalStorage(local);
}

export async function getActiveProfile(): Promise<UserProfile | null> {
  return safeDBOperation(async (db) => {
    const pref = await db.get('preferences', 'global');
    if (pref?.activeProfileId) {
      const profile = await getProfile(pref.activeProfileId);
      if (profile) return profile;
    }
    const profiles = await getProfiles();
    return profiles[0] ?? null;
  }, (() => {
    const local = getLocalStorage();
    if (local.activeProfileId) return local.profiles.find(p => p.id === local.activeProfileId) ?? null;
    return local.profiles[0] ?? null;
  })());
}

export async function setActiveProfile(id: string): Promise<void> {
  await safeDBOperation(async (db) => { await db.put('preferences', { id: 'global', activeProfileId: id, schemaVersion: SCHEMA_VERSION }); }, undefined);
  const local = getLocalStorage();
  local.activeProfileId = id;
  setLocalStorage(local);
  await updateProfile(id, { lastActiveAt: Date.now() });
}

export async function ensureDemoProfiles(): Promise<void> {
  const existing = await getProfiles();
  const hasAarav = existing.some(p => p.id === 'demo-aarav');
  const hasAnanya = existing.some(p => p.id === 'demo-ananya');
  if (hasAarav && hasAnanya) return;

  const aarav = hasAarav ? null : await createProfile({ id: 'demo-aarav', name: 'Aarav', email: 'demo-aarav@deepcolor.app', gender: 'male', isDemo: true, phoneVerified: true, preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true, largeText: false, colorBlindSafe: false, budgetTier: 'mid-range' } });
  const ananya = hasAnanya ? null : await createProfile({ id: 'demo-ananya', name: 'Ananya', email: 'demo-ananya@deepcolor.app', gender: 'female', isDemo: true, phoneVerified: true, preferences: { theme: 'system', language: 'en', reduceMotion: false, autoSave: true, cameraEnabled: true, largeText: false, colorBlindSafe: false, budgetTier: 'mid-range' } });
  if (aarav !== null && aarav.id) await setActiveProfile(aarav.id);
}

// ============================================================================
// Analysis API
// ============================================================================

export async function saveAnalysis(analysis: AnalysisResult): Promise<void> {
  const storedAnalysis: StoredAnalysis = { ...analysis, favorite: false, source: 'pixel' };
  await safeDBOperation(async (db) => { await db.put('analyses', storedAnalysis); }, undefined);
  const key = `deepcolor_analyses_${analysis.profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
    arr.unshift(analysis);
    if (arr.length > 100) arr.length = 100;
    localStorage.setItem(key, JSON.stringify(arr));
  } catch (e) { console.error('Analysis localStorage save failed:', e); }
}

export async function getAnalysis(id: string, profileId: string): Promise<AnalysisResult | undefined> {
  const dbResult = await safeDBOperation(async (db) => {
    const record = await db.get('analyses', id);
    return record && record.profileId === profileId ? normalizeAnalysis(record) : undefined;
  }, undefined as AnalysisResult | undefined);
  if (dbResult) return dbResult;

  const key = `deepcolor_analyses_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
    return arr.find(a => a.id === id);
  } catch { return undefined; }
}

export async function getAllAnalyses(profileId: string): Promise<AnalysisResult[]> {
  const dbResult = await safeDBOperation(async (db) => {
    const records = await db.getAllFromIndex('analyses', 'by-profile', profileId);
    return records.map(normalizeAnalysis).sort((a: AnalysisResult, b: AnalysisResult) => b.timestamp - a.timestamp);
  }, [] as AnalysisResult[]);
  if (dbResult.length > 0 || (await getDB())) return dbResult;

  const key = `deepcolor_analyses_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    return (raw ? JSON.parse(raw) : []).map(normalizeAnalysis).sort((a: AnalysisResult, b: AnalysisResult) => b.timestamp - a.timestamp);
  } catch { return []; }
}

export async function getRecentAnalyses(profileId: string, limit = 20): Promise<AnalysisResult[]> {
  const all = await getAllAnalyses(profileId);
  return all.slice(0, limit);
}

export async function deleteAnalysis(id: string, profileId: string): Promise<void> {
  await safeDBOperation(async (db) => {
    const record = await db.get('analyses', id);
    if (record && record.profileId === profileId) await db.delete('analyses', id);
  }, undefined);
  const key = `deepcolor_analyses_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(key, JSON.stringify(arr.filter(a => a.id !== id)));
  } catch (e) { console.error('Analysis delete failed:', e); }
}

export async function clearAllAnalyses(profileId: string): Promise<void> {
  await safeDBOperation(async (db) => {
    const records = await db.getAllFromIndex('analyses', 'by-profile', profileId);
    for (const r of records) await db.delete('analyses', r.id);
  }, undefined);
  localStorage.removeItem(`deepcolor_analyses_${profileId}`);
}

export async function updateAnalysis(analysis: AnalysisResult): Promise<void> {
  const storedAnalysis: StoredAnalysis = { ...analysis, favorite: false, source: 'pixel' };
  await safeDBOperation(async (db) => { await db.put('analyses', storedAnalysis); }, undefined);
  const key = `deepcolor_analyses_${analysis.profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: AnalysisResult[] = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex(a => a.id === analysis.id);
    if (idx >= 0) {
      arr[idx] = analysis;
      localStorage.setItem(key, JSON.stringify(arr));
    }
  } catch (e) { console.error('Analysis localStorage update failed:', e); }
}

// ============================================================================
// Wardrobe API
// ============================================================================

export async function saveWardrobeItem(item: GarmentItem, profileId: string): Promise<void> {
  const itemWithProfile = { ...item, profileId } as GarmentItem & { profileId: string };
  await safeDBOperation(async (db) => { await db.put('wardrobe', itemWithProfile); }, undefined);
  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex(i => i.id === item.id);
    if (idx >= 0) arr[idx] = itemWithProfile; else arr.unshift(itemWithProfile);
    localStorage.setItem(key, JSON.stringify(arr));
  } catch (e) { console.error('Wardrobe localStorage save failed:', e); }
}

export async function getWardrobeItems(profileId: string): Promise<GarmentItem[]> {
  const dbResult = await safeDBOperation(async (db) => {
    const records = await db.getAllFromIndex('wardrobe', 'by-profile', profileId);
    return records.map(r => ({ ...r, metadata: r.metadata || { width: 0, height: 0, fileSize: 0, extractedColors: [] } })) as unknown as GarmentItem[];
  }, [] as GarmentItem[]);
  if (dbResult.length > 0 || (await getDB())) return dbResult;

  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    return (raw ? JSON.parse(raw) : []) as GarmentItem[];
  } catch { return []; }
}

export async function getWardrobeItem(id: string, profileId: string): Promise<GarmentItem | undefined> {
  const dbResult = await safeDBOperation(async (db) => {
    const record = await db.get('wardrobe', id);
    if (record && record.profileId === profileId) return { ...record, metadata: record.metadata || { width: 0, height: 0, fileSize: 0, extractedColors: [] } } as GarmentItem;
    return undefined;
  }, undefined as GarmentItem | undefined);
  if (dbResult) return dbResult;

  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
    return arr.find(i => i.id === id);
  } catch { return undefined; }
}

export async function deleteWardrobeItem(id: string, profileId: string): Promise<void> {
  await safeDBOperation(async (db) => {
    const record = await db.get('wardrobe', id);
    if (record && record.profileId === profileId) {
      if (record.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(record.imageDataUrl);
      await db.delete('wardrobe', id);
    }
  }, undefined);
  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
    const item = arr.find(i => i.id === id);
    if (item?.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(item.imageDataUrl);
    localStorage.setItem(key, JSON.stringify(arr.filter(i => i.id !== id)));
  } catch (e) { console.error('Wardrobe delete failed:', e); }
}

export async function clearWardrobe(profileId: string): Promise<void> {
  await safeDBOperation(async (db) => {
    const records = await db.getAllFromIndex('wardrobe', 'by-profile', profileId);
    for (const r of records) { if (r.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(r.imageDataUrl); await db.delete('wardrobe', r.id); }
  }, undefined);
  const key = `deepcolor_wardrobe_${profileId}`;
  try {
    const raw = localStorage.getItem(key);
    const arr: (GarmentItem & { profileId: string })[] = raw ? JSON.parse(raw) : [];
    for (const r of arr) if (r.imageDataUrl?.startsWith('blob:')) URL.revokeObjectURL(r.imageDataUrl);
    localStorage.removeItem(key);
  } catch (e) { console.error('Wardrobe clear failed:', e); }
}

// ============================================================================
// Telemetry API
// ============================================================================

export async function saveTelemetry(data: TelemetryData): Promise<void> {
  await safeDBOperation(async (db) => {
    const entry = { ...data, timestamp: Date.now() };
    const { id, ...entryWithoutId } = entry as Record<string, unknown> & { id?: number };
    await db.add('telemetry', entryWithoutId as unknown as StoredTelemetry);
  }, undefined);
}

export async function getTelemetryStats(profileId: string): Promise<{
  totalAnalyses: number;
  avgInferenceTime: number;
  avgConfidence: number;
  bySkinDepth: Record<SkinDepth, number>;
  byBackend: Record<'webgpu' | 'wasm' | 'demo', number>;
}> {
  return safeDBOperation(async (db) => {
    const all = await db.getAllFromIndex('telemetry', 'by-profile', profileId);
    const bySkinDepth: Record<SkinDepth, number> = { ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0 };
    const byBackend: Record<'webgpu' | 'wasm' | 'demo', number> = { webgpu: 0, wasm: 0, demo: 0 };
    let totalInferenceTime = 0, totalConfidence = 0;
    for (const entry of all) { bySkinDepth[entry.skinDepth]++; byBackend[entry.computeBackend]++; totalInferenceTime += entry.inferenceTime; totalConfidence += entry.confidence; }
    return { totalAnalyses: all.length, avgInferenceTime: all.length ? totalInferenceTime / all.length : 0, avgConfidence: all.length ? totalConfidence / all.length : 0, bySkinDepth, byBackend };
  }, { totalAnalyses: 0, avgInferenceTime: 0, avgConfidence: 0, bySkinDepth: { ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0 }, byBackend: { webgpu: 0, wasm: 0, demo: 0 } });
}

// ============================================================================
// Export/Delete All Data
// ============================================================================

export async function exportAllData(profileId: string): Promise<{
  profile: UserProfile | undefined;
  analyses: AnalysisResult[];
  wardrobe: GarmentItem[];
  telemetry: Awaited<ReturnType<typeof getTelemetryStats>>;
}> {
  const [profile, analyses, wardrobe, telemetry] = await Promise.all([getProfile(profileId), getAllAnalyses(profileId), getWardrobeItems(profileId), getTelemetryStats(profileId)]);
  return { profile, analyses, wardrobe, telemetry };
}

export async function deleteAllData(profileId: string): Promise<void> {
  await Promise.all([clearAllAnalyses(profileId), clearWardrobe(profileId), deleteProfile(profileId)]);
}

// ============================================================================
// Initialize
// ============================================================================

export async function initializeStorage(): Promise<void> {
  const db = await getDB();
  await migrateLegacyData(db);
  await ensureDemoProfiles();
}

export { DEMO_AARAV_WARDROBE, DEMO_ANANYA_WARDROBE } from '@/lib/constants';