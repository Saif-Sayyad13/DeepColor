import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { demoOtpProvider } from '@/hooks/use-profile';
import { OTP_CONFIG } from '@/lib/constants';

describe('Demo OTP Provider', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Clear any stored codes
    (demoOtpProvider as any).sentCodes.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should send a 6-digit code', async () => {
    await demoOtpProvider.send('9876543210');
    const codes = (demoOtpProvider as any).sentCodes;
    expect(codes.has('9876543210')).toBe(true);
    const record = codes.get('9876543210');
    expect(record.code).toMatch(/^\d{6}$/);
  });

  it('should verify a correct code', async () => {
    await demoOtpProvider.send('9876543210');
    const record = (demoOtpProvider as any).sentCodes.get('9876543210');
    const result = await demoOtpProvider.verify('9876543210', record.code);
    expect(result).toBe(true);
  });

  it('should reject an incorrect code', async () => {
    await demoOtpProvider.send('9876543210');
    const result = await demoOtpProvider.verify('9876543210', '000000');
    expect(result).toBe(false);
  });

  it('should reject code after expiry', async () => {
    await demoOtpProvider.send('9876543210');
    vi.advanceTimersByTime(OTP_CONFIG.expiryMinutes * 60 * 1000 + 1000);
    const record = (demoOtpProvider as any).sentCodes.get('9876543210');
    const result = await demoOtpProvider.verify('9876543210', record.code);
    expect(result).toBe(false);
  });

  it('should delete code after successful verification', async () => {
    await demoOtpProvider.send('9876543210');
    const record = (demoOtpProvider as any).sentCodes.get('9876543210');
    await demoOtpProvider.verify('9876543210', record.code);
    expect((demoOtpProvider as any).sentCodes.has('9876543210')).toBe(false);
  });

  it('should dispatch custom event on send', async () => {
    const eventSpy = vi.fn();
    window.addEventListener('deepcolor:otp-sent', eventSpy);
    await demoOtpProvider.send('9876543210');
    expect(eventSpy).toHaveBeenCalledWith(expect.objectContaining({
      detail: expect.objectContaining({
        phone: '9876543210',
        code: expect.stringMatching(/^\d{6}$/),
      }),
    }));
    window.removeEventListener('deepcolor:otp-sent', eventSpy);
  });
});

describe('OTP Config', () => {
  it('should have correct configuration values', () => {
    expect(OTP_CONFIG.expiryMinutes).toBe(5);
    expect(OTP_CONFIG.resendCooldownSeconds).toBe(30);
    expect(OTP_CONFIG.maxAttempts).toBe(3);
    expect(OTP_CONFIG.lockoutMinutes).toBe(15);
    expect(OTP_CONFIG.DEMO_OTP_ENABLED).toBe(true);
  });
});