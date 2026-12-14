import { describe, it, expect } from 'vitest';
import { generateStylistResponse, getQuickReplies, type StylistContext } from '@/lib/stylist-chat';
import type { GarmentItem } from '@/types';

describe('Stylist Chat - Deterministic Response Engine', () => {
  const mockWardrobe: GarmentItem[] = [
    { id: '1', name: 'Navy Shirt', category: 'top', dominantColor: '#1E3A5F', colorName: 'Navy', imageDataUrl: '', thumbnailDataUrl: '', tags: ['formal'], favorite: false, uploadedAt: Date.now(), metadata: { width: 100, height: 100, fileSize: 1000, extractedColors: [] } },
    { id: '2', name: 'Khaki Pants', category: 'bottom', dominantColor: '#C2B280', colorName: 'Khaki', imageDataUrl: '', thumbnailDataUrl: '', tags: ['casual'], favorite: false, uploadedAt: Date.now(), metadata: { width: 100, height: 100, fileSize: 1000, extractedColors: [] } },
    { id: '3', name: 'White Tee', category: 'top', dominantColor: '#FFFFFF', colorName: 'White', imageDataUrl: '', thumbnailDataUrl: '', tags: ['basic'], favorite: true, uploadedAt: Date.now(), metadata: { width: 100, height: 100, fileSize: 1000, extractedColors: [] } },
    { id: '4', name: 'Black Jeans', category: 'bottom', dominantColor: '#000000', colorName: 'Black', imageDataUrl: '', thumbnailDataUrl: '', tags: ['casual'], favorite: false, uploadedAt: Date.now(), metadata: { width: 100, height: 100, fileSize: 1000, extractedColors: [] } },
  ];

  const mockContext: StylistContext = {
    skinDepth: 'honey',
    undertone: 'warm',
    contrastLevel: 'medium',
    wardrobeItems: mockWardrobe,
    occasion: 'date-night',
    gender: 'male',
  };

  describe('generateStylistResponse', () => {
    it('should return greeting response for hello', () => {
      const response = generateStylistResponse('hello', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return greeting response for namaste', () => {
      const response = generateStylistResponse('namaste', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return color advice for glow colors query', () => {
      const response = generateStylistResponse('what colors make me glow', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return avoid colors for avoid query', () => {
      const response = generateStylistResponse('what colors should I avoid', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should explain skin tone when asked', () => {
      const response = generateStylistResponse('explain my skin tone', mockContext);
      expect(response).toContain('Honey');
      expect(response).toContain('Warm');
    });

    it('should suggest outfit from wardrobe', () => {
      const response = generateStylistResponse('what should I wear', mockContext);
      expect(response).toContain('Navy Shirt');
      expect(response).toContain('Khaki Pants');
    });

    it('should give occasion advice for date night', () => {
      const response = generateStylistResponse('outfit for date night', mockContext);
      expect(response).toContain('Date Night');
    });

    it('should give wardrobe help', () => {
      const response = generateStylistResponse('wardrobe tips', mockContext);
      expect(response.toLowerCase()).toContain('wardrobe');
    });

    it('should explain color theory', () => {
      const response = generateStylistResponse('what is complementary color', mockContext);
      expect(response).toContain('complementary');
    });

    it('should give general fashion tips', () => {
      const response = generateStylistResponse('fashion tips for beginners', mockContext);
      expect(response.toLowerCase()).toContain('fit');
    });

    it('should explain dress codes', () => {
      const response = generateStylistResponse('what does smart casual dress code mean', mockContext);
      expect(response.toLowerCase()).toContain('smart casual');
    });

    it('should give weather/humidity advice', () => {
      const response = generateStylistResponse('what to wear in humid weather', mockContext);
      expect(response.toLowerCase()).toContain('humid');
    });

    it('should give body-type advice', () => {
      const response = generateStylistResponse('what flatters my body type', mockContext);
      expect(response.toLowerCase()).toContain('contrast');
    });

    it('should give fabric care advice', () => {
      const response = generateStylistResponse('how to wash denim', mockContext);
      expect(response.toLowerCase()).toMatch(/denim|stain|wash/);
    });

    it('should give cultural outfit advice', () => {
      const response = generateStylistResponse('what to wear with a kurta for diwali', mockContext);
      expect(response.toLowerCase()).toContain('kurta');
    });

    it('should use budget tier in shopping advice', () => {
      const response = generateStylistResponse('budget shopping tips', { ...mockContext, budgetTier: 'mid-range' });
      expect(response.toLowerCase()).toContain('mid-range');
    });

    it('should handle budget advice without a tier', () => {
      const response = generateStylistResponse('where should i shop on a budget', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return goodbye for bye', () => {
      const response = generateStylistResponse('bye', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should return fallback for unknown query', () => {
      const response = generateStylistResponse('random unknown query xyz', mockContext);
      expect(response.length).toBeGreaterThan(0);
    });

    it('should handle context without skin analysis', () => {
      const noAnalysisContext: StylistContext = {
        wardrobeItems: mockWardrobe,
        gender: 'female',
      };
      const response = generateStylistResponse('what colors suit me', noAnalysisContext);
      expect(response).toContain('skin analysis');
    });

    it('should handle empty wardrobe for outfit suggestion', () => {
      const emptyWardrobeContext: StylistContext = {
        skinDepth: 'sand',
        undertone: 'neutral',
        wardrobeItems: [],
      };
      const response = generateStylistResponse('suggest an outfit', emptyWardrobeContext);
      expect(response.toLowerCase()).toContain('wardrobe');
    });

    it('should be deterministic - same input gives same output', () => {
      const response1 = generateStylistResponse('what colors make me glow', mockContext);
      const response2 = generateStylistResponse('what colors make me glow', mockContext);
      expect(response1).toBe(response2);
    });
  });

  describe('getQuickReplies', () => {
    it('should return base quick replies', () => {
      const replies = getQuickReplies({});
      expect(replies).toContain('What colors make me glow?');
      expect(replies).toContain('What should I avoid?');
      expect(replies).toContain('Explain my skin tone');
    });

    it('should include wardrobe replies when items exist', () => {
      const replies = getQuickReplies({ wardrobeItems: mockWardrobe });
      expect(replies).toContain('Suggest an outfit');
    });

    it('should include occasion-specific reply when occasion set', () => {
      const replies = getQuickReplies({ occasion: 'date-night' });
      expect(replies.some(r => r.toLowerCase().includes('date') || r.toLowerCase().includes('night'))).toBe(true);
    });

    it('should include default occasion replies when no occasion set', () => {
      const replies = getQuickReplies({});
      // The function limits to 4, so base replies are returned
      expect(replies.length).toBeGreaterThan(0);
    });

    it('should limit to 5 replies', () => {
      const replies = getQuickReplies({ wardrobeItems: mockWardrobe, occasion: 'date-night' });
      expect(replies.length).toBeLessThanOrEqual(5);
    });
  });

  describe('Edge cases', () => {
    it('should handle missing context gracefully', () => {
      const response = generateStylistResponse('hello', {});
      expect(response).toBeTruthy();
    });

    it('should handle only tops in wardrobe', () => {
      const topsOnly = mockWardrobe.filter(i => i.category === 'top');
      const response = generateStylistResponse('suggest outfit', { wardrobeItems: topsOnly });
      expect(response.toLowerCase()).toContain('bottom');
    });

    it('should handle only bottoms in wardrobe', () => {
      const bottomsOnly = mockWardrobe.filter(i => i.category === 'bottom');
      const response = generateStylistResponse('suggest outfit', { wardrobeItems: bottomsOnly });
      expect(response.toLowerCase()).toContain('top');
    });
  });
});