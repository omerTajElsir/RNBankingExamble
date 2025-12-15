import type { AuthRepository } from '../repositories/AuthRepository';
import type { AuthSession } from '../entities/User';
import { Logger } from '@/core/logger';

export class RestoreSessionUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(): Promise<AuthSession | null> {
    try {
      // Try to restore session from secure storage
      const storedSession = await this.authRepository.restoreSession();

      if (!storedSession) {
        Logger.info('AUTH', 'No stored session found');
        return null;
      }

      // Check if session is expired
      const now = Date.now();
      const isExpired = storedSession.expiresAt <= now;

      if (isExpired) {
        Logger.info('AUTH', 'Session expired, attempting refresh');
        
        try {
          // Use refreshSession (NOT setSession) as per requirements
          const newSession = await this.authRepository.refreshSession(
            storedSession.refreshToken
          );
          
          // Save the new session
          await this.authRepository.saveSession(newSession);
          
          Logger.info('AUTH', 'Session refreshed successfully');
          return newSession;
        } catch (refreshError) {
          Logger.warn('AUTH', 'Failed to refresh session, clearing', refreshError);
          await this.authRepository.clearSession();
          return null;
        }
      }

      Logger.info('AUTH', 'Session restored successfully');
      return storedSession;
    } catch (error) {
      Logger.error('AUTH', 'Failed to restore session', error);
      await this.authRepository.clearSession();
      return null;
    }
  }
}

