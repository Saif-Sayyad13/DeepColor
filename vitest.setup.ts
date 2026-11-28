import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Real localStorage implementation for tests (jsdom's is limited)
const createLocalStorageMock = () => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: vi.fn((key: string) => { delete store[key]; }),
    clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); }),
    get length() { return Object.keys(store).length; },
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
  };
};

const localStorageMock = createLocalStorageMock();
Object.defineProperty(window, 'localStorage', { value: localStorageMock, writable: true });

// Mock IndexedDB - return a mock that fails availability check so localStorage fallback is used
const indexedDBMock = {
  open: vi.fn(() => Promise.reject(new Error('IndexedDB not available in tests'))),
  deleteDatabase: vi.fn(() => Promise.resolve(undefined)),
};
Object.defineProperty(window, 'indexedDB', { value: indexedDBMock });

// Mock URL.createObjectURL and revokeObjectURL
Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:mock-url') });
Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn() });

// Mock performance.now
Object.defineProperty(performance, 'now', { value: vi.fn(() => Date.now()) });

// Mock crypto.getRandomValues for seeded PRNG
Object.defineProperty(crypto, 'getRandomValues', {
  value: vi.fn((arr: Uint32Array) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 0xffffffff);
    }
    return arr;
  }),
});

// Suppress console errors in tests
const originalError = console.error;
console.error = (...args) => {
  if (args[0]?.includes?.('Warning: ReactDOM.render is no longer supported')) return;
  originalError.apply(console, args);
};