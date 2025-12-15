import type { User, AuthSession, AuthCredentials, SignUpData } from '../entities/User';

export interface AuthRepository {
  /**
   * Sign in with email and password
   */
  signIn(credentials: AuthCredentials): Promise<AuthSession>;

  /**
   * Sign up with email, password, and optional profile data
   */
  signUp(data: SignUpData): Promise<AuthSession>;

  /**
   * Sign out the current user
   */
  signOut(): Promise<void>;

  /**
   * Restore session from secure storage
   */
  restoreSession(): Promise<AuthSession | null>;

  /**
   * Refresh the current session
   */
  refreshSession(refreshToken: string): Promise<AuthSession>;

  /**
   * Save session to secure storage
   */
  saveSession(session: AuthSession): Promise<void>;

  /**
   * Clear session from secure storage
   */
  clearSession(): Promise<void>;

  /**
   * Get current user profile
   */
  getCurrentUser(): Promise<User | null>;
}

