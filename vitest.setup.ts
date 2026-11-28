import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock IndexedDB
const indexedDBMock = {
  open: vi.fn(),
  deleteDatabase: vi.fn(),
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