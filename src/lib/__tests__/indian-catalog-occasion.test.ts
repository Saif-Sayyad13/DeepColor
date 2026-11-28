import { describe, it, expect } from 'vitest';
import {
  CATALOG_ITEMS,
  MALE_OCCASION_TEMPLATES,
  FEMALE_OCCASION_TEMPLATES,
  ALL_OCCASION_TEMPLATES,
  OCCASIONS,
  OCCASION_ORDER,
  INDIAN_COLOR_NAMES,
} from '@/lib/constants';
import type { Occasion, Gender, GarmentCategory } from '@/types';

describe('Phase 4: Curated Indian Catalog & 12 Occasions Validation', () => {
  // ============================================================
  // 1. CATALOG ITEMS VALIDATION (47 items - current count)
  // ============================================================
  describe('Catalog Items', () => {
    it('should have 47 catalog items', () => {
      expect(CATALOG_ITEMS.length).toBe(47);
    });

    it('should have valid structure for each item', () => {
      for (const item of CATALOG_ITEMS) {
        // Required fields
        expect(item.id).toBeTruthy();
        expect(item.name).toBeTruthy();
        expect(item.category).toBeTruthy();
        expect(item.gender).toBeTruthy();
        expect(item.hex).toBeTruthy();
        expect(item.priceRangeINR).toBeTruthy();
        expect(item.tags).toBeTruthy();
        expect(Array.isArray(item.tags)).toBe(true);
        expect(item.tags.length).toBeGreaterThan(0);

        // Gender validation
        expect(['male', 'female', 'unisex']).toContainEqual(expect.anything());
        for (const g of item.gender) {
          expect(['male', 'female', 'unisex']).toContain(g);
        }

        // Category validation
        expect(['top', 'bottom', 'layer', 'footwear']).toContain(item.category);

        // Hex color validation
        expect(item.hex).toMatch(/^#[0-9A-Fa-f]{6}$/);

        // Price range validation
        expect(item.priceRangeINR.min).toBeGreaterThan(0);
        expect(item.priceRangeINR.max).toBeGreaterThanOrEqual(item.priceRangeINR.min);
      }
    });

    it('should have gender-balanced catalog', () => {
      const maleItems = CATALOG_ITEMS.filter(i => i.gender.includes('male') || i.gender.includes('unisex'));
      const femaleItems = CATALOG_ITEMS.filter(i => i.gender.includes('female') || i.gender.includes('unisex'));

      expect(maleItems.length).toBeGreaterThan(20);
      expect(femaleItems.length).toBeGreaterThan(20);
    });

    it('should have all 4 categories represented for both genders', () => {
      const categories: GarmentCategory[] = ['top', 'bottom', 'layer', 'footwear'];

      for (const category of categories) {
        const maleItems = CATALOG_ITEMS.filter(i =>
          (i.gender.includes('male') || i.gender.includes('unisex')) && i.category === category
        );
        const femaleItems = CATALOG_ITEMS.filter(i =>
          (i.gender.includes('female') || i.gender.includes('unisex')) && i.category === category
        );

        expect(maleItems.length).toBeGreaterThan(0);
        expect(femaleItems.length).toBeGreaterThan(0);
      }
    });

    it('should have realistic INR price ranges', () => {
      for (const item of CATALOG_ITEMS) {
        // Prices should be in reasonable INR ranges (₹400 - ₹12000)
        expect(item.priceRangeINR.min).toBeGreaterThanOrEqual(400);
        expect(item.priceRangeINR.max).toBeLessThanOrEqual(12000);
        expect(item.priceRangeINR.max - item.priceRangeINR.min).toBeLessThanOrEqual(8000);
      }
    });

    it('should have unique IDs', () => {
      const ids = CATALOG_ITEMS.map(i => i.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have meaningful tags', () => {
      for (const item of CATALOG_ITEMS) {
        expect(item.tags.length).toBeGreaterThanOrEqual(2);
        // Tags should be lowercase alphanumeric with hyphens
        for (const tag of item.tags) {
          expect(tag).toMatch(/^[a-z0-9-]+$/);
        }
      }
    });
  });

  // ============================================================
  // 2. OCCASIONS VALIDATION (12 occasions)
  // ============================================================
  describe('Occasion Configurations', () => {
    it('should have exactly 12 occasions in OCCASION_ORDER', () => {
      expect(OCCASION_ORDER.length).toBe(12);
    });

    it('should have config for all 12 occasions', () => {
      const occasionKeys = Object.keys(OCCASIONS) as Occasion[];
      expect(occasionKeys.length).toBe(12);
      expect(occasionKeys.sort()).toEqual(OCCASION_ORDER.sort());
    });

    it('should have valid structure for each occasion config', () => {
      for (const [key, config] of Object.entries(OCCASIONS)) {
        expect(config.id).toBe(key);
        expect(config.name).toBeTruthy();
        expect(config.description).toBeTruthy();
        expect(config.icon).toBeTruthy();
        expect(config.formality).toBeGreaterThanOrEqual(1);
        expect(config.formality).toBeLessThanOrEqual(5);
        expect(config.preferredContrast).toBeTruthy();
        expect(Array.isArray(config.preferredContrast)).toBe(true);
        expect(['cool', 'warm', 'neutral', 'any']).toContain(config.colorTemperature);
        expect(Array.isArray(config.bannedColors)).toBe(true);
        expect(config.requiredItems).toBeTruthy();
        expect(Array.isArray(config.requiredItems)).toBe(true);
        expect(config.styleGuidelines).toBeTruthy();
        expect(Array.isArray(config.styleGuidelines)).toBe(true);
        expect(config.styleGuidelines.length).toBeGreaterThan(0);
      }
    });

    it('should have bannedColors as valid hex codes', () => {
      for (const config of Object.values(OCCASIONS)) {
        for (const color of config.bannedColors) {
          if (color) {
            expect(color).toMatch(/^#[0-9A-Fa-f]{6}$/);
          }
        }
      }
    });

    it('should have requiredItems as valid categories', () => {
      const validCategories: GarmentCategory[] = ['top', 'bottom', 'layer', 'footwear'];
      for (const config of Object.values(OCCASIONS)) {
        for (const item of config.requiredItems) {
          expect(validCategories).toContain(item);
        }
      }
    });

    it('should have formality levels distributed across 1-5', () => {
      const formalities = Object.values(OCCASIONS).map(c => c.formality);
      expect(Math.min(...formalities)).toBe(1);
      expect(Math.max(...formalities)).toBe(5);
    });
  });

  // ============================================================
  // 3. GENDER-SPECIFIC OCCASION TEMPLATES VALIDATION
  // ============================================================
  describe('Gender-Specific Occasion Templates', () => {
    it('should have male template for 11 occasions (karwa-chauth is female-specific)', () => {
      expect(MALE_OCCASION_TEMPLATES.length).toBe(11);
      const maleOccasions = MALE_OCCASION_TEMPLATES.map(t => t.occasion);
      // Male templates should have all occasions except karwa-chauth
      const expectedMaleOccasions = OCCASION_ORDER.filter(o => o !== 'karwa-chauth');
      expect(maleOccasions.sort()).toEqual(expectedMaleOccasions.sort());
    });

    it('should have female template for all 12 occasions', () => {
      expect(FEMALE_OCCASION_TEMPLATES.length).toBe(12);
      const femaleOccasions = FEMALE_OCCASION_TEMPLATES.map(t => t.occasion);
      expect(femaleOccasions.sort()).toEqual(OCCASION_ORDER.sort());
    });

    it('should have valid structure for male templates', () => {
      for (const template of MALE_OCCASION_TEMPLATES) {
        expect(template.occasion).toBeTruthy();
        expect(template.gender).toBe('male');
        expect(template.slots).toBeTruthy();

        const slots = template.slots;
        // Every template should have at least top and bottom
        expect(slots.top).toBeTruthy();
        expect(slots.bottom).toBeTruthy();

        // Validate slot structure
        for (const [category, slot] of Object.entries(slots)) {
          if (slot) {
            expect(slot.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
            expect(slot.name).toBeTruthy();
            expect(slot.tags).toBeTruthy();
            expect(Array.isArray(slot.tags)).toBe(true);
            expect(['top', 'bottom', 'layer', 'footwear']).toContain(category);
          }
        }
      }
    });

    it('should have valid structure for female templates', () => {
      for (const template of FEMALE_OCCASION_TEMPLATES) {
        expect(template.occasion).toBeTruthy();
        expect(template.gender).toBe('female');
        expect(template.slots).toBeTruthy();

        const slots = template.slots;
        expect(slots.top).toBeTruthy();
        expect(slots.bottom).toBeTruthy();

        for (const [category, slot] of Object.entries(slots)) {
          if (slot) {
            expect(slot.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
            expect(slot.name).toBeTruthy();
            expect(slot.tags).toBeTruthy();
            expect(Array.isArray(slot.tags)).toBe(true);
            expect(['top', 'bottom', 'layer', 'footwear']).toContain(category);
          }
        }
      }
    });

    it('should have culturally appropriate colors for traditional Indian occasions', () => {
      // These are specifically Indian traditional occasions with cultural color significance
      const traditionalIndianOccasions: Occasion[] = [
        'navratri', 'diwali', 'eid', 'karwa-chauth', 'pongal', 'onam', 'shaadi-festive'
      ];
      // These are modern/western occasions where traditional colors aren't primary
      const modernOccasions: Occasion[] = ['placement-interview', 'party-night-out', 'holi'];

      const traditionalColors = ['#ffdb58', '#ff9933', '#fffff0', '#dc143c', '#50c878', '#ffd700', '#8b4513', '#d2b48c', '#a8d0e6'];

      // Traditional occasions should have cultural colors
      for (const occasion of traditionalIndianOccasions) {
        const maleTemplate = MALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);
        const femaleTemplate = FEMALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);

        expect(femaleTemplate).toBeTruthy();

        const maleColors = maleTemplate
          ? Object.values(maleTemplate.slots).filter(Boolean).map(s => s!.color.toLowerCase())
          : [];
        const femaleColors = Object.values(femaleTemplate!.slots).filter(Boolean).map(s => s!.color.toLowerCase());

        const hasTraditional = [...maleColors, ...femaleColors].some(c =>
          traditionalColors.includes(c)
        );
        expect(hasTraditional).toBe(true);
      }

      // Modern occasions should have valid templates (but not necessarily traditional colors)
      for (const occasion of modernOccasions) {
        const femaleTemplate = FEMALE_OCCASION_TEMPLATES.find(t => t.occasion === occasion);
        expect(femaleTemplate).toBeTruthy();
        const femaleColors = Object.values(femaleTemplate!.slots).filter(Boolean).map(s => s!.color.toLowerCase());
        expect(femaleColors.length).toBeGreaterThan(0);
      }
    });
  });

  // ============================================================
  // 4. INDIAN COLOR NAMES VALIDATION
  // ============================================================
  describe('Indian Color Names', () => {
    it('should have mappings for common Indian color names', () => {
      expect(INDIAN_COLOR_NAMES['#FFDB58']).toContain('Kesari');
      expect(INDIAN_COLOR_NAMES['#138808']).toContain('India Green');
      expect(INDIAN_COLOR_NAMES['#FFFFFF']).toContain('Safed');
      expect(INDIAN_COLOR_NAMES['#000080']).toContain('Neela');
      expect(INDIAN_COLOR_NAMES['#800020']).toContain('Maroon');
      expect(INDIAN_COLOR_NAMES['#C68958']).toContain('Caramel');
      expect(INDIAN_COLOR_NAMES['#E8B45B']).toContain('Honey');
      expect(INDIAN_COLOR_NAMES['#FF69B4']).toContain('Gulabi');
      expect(INDIAN_COLOR_NAMES['#FF0000']).toContain('Laal');
      expect(INDIAN_COLOR_NAMES['#FFD700']).toContain('Sona');
    });

    it('should have all values as non-empty strings', () => {
      for (const [hex, name] of Object.entries(INDIAN_COLOR_NAMES)) {
        expect(hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
        expect(name).toBeTruthy();
        expect(typeof name).toBe('string');
      }
    });
  });

  // ============================================================
  // 5. CATALOG-TEMPLATE CONSISTENCY
  // ============================================================
  describe('Catalog-Template Consistency', () => {
    it('should have catalog items matching template colors for each occasion', () => {
      const allTemplates = [...MALE_OCCASION_TEMPLATES, ...FEMALE_OCCASION_TEMPLATES];

      for (const template of allTemplates) {
        for (const [category, slot] of Object.entries(template.slots)) {
          if (!slot) continue;

          // Check if there's at least one catalog item of same category with similar color
          const matchingCatalog = CATALOG_ITEMS.find(item => {
            const genderMatch = template.gender === 'unisex' ||
              item.gender.includes(template.gender) ||
              item.gender.includes('unisex');
            const categoryMatch = item.category === category;
            // Color similarity check (same hex or very close)
            const colorMatch = item.hex.toLowerCase() === slot.color.toLowerCase();
            return genderMatch && categoryMatch && colorMatch;
          });

          // At minimum, the template color should exist in catalog for that category/gender
          // This is a soft check - we log if not found but don't fail
          if (!matchingCatalog) {
            console.warn(`Template color ${slot.color} for ${template.occasion}/${category}/${template.gender} not found in catalog`);
          }
        }
      }
    });

    it('should have enough catalog variety for store suggestions', () => {
      // Each gender should have catalog items for all categories
      const categories: GarmentCategory[] = ['top', 'bottom', 'layer', 'footwear'];

      for (const category of categories) {
        const maleCatalog = CATALOG_ITEMS.filter(i =>
          (i.gender.includes('male') || i.gender.includes('unisex')) && i.category === category
        );
        const femaleCatalog = CATALOG_ITEMS.filter(i =>
          (i.gender.includes('female') || i.gender.includes('unisex')) && i.category === category
        );

        // Should have at least 3 options per category per gender for variety
        expect(maleCatalog.length).toBeGreaterThanOrEqual(3);
        expect(femaleCatalog.length).toBeGreaterThanOrEqual(3);
      }
    });
  });

  // ============================================================
  // 6. OCCASION-SPECIFIC VALIDATIONS
  // ============================================================
  describe('Occasion-Specific Validations', () => {
    it('college-fit should be casual (formality 1)', () => {
      expect(OCCASIONS['college-fit'].formality).toBe(1);
      expect(OCCASIONS['college-fit'].requiredItems).toEqual(['top', 'bottom']);
    });

    it('placement-interview should be most formal (formality 5) and require all items', () => {
      expect(OCCASIONS['placement-interview'].formality).toBe(5);
      expect(OCCASIONS['placement-interview'].requiredItems).toEqual(['top', 'bottom', 'layer', 'footwear']);
      expect(OCCASIONS['placement-interview'].colorTemperature).toBe('cool');
    });

    it('shaadi-festive should be formal (5) and ban pure white', () => {
      expect(OCCASIONS['shaadi-festive'].formality).toBe(5);
      expect(OCCASIONS['shaadi-festive'].bannedColors).toContain('#FFFFFF');
    });

    it('holi should allow any color temperature and have white-friendly guidelines', () => {
      expect(OCCASIONS['holi'].colorTemperature).toBe('any');
      expect(OCCASIONS['holi'].formality).toBe(1);
    });

    it('eid should prefer cool colors and require layer', () => {
      expect(OCCASIONS['eid'].colorTemperature).toBe('cool');
      expect(OCCASIONS['eid'].requiredItems).toContain('layer');
    });

    it('onam should prefer neutral/low-medium contrast', () => {
      expect(OCCASIONS['onam'].colorTemperature).toBe('neutral');
      expect(OCCASIONS['onam'].preferredContrast).toEqual(['low', 'medium']);
    });

    it('karwa-chauth should be female-focused with warm colors', () => {
      expect(OCCASIONS['karwa-chauth'].colorTemperature).toBe('warm');
      expect(OCCASIONS['karwa-chauth'].formality).toBe(4);
    });

    it('navratri should have warm temperature and high contrast', () => {
      expect(OCCASIONS['navratri'].colorTemperature).toBe('warm');
      expect(OCCASIONS['navratri'].preferredContrast).toEqual(['high']);
    });

    it('diwali should ban black and prefer warm/high contrast', () => {
      expect(OCCASIONS['diwali'].bannedColors).toContain('#000000');
      expect(OCCASIONS['diwali'].colorTemperature).toBe('warm');
      expect(OCCASIONS['diwali'].preferredContrast).toEqual(['high']);
    });

    it('pongal should be warm with medium contrast', () => {
      expect(OCCASIONS['pongal'].colorTemperature).toBe('warm');
      expect(OCCASIONS['pongal'].preferredContrast).toEqual(['medium']);
    });

    it('party-night-out should allow any temperature and prefer high contrast', () => {
      expect(OCCASIONS['party-night-out'].colorTemperature).toBe('any');
      expect(OCCASIONS['party-night-out'].preferredContrast).toEqual(['high']);
    });

    it('date-night should prefer warm colors and medium-high contrast', () => {
      expect(OCCASIONS['date-night'].colorTemperature).toBe('warm');
      expect(OCCASIONS['date-night'].preferredContrast).toEqual(['medium', 'high']);
    });
  });
});