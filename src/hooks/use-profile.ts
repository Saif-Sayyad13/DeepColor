'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { UserProfile, Gender, Language } from '@/types';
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
import { generateId } from '@/lib/utils';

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

// --- Hook ---
export function useProfile() {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [activeProfile, setActiveProfileState] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
          largeText: false,
          colorBlindSafe: false,
          budgetTier: 'mid-range',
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

  // Create profile with email - accepts full data object with name, email, gender
  const createProfileWithEmail = useCallback(async (data: {
    name: string;
    email: string;
    gender: Gender;
  }): Promise<UserProfile | null> => {
    try {
      const profile = await createProfile({
        name: data.name,
        email: data.email,
        gender: data.gender,
        isDemo: false,
        preferences: {
          theme: 'system',
          language: 'en',
          reduceMotion: false,
          autoSave: true,
          cameraEnabled: true,
          largeText: false,
          colorBlindSafe: false,
          budgetTier: 'mid-range',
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
    // Validators
    validateName,
    validateEmail,
    // Data
    exportData,
    deleteData,
  };
}

// --- Onboarding State (simplified, no phone/OTP) ---
export interface OnboardingState {
  step: 'welcome' | 'choose-path' | 'demo-male' | 'demo-female' | 'create-profile' | 'complete';
  formData: {
    name: string;
    email: string;
    gender: Gender;
    consent: boolean;
  };
  errors: {
    name?: string;
    email?: string;
    gender?: string;
    consent?: string;
  };
  error?: string;
}

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>({
    step: 'welcome',
    formData: { name: '', email: '', gender: 'unisex', consent: false },
    errors: {},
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

    if (step === 'create-profile') {
      const nameVal = validateName(formData.name);
      if (!nameVal.valid) errors.name = nameVal.error;

      const emailVal = validateEmail(formData.email);
      if (!emailVal.valid) errors.email = emailVal.error;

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
        'welcome', 'choose-path', 'create-profile', 'complete'
      ];
      const idx = steps.indexOf(prev.step);
      if (idx < steps.length - 1) return { ...prev, step: steps[idx + 1] };
      return prev;
    });
  }, []);

  const prevStep = useCallback(() => {
    setState(prev => {
      const steps: OnboardingState['step'][] = [
        'welcome', 'choose-path', 'create-profile', 'complete'
      ];
      const idx = steps.indexOf(prev.step);
      if (idx > 0) return { ...prev, step: steps[idx - 1] };
      return prev;
    });
  }, []);

  const setPath = useCallback((path: OnboardingState['step']) => {
    setState(prev => ({ ...prev, step: path }));
  }, []);

  const reset = useCallback(() => {
    setState({
      step: 'welcome',
      formData: { name: '', email: '', gender: 'unisex', consent: false },
      errors: {},
    });
  }, []);

  return { state, updateField, validateStep, nextStep, prevStep, setPath, reset };
}