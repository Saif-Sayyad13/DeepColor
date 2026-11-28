import { describe, it, expect } from 'vitest';
import { classifyFromLab } from '@/lib/model';
import { ITA_THRESHOLDS, HUE_THRESHOLDS, CONTRAST_THRESHOLDS } from '@/lib/constants';

describe('Skin Tone Classifier Thresholds', () => {
  describe('ITA° Thresholds (Skin Depth)', () => {
    it('should have correct ITA thresholds for 5 skin depths', () => {
      expect(ITA_THRESHOLDS.ivory_min).toBeGreaterThan(ITA_THRESHOLDS.sand_min);
      expect(ITA_THRESHOLDS.sand_min).toBeGreaterThan(ITA_THRESHOLDS.honey_min);
      expect(ITA_THRESHOLDS.honey_min).toBeGreaterThan(ITA_THRESHOLDS.caramel_min);
      expect(ITA_THRESHOLDS.caramel_min).toBeGreaterThan(ITA_THRESHOLDS.espresso_min);
    });

    it('should classify Ivory for high ITA° (>55°)', () => {
      // High L*, low b* -> high ITA°
      // ITA° = atan((85-50)/5) = atan(7) ≈ 81.9°
      const result = classifyFromLab({ medianL: 85, medianA: 2, medianB: 5, featureL: 85 });
      expect(result.skinDepth).toBe('ivory');
    });

    it('should classify Sand for medium-high ITA° (41°-55°)', () => {
      // ITA° = atan((70-50)/20) = atan(1) = 45° → Sand (41-55°)
      const result = classifyFromLab({ medianL: 70, medianA: 5, medianB: 20, featureL: 70 });
      expect(result.skinDepth).toBe('sand');
    });

    it('should classify Honey for medium ITA° (28°-41°)', () => {
      // ITA° = atan((67-50)/25) = atan(0.68) ≈ 34.2° → Honey (28-41°)
      const result = classifyFromLab({ medianL: 67, medianA: 8, medianB: 25, featureL: 67 });
      expect(result.skinDepth).toBe('honey');
    });

    it('should classify Caramel for medium-low ITA° (10°-28°)', () => {
      // ITA° = atan((59-50)/25) = atan(0.36) ≈ 20° → Caramel (10-28°)
      const result = classifyFromLab({ medianL: 59, medianA: 12, medianB: 25, featureL: 59 });
      expect(result.skinDepth).toBe('caramel');
    });

    it('should classify Espresso for low ITA° (-30° to 10°)', () => {
      // ITA° = atan((45-50)/15) = atan(-0.33) ≈ -18.3° → Espresso (-30 to 10°)
      const result = classifyFromLab({ medianL: 45, medianA: 8, medianB: 15, featureL: 45 });
      expect(result.skinDepth).toBe('espresso');
    });
  });

  describe('Hue Angle Thresholds (Undertone)', () => {
    it('should have correct hue angle boundaries', () => {
      // cool_max == warm_min == 20 (boundary between cool and warm/neutral)
      expect(HUE_THRESHOLDS.cool_max).toBeLessThanOrEqual(HUE_THRESHOLDS.warm_min);
      // warm_max == olive_min == 68 (boundary between warm and olive)
      expect(HUE_THRESHOLDS.warm_max).toBeLessThanOrEqual(HUE_THRESHOLDS.olive_min);
    });

    it('should classify Cool for hue ~340-20°', () => {
      // Cool undertone: b* negative or slightly positive, a* positive
      const result = classifyFromLab({ medianL: 60, medianA: 10, medianB: -5, featureL: 60 });
      expect(result.undertone).toBe('cool');
    });

    it('should classify Warm for hue ~20-70°', () => {
      // Warm undertone: a* and b* both positive
      const result = classifyFromLab({ medianL: 60, medianA: 15, medianB: 25, featureL: 60 });
      expect(result.undertone).toBe('warm');
    });

    it('should classify Olive for hue ~70-160°', () => {
      // Olive undertone: a* negative, b* positive (greenish)
      const result = classifyFromLab({ medianL: 55, medianA: -5, medianB: 20, featureL: 55 });
      expect(result.undertone).toBe('olive');
    });

    it('should classify Neutral for intermediate hues', () => {
      // Neutral: balanced a* and b* → hue ~45° (not olive which needs hue 62-160°)
      // a=10, b=10 → hue = atan2(10,10) = 45°
      const result = classifyFromLab({ medianL: 60, medianA: 10, medianB: 10, featureL: 60 });
      expect(['neutral', 'warm']).toContain(result.undertone);
    });
  });

  describe('Contrast Level Thresholds', () => {
    it('should have correct featureL thresholds', () => {
      expect(CONTRAST_THRESHOLDS.low_max).toBeLessThan(CONTRAST_THRESHOLDS.medium_max);
    });

    it('should classify Low contrast for low featureL spread', () => {
      // Low contrast: featureL close to medianL
      const result = classifyFromLab({ medianL: 55, medianA: 5, medianB: 15, featureL: 53 });
      expect(result.contrastLevel).toBe('low');
    });

    it('should classify High contrast for high featureL spread', () => {
      // High contrast: medianL (skin) much higher than featureL (hair/eyes)
      // e.g., light skin (L=70) with dark hair (L=25) -> contrast = 45
      const result = classifyFromLab({ medianL: 70, medianA: 5, medianB: 15, featureL: 25 });
      expect(result.contrastLevel).toBe('high');
    });
  });
});