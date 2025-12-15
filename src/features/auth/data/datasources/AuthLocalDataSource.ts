import * as Keychain from 'react-native-keychain';
import { STORAGE_KEYS } from '@/core/constants';
import { Logger } from '@/core/logger';
import type { AuthSession } from '../../domain/entities/User';

const SERVICE = STORAGE_KEYS.SERVICE;

export class AuthLocalDataSource {
  async saveSession(session: AuthSession): Promise<void> {
    try {
      const sessionData = JSON.stringify(session);
      
      await Keychain.setGenericPassword(
        STORAGE_KEYS.SESSION,
        sessionData,
        { service: SERVICE }
      );
      
      Logger.debug('AUTH', 'Session saved to Keychain');
    } catch (error) {
      Logger.error('AUTH', 'Failed to save session to Keychain', error);
      throw error;
    }
  }

  async getSession(): Promise<AuthSession | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: SERVICE });
      
      if (!credentials) {
        Logger.debug('AUTH', 'No session found in Keychain');
        return null;
      }

      const session = JSON.parse(credentials.password) as AuthSession;
      Logger.debug('AUTH', 'Session retrieved from Keychain');
      return session;
    } catch (error) {
      Logger.error('AUTH', 'Failed to get session from Keychain', error);
      return null;
    }
  }

  async clearSession(): Promise<void> {
    try {
      await Keychain.resetGenericPassword({ service: SERVICE });
      Logger.debug('AUTH', 'Session cleared from Keychain');
    } catch (error) {
      Logger.error('AUTH', 'Failed to clear session from Keychain', error);
      throw error;
    }
  }

  async hasSession(): Promise<boolean> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: SERVICE });
      return !!credentials;
    } catch {
      return false;
    }
  }
}

