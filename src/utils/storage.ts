/**
 * Generic localStorage persistence helpers.
 * Replace these with API calls when adding a backend.
 */

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    console.warn('Could not save to localStorage', key);
  }
}

export const STORAGE_KEYS = {
  INVOICES: 'neon_invoices',
  QUOTATIONS: 'neon_quotations',
  SETTINGS: 'neon_settings',
  LANGUAGE: 'neon_language',
};
