import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

const memoryFallback = new Map<string, string>();

/**
 * Wraps AsyncStorage with an in-memory fallback so Jest tests and
 * non-native environments never crash if native storage is unavailable.
 */
export const appStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      if (AsyncStorage && typeof AsyncStorage.getItem === 'function') {
        return await AsyncStorage.getItem(name);
      }
    } catch {
      // Fall back to in-memory map in headless/test runs.
    }
    return memoryFallback.get(name) ?? null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    memoryFallback.set(name, value);
    try {
      if (AsyncStorage && typeof AsyncStorage.setItem === 'function') {
        await AsyncStorage.setItem(name, value);
      }
    } catch {
      // Ignore native bridge failure in unit tests.
    }
  },
  removeItem: async (name: string): Promise<void> => {
    memoryFallback.delete(name);
    try {
      if (AsyncStorage && typeof AsyncStorage.removeItem === 'function') {
        await AsyncStorage.removeItem(name);
      }
    } catch {
      // Ignore native bridge failure in unit tests.
    }
  },
};
