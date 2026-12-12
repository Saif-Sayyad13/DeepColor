import { describe, it, expect } from 'vitest';
import { OTP_CONFIG } from '@/lib/constants';

describe('OTP Config (Legacy)', () => {
  it('should have correct configuration values', () => {
    expect(OTP_CONFIG.expiryMinutes).toBe(5);
    expect(OTP_CONFIG.resendCooldownSeconds).toBe(30);
    expect(OTP_CONFIG.maxAttempts).toBe(5);
    expect(OTP_CONFIG.lockoutMinutes).toBe(15);
    expect(OTP_CONFIG.DEMO_OTP_ENABLED).toBe(true);
  });
});