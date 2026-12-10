'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { UserProfile, Gender, Language, OtpState } from '@/types';
import {
  getProfiles,
  getProfile,
  getActiveProfile,
  setActiveProfile,
  createProfile,
  updateProfile,
  deleteProfile,
  ensureDemoProfiles,
  exportAllData,
  deleteAllData,
} from '@/lib/storage';
import { OTP_CONFIG } from '@/lib/constants';
import { generateId } from '@/lib/utils';

// --- Demo OTP Provider ---
interface OtpRecord {
  code: string;
  expiresAt: number;
}

class DemoOtpProvider {
  private sentCodes = new Map<string, OtpRecord>();

  // Test helper to clear codes
  clearCodes(): void {
    this.sentCodes.clear();
  }

  // Test helper to get codes (for verification in tests)
  getCodes(): ReadonlyMap<string, OtpRecord> {
    return this.sentCodes;
  }

  async send(phone: string): Promise<void> {
    const code = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join('');
    const expiresAt = Date.now() + OTP_CONFIG.expiryMinutes * 60 * 1000;
    this.sentCodes.set(phone, { code, expiresAt });

    // Show in toast for testing
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('deepcolor:otp-sent', {
        detail: { phone, code, expiresAt },
      });
      window.dispatchEvent(event);
    }
  }

  async verify(phone: string, code: string): Promise<boolean> {
    const record = this.sentCodes.get(phone);
    if (!record) return false;
    if (Date.now() > record.expiresAt) {
      this.sentCodes.delete(phone);
      return false;
    }
    const valid = record.code === code;
    if (valid) this.sentCodes.delete(phone);
    return valid;
  }
}

export const demoOtpProvider = new DemoOtpProvider();

const OTP_PROVIDERS = {
  demo: demoOtpProvider,
} as const;

type OtpProviderKey = keyof typeof OTP_PROVIDERS;

function getOtpProvider(): typeof demoOtpProvider {
  if (OTP_CONFIG.DEMO_OTP_ENABLED) return OTP_PROVIDERS.demo;
  // Real provider would be swapped here
  return OTP_PROVIDERS.demo;
}

// --- Validators ---
export function validateName(name: string): { valid: boolean; error?: string } {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (trimmed.length < 2) return { valid: false, error: 'Name must be at least 2 characters' };
  if (trimmed.length > 50) return { valid: false, error: 'Name must be at most 50 characters' };
  if (!/^[\p{L}\p{M}\s]+$/u.test(trimmed)) {
    return { valid: false, error: 'Name can only contain letters and spaces' };
  }
  return { valid: true };
}

export function validateEmail(email: string): { valid: boolean; error?: string } {
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length > 254) return { valid: false, error: 'Email too long' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address' };
  }
  return { valid: true };
}

export function validatePhone(phone: string): { valid: boolean; error?: string; normalized?: string } {
  // Strip spaces, +91, leading 0
  const cleaned = phone.replace(/\s+/g, '').replace(/^\+91/, '').replace(/^0/, '');
  if (!/^\d{10}$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid 10-digit mobile number' };
  }
  if (!/^[6-9]/.test(cleaned)) {
    return { valid: false, error: 'Mobile number must start with 6-9' };
  }
  return { valid: true, normalized: cleaned };
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, '').replace(/^\+91/, '').replace(/^0/, '');
}

export function formatPhoneDisplay(phone: string): string {
  const cleaned = normalizePhone(phone);
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
}

// --- Hook ---
export function useProfile() {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfile, setActiveProfileState] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otpState, setOtpState] = useState<OtpState | null>(null);
  const [otpPhone, setOtpPhone] = useState<string>('');
  const initRef = useRef(false);

  // isHydrated is true when initial loading is complete
  const isHydrated = !loading;

  // Load profiles on mount
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const init = async () => {
      try {
        setLoading(true);
        await ensureDemoProfiles();
        const allProfiles = await getProfiles();
        setProfiles(allProfiles);

        const active = await getActiveProfile();
        if (active) {
          setActiveProfileState(active);
        } else if (allProfiles.length > 0) {
          await setActiveProfile(allProfiles[0].id);
          setActiveProfileState(allProfiles[0]);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load profiles');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  // Refresh profiles
  const refreshProfiles = useCallback(async () => {
    const allProfiles = await getProfiles();
    setProfiles(allProfiles);
    const active = await getActiveProfile();
    if (active) setActiveProfileState(active);
  }, []);

  // Switch profile
  const switchProfile = useCallback(async (profileId: string) => {
    try {
      await setActiveProfile(profileId);
      const profile = await getProfile(profileId);
      if (profile) setActiveProfileState(profile);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to switch profile');
      return false;
    }
  }, []);

  // Helper to get profile by email - defined before use in addProfile
  const getProfileByEmail = useCallback(async (email: string): Promise<UserProfile | undefined> => {
    const all = await getProfiles();
    return all.find(p => p.email.toLowerCase() === email.toLowerCase());
  }, []);

  // Create new profile
  const addProfile = useCallback(async (profile: Omit<UserProfile, 'id' | 'createdAt' | 'lastActiveAt'>): Promise<UserProfile | null> => {
    try {
      const existing = await getProfileByEmail(profile.email);
      if (existing) {
        setError('An account with this email already exists');
        return null;
      }
      const newProfile = await createProfile(profile);
      await refreshProfiles();
      return newProfile;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create profile');
      return null;
    }
  }, [refreshProfiles]);

  // Update profile
  const editProfile = useCallback(async (id: string, updates: Partial<UserProfile>): Promise<UserProfile | null> => {
    try {
      const updated = await updateProfile(id, updates);
      if (updated) {
        await refreshProfiles();
        if (activeProfile?.id === id) setActiveProfileState(updated);
      }
      return updated ?? null;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update profile');
      return null;
    }
  }, [activeProfile, refreshProfiles]);

  // Delete profile
  const removeProfile = useCallback(async (id: string): Promise<boolean> => {
    try {
      const isActive = activeProfile?.id === id;
      await deleteProfile(id);
      await refreshProfiles();
      if (isActive) {
        const newActive = await getActiveProfile();
        setActiveProfileState(newActive);
      }
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete profile');
      return false;
    }
  }, [activeProfile, refreshProfiles]);

  // Reset demo profile
  const resetDemo = useCallback(async (profileId: string): Promise<boolean> => {
    try {
      // Delete all data for this profile
      await deleteAllData(profileId);
      // Recreate demo profile (will be recreated by ensureDemoProfiles on next load)
      await refreshProfiles();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to reset demo');
      return false;
    }
  }, [refreshProfiles]);

  // OTP functions
  const sendOtp = useCallback(async (phone: string): Promise<boolean> => {
    const validation = validatePhone(phone);
    if (!validation.valid) {
      setError(validation.error || 'Invalid phone number');
      return false;
    }

    const normalized = validation.normalized!;
    const provider = getOtpProvider();

    try {
      await provider.send(normalized);
      setOtpPhone(normalized);
      setOtpState({
        code: '',
        expiresAt: Date.now() + OTP_CONFIG.expiryMinutes * 60 * 1000,
        attempts: 0,
        resendCooldown: OTP_CONFIG.resendCooldownSeconds,
      });

      // Countdown for resend
      const interval = setInterval(() => {
        setOtpState(prev => {
          if (!prev) return null;
          if (prev.resendCooldown <= 1) {
            clearInterval(interval);
            return { ...prev, resendCooldown: 0 };
          }
          return { ...prev, resendCooldown: prev.resendCooldown - 1 };
        });
      }, 1000);

      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to send OTP');
      return false;
    }
  }, []);

  const verifyOtp = useCallback(async (code: string): Promise<boolean> => {
    if (!otpState || !otpPhone) return false;

    if (Date.now() > otpState.expiresAt) {
      setError('OTP expired. Please request a new one.');
      return false;
    }

    if (otpState.attempts >= OTP_CONFIG.maxAttempts) {
      if (otpState.lockedUntil && Date.now() < otpState.lockedUntil) {
        setError(`Too many attempts. Try again in ${Math.ceil((otpState.lockedUntil - Date.now()) / 60000)} minutes.`);
        return false;
      }
      // Reset attempts after lockout
      setOtpState(prev => prev ? { ...prev, attempts: 0, lockedUntil: undefined } : null);
    }

    const provider = getOtpProvider();
    const valid = await provider.verify(otpPhone, code);

    if (valid) {
      setOtpState(null);
      setOtpPhone('');
      return true;
    } else {
      setOtpState(prev => prev ? {
        ...prev,
        attempts: prev.attempts + 1,
        lockedUntil: prev.attempts + 1 >= OTP_CONFIG.maxAttempts
          ? Date.now() + OTP_CONFIG.lockoutMinutes * 60 * 1000
          : undefined,
      } : null);
      setError('Invalid OTP. Please try again.');
      return false;
    }
  }, [otpState, otpPhone]);

  const resendOtp = useCallback(async (): Promise<boolean> => {
    if (!otpPhone) return false;
    return sendOtp(otpPhone);
  }, [otpPhone, sendOtp]);

  // Export data
  const exportData = useCallback(async (profileId: string) => {
    return exportAllData(profileId);
  }, []);

  // Delete all data
  const deleteData = useCallback(async (profileId: string) => {
    await deleteAllData(profileId);
    await refreshProfiles();
  }, [refreshProfiles]);

  // Create demo profile (male/female)
  const createDemoProfile = useCallback(async (gender: Gender): Promise<UserProfile | null> => {
    try {
      const profile = await createProfile({
        name: gender === 'male' ? 'Demo Male' : 'Demo Female',
        email: `demo-${gender}@deepcolor.app`,
        gender,
        isDemo: true,
        preferences: {
          theme: 'system',
          language: 'en',
          reduceMotion: false,
          autoSave: true,
          cameraEnabled: true,
        },
      });
      await refreshProfiles();
      await setActiveProfile(profile.id);
      setActiveProfileState(profile);
      return profile;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create demo profile');
      return null;
    }
  }, [refreshProfiles]);

  // Create profile with email - accepts either full data object or just email string
  const createProfileWithEmail = useCallback(async (data: string | {
    name: string;
    email: string;
    phone?: string;
    gender: Gender;
  }): Promise<UserProfile | null> => {
    try {
      // Handle both string (email only) and object forms
      const email = typeof data === 'string' ? data : data.email;
      const name = typeof data === 'string' ? 'User' : data.name;
      const gender = typeof data === 'string' ? 'unisex' as Gender : data.gender;
      const phone = typeof data === 'string' ? undefined : data.phone;

      const profile = await createProfile({
        name,
        email,
        phone,
        gender,
        isDemo: false,
        phoneVerified: !!phone,
        preferences: {
          theme: 'system',
          language: 'en',
          reduceMotion: false,
          autoSave: true,
          cameraEnabled: true,
        },
      });
      await refreshProfiles();
      await setActiveProfile(profile.id);
      setActiveProfileState(profile);
      return profile;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create profile');
      return null;
    }
  }, [refreshProfiles]);

  // Clear active profile
  const clearProfile = useCallback(async (): Promise<void> => {
    try {
      setActiveProfileState(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to clear profile');
    }
  }, []);

  return {
    profiles,
    activeProfile,
    profile: activeProfile, // alias for backward compatibility
    loading,
    isHydrated,
    error,
    setError,
    switchProfile,
    addProfile,
    editProfile,
    removeProfile,
    resetDemo,
    refreshProfiles,
    // Profile creation
    createDemoProfile,
    createProfileWithEmail,
    clearProfile,
    // OTP
    otpState,
    otpPhone,
    sendOtp,
    verifyOtp,
    resendOtp,
    // Validators
    validateName,
    validateEmail,
    validatePhone,
    normalizePhone,
    formatPhoneDisplay,
    // Data
    exportData,
    deleteData,
  };
}

// --- Onboarding State ---
export interface OnboardingState {
  step: 'welcome' | 'choose-path' | 'demo-male' | 'demo-female' | 'create-profile' | 'verify-phone' | 'complete';
  formData: {
    name: string;
    email: string;
    phone: string;
    gender: Gender;
    consent: boolean;
  };
  errors: {
    name?: string;
    email?: string;
    phone?: string;
    gender?: string;
    consent?: string;
  };
  otpState?: OtpState | null;
  otpPhone?: string;
  error?: string;
}

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>({
    step: 'welcome',
    formData: { name: '', email: '', phone: '', gender: 'unisex', consent: false },
    errors: {},
    otpState: null,
    otpPhone: '',
    error: undefined,
  });

  const updateField = useCallback((field: keyof OnboardingState['formData'], value: string | Gender | boolean) => {
    setState(prev => ({
      ...prev,
      formData: { ...prev.formData, [field]: value },
      errors: { ...prev.errors, [field]: undefined },
    }));
  }, []);

  const validateStep = useCallback((step: OnboardingState['step']): boolean => {
    const { formData } = state;
    const errors: OnboardingState['errors'] = {};

    if (step === 'create-profile' || step === 'verify-phone') {
      const nameVal = validateName(formData.name);
      if (!nameVal.valid) errors.name = nameVal.error;

      const emailVal = validateEmail(formData.email);
      if (!emailVal.valid) errors.email = emailVal.error;

      if (formData.phone) {
        const phoneVal = validatePhone(formData.phone);
        if (!phoneVal.valid) errors.phone = phoneVal.error;
      }

      if (!formData.gender) errors.gender = 'Select a gender/style';

      if (!formData.consent) errors.consent = 'You must agree to continue';

      setState(prev => ({ ...prev, errors }));
      return Object.keys(errors).length === 0;
    }
    return true;
  }, [state.formData]);

  const nextStep = useCallback(() => {
    setState(prev => {
      const steps: OnboardingState['step'][] = [
        'welcome', 'choose-path', 'create-profile', 'verify-phone', 'complete'
      ];
      const idx = steps.indexOf(prev.step);
      if (idx < steps.length - 1) return { ...prev, step: steps[idx + 1] };
      return prev;
    });
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => {
      const steps: OnboardingState['step'][] = [
        'welcome', 'choose-path', 'create-profile', 'verify-phone', 'complete'
      ];
      const idx = steps.indexOf(prev.step);
      if (idx > 0) return { ...prev, step: steps[idx - 1] };
      return prev;
    });
  }, []);

  const setPath = useCallback((path: 'demo-male' | 'demo-female' | 'create-profile') => {
    setState(prev => ({ ...prev, step: path }));
  }, []);

  const reset = useCallback(() => {
    setState({
      step: 'welcome',
      formData: { name: '', email: '', phone: '', gender: 'unisex', consent: false },
      errors: {},
    });
  }, []);

  return { state, updateField, validateStep, nextStep, prevStep, setPath, reset };
}