import { describe, it, expect, vi, beforeEach } from 'vitest';
import { validateName, validateEmail, validatePhone, normalizePhone, formatPhoneDisplay } from '@/hooks/use-profile';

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

  describe('validatePhone', () => {
    it('should accept valid Indian mobile numbers', () => {
      expect(validatePhone('9876543210')).toEqual({ valid: true, normalized: '9876543210' });
      expect(validatePhone('+91 98765 43210')).toEqual({ valid: true, normalized: '9876543210' });
      expect(validatePhone('09876543210')).toEqual({ valid: true, normalized: '9876543210' });
      expect(validatePhone('98765 43210')).toEqual({ valid: true, normalized: '9876543210' });
    });

    it('should reject invalid phone numbers', () => {
      expect(validatePhone('1234567890')).toEqual({ valid: false, error: 'Mobile number must start with 6-9' });
      expect(validatePhone('987654321')).toEqual({ valid: false, error: 'Enter a valid 10-digit mobile number' });
      expect(validatePhone('98765432101')).toEqual({ valid: false, error: 'Enter a valid 10-digit mobile number' });
      expect(validatePhone('abcdefghij')).toEqual({ valid: false, error: 'Enter a valid 10-digit mobile number' });
    });
  });

  describe('normalizePhone', () => {
    it('should normalize various formats', () => {
      expect(normalizePhone('+91 98765 43210')).toBe('9876543210');
      expect(normalizePhone('09876543210')).toBe('9876543210');
      expect(normalizePhone('98765 43210')).toBe('9876543210');
      expect(normalizePhone('9876543210')).toBe('9876543210');
    });
  });

  describe('formatPhoneDisplay', () => {
    it('should format for display', () => {
      expect(formatPhoneDisplay('9876543210')).toBe('+91 98765 43210');
      expect(formatPhoneDisplay('+91 98765 43210')).toBe('+91 98765 43210');
    });
  });
});