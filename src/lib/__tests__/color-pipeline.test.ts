import { describe, it, expect } from 'vitest';
import { rgbToLab, deltaE2000 } from '@/lib/garment-color';
import { classifyFromLab } from '@/lib/model';
import { ITA_THRESHOLDS, HUE_THRESHOLDS, CONTRAST_THRESHOLDS } from '@/lib/constants';

describe('Color Pipeline', () => {
  describe('RGB to LAB conversion', () => {
    it('should convert white to L=100, a=0, b=0', () => {
      const lab = rgbToLab(255, 255, 255);
      expect(lab.L).toBeCloseTo(100, 0);
      expect(lab.a).toBeCloseTo(0, 0);
      expect(lab.b).toBeCloseTo(0, 0);
    });

    it('should convert black to L=0, a=0, b=0', () => {
      const lab = rgbToLab(0, 0, 0);
      expect(lab.L).toBeCloseTo(0, 0);
      expect(lab.a).toBeCloseTo(0, 0);
      expect(lab.b).toBeCloseTo(0, 0);
    });

    it('should convert red to positive a*', () => {
      const lab = rgbToLab(255, 0, 0);
      expect(lab.L).toBeGreaterThan(50);
      expect(lab.a).toBeGreaterThan(50);
      expect(lab.b).toBeGreaterThan(0);
    });

    it('should convert green to negative a*', () => {
      const lab = rgbToLab(0, 255, 0);
      expect(lab.L).toBeGreaterThan(80);
      expect(lab.a).toBeLessThan(-50);
      expect(lab.b).toBeGreaterThan(50);
    });

    it('should convert blue to negative b*', () => {
      const lab = rgbToLab(0, 0, 255);
      // Pure blue in D65 sRGB has L* ≈ 32, not < 30
      expect(lab.L).toBeCloseTo(32, 0);
      expect(lab.a).toBeGreaterThan(0);
      expect(lab.b).toBeLessThan(-50);
    });
  });

  describe('Delta E 2000', () => {
    it('should return 0 for identical colors', () => {
      const lab = { L: 50, a: 20, b: 30 };
      expect(deltaE2000(lab, lab)).toBe(0);
    });

    it('should return small value for similar colors', () => {
      const lab1 = { L: 50, a: 20, b: 30 };
      const lab2 = { L: 51, a: 21, b: 31 };
      const de = deltaE2000(lab1, lab2);
      expect(de).toBeGreaterThan(0);
      expect(de).toBeLessThan(5);
    });

    it('should return large value for very different colors', () => {
      const white = { L: 100, a: 0, b: 0 };
      const black = { L: 0, a: 0, b: 0 };
      const de = deltaE2000(white, black);
      expect(de).toBeGreaterThan(50);
    });
  });

  describe('End-to-end classification consistency', () => {
    it('should give consistent results for same LAB input', () => {
      const lab = { medianL: 65, medianA: 8, medianB: 25, featureL: 65 };
      const result1 = classifyFromLab(lab);
      const result2 = classifyFromLab(lab);
      expect(result1.skinDepth).toBe(result2.skinDepth);
      expect(result1.undertone).toBe(result2.undertone);
      expect(result1.contrastLevel).toBe(result2.contrastLevel);
    });

    it('should produce valid skin depth', () => {
      const validDepths = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];
      const lab = { medianL: 65, medianA: 8, medianB: 25, featureL: 65 };
      const result = classifyFromLab(lab);
      expect(validDepths).toContain(result.skinDepth);
    });

    it('should produce valid undertone', () => {
      const validUndertones = ['cool', 'warm', 'neutral', 'olive'];
      const lab = { medianL: 65, medianA: 8, medianB: 25, featureL: 65 };
      const result = classifyFromLab(lab);
      expect(validUndertones).toContain(result.undertone);
    });

    it('should produce valid contrast level', () => {
      const validContrasts = ['low', 'medium', 'high'];
      const lab = { medianL: 65, medianA: 8, medianB: 25, featureL: 65 };
      const result = classifyFromLab(lab);
      expect(validContrasts).toContain(result.contrastLevel);
    });

    it('should return confidence between 0 and 1', () => {
      const result = classifyFromLab({ medianL: 65, medianA: 8, medianB: 25, featureL: 65 });
      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });

    it('should return all depth scores summing to ~1', () => {
      const result = classifyFromLab({ medianL: 65, medianA: 8, medianB: 25, featureL: 65 });
      const sum = Object.values(result.scores.depth).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 1);
    });

    it('should return all undertone scores summing to ~1', () => {
      const result = classifyFromLab({ medianL: 65, medianA: 8, medianB: 25, featureL: 65 });
      const sum = Object.values(result.scores.undertone).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 1);
    });

    it('should return all contrast scores summing to ~1', () => {
      const result = classifyFromLab({ medianL: 65, medianA: 8, medianB: 25, featureL: 65 });
      const sum = Object.values(result.scores.contrast).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 1);
    });
  });

  describe('Constants availability', () => {
    it('should have ITA_THRESHOLDS defined', () => {
      expect(ITA_THRESHOLDS).toBeDefined();
      expect(typeof ITA_THRESHOLDS.ivory_min).toBe('number');
      expect(typeof ITA_THRESHOLDS.sand_min).toBe('number');
      expect(typeof ITA_THRESHOLDS.honey_min).toBe('number');
      expect(typeof ITA_THRESHOLDS.caramel_min).toBe('number');
      expect(typeof ITA_THRESHOLDS.espresso_min).toBe('number');
    });

    it('should have HUE_THRESHOLDS defined', () => {
      expect(HUE_THRESHOLDS).toBeDefined();
      expect(typeof HUE_THRESHOLDS.cool_max).toBe('number');
      expect(typeof HUE_THRESHOLDS.warm_min).toBe('number');
      expect(typeof HUE_THRESHOLDS.warm_max).toBe('number');
      expect(typeof HUE_THRESHOLDS.olive_min).toBe('number');
    });

    it('should have CONTRAST_THRESHOLDS defined', () => {
      expect(CONTRAST_THRESHOLDS).toBeDefined();
      expect(typeof CONTRAST_THRESHOLDS.low_max).toBe('number');
      expect(typeof CONTRAST_THRESHOLDS.medium_max).toBe('number');
    });
  });
});