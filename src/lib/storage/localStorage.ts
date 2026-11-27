const STORAGE_PREFIX = 'solis_atelier_v1_';

export const STORAGE_KEYS = {
  PRODUCTS: `${STORAGE_PREFIX}products`,
  CATEGORIES: `${STORAGE_PREFIX}categories`,
  CART: `${STORAGE_PREFIX}cart`,
  WISHLIST: `${STORAGE_PREFIX}wishlist`,
  RECENTLY_VIEWED: `${STORAGE_PREFIX}recently_viewed`,
  ORDERS: `${STORAGE_PREFIX}orders`,
  REVIEWS: `${STORAGE_PREFIX}reviews`,
  HOMEPAGE: `${STORAGE_PREFIX}homepage`,
  SITE_CONTENT: `${STORAGE_PREFIX}site_content`,
  SETTINGS: `${STORAGE_PREFIX}settings`,
  CHAT_HISTORY: `${STORAGE_PREFIX}chat_history`,
  PROMO_DISMISSED: `${STORAGE_PREFIX}promo_dismissed`,
} as const;

export function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readFromStorage<T>(
  key: string,
  fallback: T,
  validator?: (val: unknown) => val is T
): T {
  if (!isBrowser()) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    // Corrupted JSON or storage access restriction: safely fall back
    return fallback;
  }
}

export function writeToStorage<T>(key: string, value: T): boolean {
  if (!isBrowser()) {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeFromStorage(key: string): void {
  if (!isBrowser()) {
    return;
  }
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}

export function isArrayGuard<T>(val: unknown): val is T[] {
  return Array.isArray(val);
}

export function isObjectGuard<T extends object>(val: unknown): val is T {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}
