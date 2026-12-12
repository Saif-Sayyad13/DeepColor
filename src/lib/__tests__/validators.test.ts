import { describe, it, expect } from 'vitest';
import { validateName, validateEmail } from '@/hooks/use-profile';

describe('Validators', () => {
  describe('validateName', () => {
    it('should accept valid names', () => {
      expect(validateName('John Doe')).toEqual({ valid: true });
      expect(validateName('Aarav')).toEqual({ valid: true });
      expect(validateName('Ananya Sharma')).toEqual({ valid: true });
      expect(validateName('José María')).toEqual({ valid: true });
    });

    it('should reject names that are too short', () => {
      expect(validateName('A')).toEqual({ valid: false, error: 'Name must be at least 2 characters' });
      expect(validateName('')).toEqual({ valid: false, error: 'Name must be at least 2 characters' });
    });

    it('should reject names that are too long', () => {
      expect(validateName('A'.repeat(51))).toEqual({ valid: false, error: 'Name must be at most 50 characters' });
    });

    it('should reject names with invalid characters', () => {
      expect(validateName('John123')).toEqual({ valid: false, error: 'Name can only contain letters and spaces' });
      expect(validateName('John@Doe')).toEqual({ valid: false, error: 'Name can only contain letters and spaces' });
    });

    it('should trim and normalize whitespace', () => {
      expect(validateName('  John   Doe  ')).toEqual({ valid: true });
    });
  });

  describe('validateEmail', () => {
    it('should accept valid emails', () => {
      expect(validateEmail('test@example.com')).toEqual({ valid: true });
      expect(validateEmail('aarav@deepcolor.app')).toEqual({ valid: true });
      expect(validateEmail('ananya.sharma@gmail.com')).toEqual({ valid: true });
    });

    it('should reject invalid emails', () => {
      expect(validateEmail('invalid')).toEqual({ valid: false, error: 'Enter a valid email address' });
      expect(validateEmail('test@')).toEqual({ valid: false, error: 'Enter a valid email address' });
      expect(validateEmail('@example.com')).toEqual({ valid: false, error: 'Enter a valid email address' });
      expect(validateEmail('test@.com')).toEqual({ valid: false, error: 'Enter a valid email address' });
    });

    it('should reject emails that are too long', () => {
      expect(validateEmail('a'.repeat(250) + '@example.com')).toEqual({ valid: false, error: 'Email too long' });
    });

    it('should normalize to lowercase', () => {
      expect(validateEmail('TEST@EXAMPLE.COM')).toEqual({ valid: true });
    });
  });
});