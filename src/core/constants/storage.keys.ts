export const STORAGE_KEYS = {
  /** Keychain service identifier */
  SERVICE: 'com.maltestapp.auth',

  /** Access token key in Keychain */
  ACCESS_TOKEN: 'access_token',

  /** Refresh token key in Keychain */
  REFRESH_TOKEN: 'refresh_token',

  /** User session data */
  SESSION: 'session',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

