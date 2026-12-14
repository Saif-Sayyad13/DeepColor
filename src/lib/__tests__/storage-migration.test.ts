import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  getLocalStorage,
  setLocalStorage,
  normalizeProfile,
  STORAGE_KEY,
  SCHEMA_VERSION
} from '@/lib/storage';

describe('Storage Migration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('normalizeProfile', () => {
    it('should normalize legacy profile data', () => {
      const legacy = {
        id: 'test-123',
        name: 'Test User',
        email: 'test@example.com',
        phone: '9876543210',
        phoneVerified: true,
        gender: 'male',
        isDemo: false,
        createdAt: 1000000,
        lastActiveAt: 2000000,
        preferences: {
          theme: 'dark',
          language: 'hi',
          reduceMotion: true,
          autoSave: false,
          cameraEnabled: false,
        },
      };

      const normalized = normalizeProfile(legacy);
      expect(normalized.id).toBe('test-123');
      expect(normalized.name).toBe('Test User');
      expect(normalized.email).toBe('test@example.com');
      expect(normalized.phoneVerified).toBe(true);
      expect(normalized.gender).toBe('male');
      expect(normalized.isDemo).toBe(false);
      expect(normalized.preferences.theme).toBe('dark');
      expect(normalized.preferences.language).toBe('hi');
      expect(normalized.preferences.reduceMotion).toBe(true);
      expect(normalized.preferences.autoSave).toBe(false);
      expect(normalized.preferences.cameraEnabled).toBe(false);
    });

    it('should provide defaults for missing fields', () => {
      const minimal = {
        id: 'test-456',
        name: 'Minimal User',
        email: 'minimal@example.com',
      };

      const normalized = normalizeProfile(minimal);
      expect(normalized.id).toBe('test-456');
      expect(normalized.name).toBe('Minimal User');
      expect(normalized.email).toBe('minimal@example.com');
      expect(normalized.phone).toBeUndefined();
      expect(normalized.phoneVerified).toBe(false);
      expect(normalized.gender).toBe('unisex');
      expect(normalized.isDemo).toBe(false);
      expect(normalized.preferences.theme).toBe('system');
      expect(normalized.preferences.language).toBe('en');
      expect(normalized.preferences.reduceMotion).toBe(false);
      expect(normalized.preferences.autoSave).toBe(true);
      expect(normalized.preferences.cameraEnabled).toBe(true);
    });
  });

  describe('localStorage fallback', () => {
    it('should return empty storage when localStorage is empty', () => {
      const storage = getLocalStorage();
      expect(storage.profiles).toEqual([]);
      expect(storage.activeProfileId).toBeNull();
      expect(storage.schemaVersion).toBe(SCHEMA_VERSION);
    });

    it('should save and retrieve storage', () => {
      const testStorage = {
        profiles: [
          { id: '1', name: 'User 1', email: 'user1@test.com', gender: 'male' as const, isDemo: false, createdAt: 1000, lastActiveAt: 1000, preferences: { theme: 'system' as const, language: 'en' as const, reduceMotion: false, autoSave: true, cameraEnabled: true, largeText: false, colorBlindSafe: false, budgetTier: 'mid-range' as const } }
        ],
        activeProfileId: '1',
        schemaVersion: SCHEMA_VERSION,
      };
      setLocalStorage(testStorage);
      const retrieved = getLocalStorage();
      expect(retrieved.profiles).toHaveLength(1);
      expect(retrieved.activeProfileId).toBe('1');
    });

    it('should handle corrupted localStorage gracefully', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid json');
      const storage = getLocalStorage();
      expect(storage.profiles).toEqual([]);
      expect(storage.activeProfileId).toBeNull();
    });
  });

  describe('Schema version migration', () => {
    it('should return stored schema version (migration runs separately via initializeStorage)', () => {
      const oldStorage = {
        profiles: [],
        activeProfileId: null,
        schemaVersion: 1,
      };
      setLocalStorage(oldStorage);
      const storage = getLocalStorage();
      // getLocalStorage returns stored version; migration updates it via initializeStorage
      expect(storage.schemaVersion).toBe(1);
    });
  });
});