export { STORAGE_KEYS, type StorageKey } from './storage.keys';
export { API_ROUTES } from './api.routes';

// App-wide constants
export const APP_NAME = 'MalTestApp';

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 50,
} as const;

export const ANIMATION = {
  /** Fast animations - 150ms */
  FAST: 150,
  /** Normal animations - 300ms */
  NORMAL: 300,
  /** Slow animations - 500ms */
  SLOW: 500,
} as const;

export const PAYMENT = {
  MIN_AMOUNT: 0.01,
  MAX_AMOUNT: 10000,
  CURRENCY: 'USD',
  CURRENCY_SYMBOL: '$',
} as const;

