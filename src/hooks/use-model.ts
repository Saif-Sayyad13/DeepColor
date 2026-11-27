import { useState, useCallback, useEffect, useRef } from 'react';
import { loadModel, resetModel, getModelStatus } from '@/lib/model';

export type ModelStatus = 'idle' | 'loading' | 'ready' | 'demo';

export interface ModelState {
  status: ModelStatus;
  backend: 'webgpu' | 'wasm' | 'demo' | null;
  loadTime: number;
  error: string | null;
  cached: boolean;
}

const initialState: ModelState = {
  status: 'idle',
  backend: null,
  loadTime: 0,
  error: null,
  cached: false,
};

export function useModel() {
  const [state, setState] = useState<ModelState>(initialState);
  const hasInitializedRef = useRef(false);

  const load = useCallback(async () => {
    if (state.status === 'loading' || state.status === 'ready') return;

    setState(prev => ({ ...prev, status: 'loading', error: null }));

    try {
      const { backend, loadTime } = await loadModel();
      setState(prev => ({
        ...prev,
        status: 'ready',
        backend,
        loadTime,
        cached: true,
      }));
    } catch (error) {
      // Model not available - switch to demo mode instead of error
      console.warn('ONNX model not available, using demo mode:', error);
      setState(prev => ({
        ...prev,
        status: 'demo',
        backend: 'demo',
        loadTime: 0,
        cached: false,
      }));
    }
  }, [state.status]);

  const unload = useCallback(() => {
    resetModel();
    setState(initialState);
  }, []);

  const retry = useCallback(() => {
    resetModel();
    load();
  }, [load]);

  // Auto-load on mount - ONLY ONCE using ref guard
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;
    load();
  }, [load]);

  return {
    ...state,
    load,
    unload,
    retry,
    isReady: state.status === 'ready' || state.status === 'demo',
    isLoading: state.status === 'loading',
    hasError: state.status === 'error',
    isDemoMode: state.status === 'demo',
  };
}