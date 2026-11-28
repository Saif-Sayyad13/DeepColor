import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ensureDemoProfiles, getProfiles, getProfile, DEMO_AARAV_WARDROBE, DEMO_ANANYA_WARDROBE } from '@/lib/storage';
import { DEMO_AARAV_LAB, DEMO_AARAV_FEATURE_L, DEMO_ANANYA_LAB, DEMO_ANANYA_FEATURE_L } from '@/lib/constants';
import { classifyFromLab } from '@/lib/model';

describe('Demo Profiles', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('ensureDemoProfiles', () => {
    it('should create Aarav (male) demo profile', async () => {
      await ensureDemoProfiles();
      const profiles = await getProfiles();
      const aarav = profiles.find(p => p.id === 'demo-aarav');
      expect(aarav).toBeDefined();
      expect(aarav?.name).toBe('Aarav');
      expect(aarav?.email).toBe('demo-aarav@deepcolor.app');
      expect(aarav?.gender).toBe('male');
      expect(aarav?.isDemo).toBe(true);
      expect(aarav?.phoneVerified).toBe(true);
    });

    it('should create Ananya (female) demo profile', async () => {
      await ensureDemoProfiles();
      const profiles = await getProfiles();
      const ananya = profiles.find(p => p.id === 'demo-ananya');
      expect(ananya).toBeDefined();
      expect(ananya?.name).toBe('Ananya');
      expect(ananya?.email).toBe('demo-ananya@deepcolor.app');
      expect(ananya?.gender).toBe('female');
      expect(ananya?.isDemo).toBe(true);
      expect(ananya?.phoneVerified).toBe(true);
    });

    it('should not create duplicates on second call', async () => {
      await ensureDemoProfiles();
      await ensureDemoProfiles();
      const profiles = await getProfiles();
      const aaravCount = profiles.filter(p => p.id === 'demo-aarav').length;
      const ananyaCount = profiles.filter(p => p.id === 'demo-ananya').length;
      expect(aaravCount).toBe(1);
      expect(ananyaCount).toBe(1);
    });

    it('should set Aarav as active by default', async () => {
      await ensureDemoProfiles();
      const active = await getProfile('demo-aarav');
      expect(active).toBeDefined();
    });
  });

  describe('Demo Wardrobe Items', () => {
    it('should have Aarav wardrobe with male-appropriate items', () => {
      expect(DEMO_AARAV_WARDROBE.length).toBeGreaterThan(0);
      const hasTop = DEMO_AARAV_WARDROBE.some(item => item.category === 'top');
      const hasBottom = DEMO_AARAV_WARDROBE.some(item => item.category === 'bottom');
      expect(hasTop).toBe(true);
      expect(hasBottom).toBe(true);
    });

    it('should have Ananya wardrobe with female-appropriate items', () => {
      expect(DEMO_ANANYA_WARDROBE.length).toBeGreaterThan(0);
      const hasTop = DEMO_ANANYA_WARDROBE.some(item => item.category === 'top');
      const hasBottom = DEMO_ANANYA_WARDROBE.some(item => item.category === 'bottom');
      expect(hasTop).toBe(true);
      expect(hasBottom).toBe(true);
    });

    it('should have valid color hex codes', () => {
      [...DEMO_AARAV_WARDROBE, ...DEMO_ANANYA_WARDROBE].forEach(item => {
        expect(item.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(item.name).toBeTruthy();
        expect(item.category).toMatch(/^(top|bottom|layer|footwear)$/);
        expect(Array.isArray(item.tags)).toBe(true);
      });
    });
  });

  describe('Demo Analysis Results (derived from LAB constants)', () => {
    it('should have Aarav analysis with Honey depth, Warm undertone', () => {
      const result = classifyFromLab({
        medianL: DEMO_AARAV_LAB.L,
        medianA: DEMO_AARAV_LAB.a,
        medianB: DEMO_AARAV_LAB.b,
        featureL: DEMO_AARAV_FEATURE_L,
      });
      expect(result.skinDepth).toBe('honey');
      expect(result.undertone).toBe('warm');
      expect(result.contrastLevel).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it('should have Ananya analysis with Caramel depth, Olive undertone', () => {
      const result = classifyFromLab({
        medianL: DEMO_ANANYA_LAB.L,
        medianA: DEMO_ANANYA_LAB.a,
        medianB: DEMO_ANANYA_LAB.b,
        featureL: DEMO_ANANYA_FEATURE_L,
      });
      expect(result.skinDepth).toBe('caramel');
      expect(result.undertone).toBe('olive');
      expect(result.contrastLevel).toBeDefined();
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it('should produce complete palette for both', () => {
      const aaravResult = classifyFromLab({
        medianL: DEMO_AARAV_LAB.L,
        medianA: DEMO_AARAV_LAB.a,
        medianB: DEMO_AARAV_LAB.b,
        featureL: DEMO_AARAV_FEATURE_L,
      });
      const ananyaResult = classifyFromLab({
        medianL: DEMO_ANANYA_LAB.L,
        medianA: DEMO_ANANYA_LAB.a,
        medianB: DEMO_ANANYA_LAB.b,
        featureL: DEMO_ANANYA_FEATURE_L,
      });

      [aaravResult, ananyaResult].forEach(result => {
        expect(result.palette.glow.length).toBeGreaterThanOrEqual(8);
        expect(result.palette.avoid.length).toBeGreaterThanOrEqual(5);
        expect(result.palette.primary.length).toBeGreaterThan(0);
        expect(result.palette.secondary.length).toBeGreaterThan(0);
      });
    });
  });
});