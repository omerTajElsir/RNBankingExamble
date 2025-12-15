import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { User, AuthSession, AuthCredentials, SignUpData } from '../../domain/entities/User';
import { AuthRemoteDataSource } from '../datasources/AuthRemoteDataSource';
import { AuthLocalDataSource } from '../datasources/AuthLocalDataSource';

export class AuthRepositoryImpl implements AuthRepository {
  private remoteDataSource: AuthRemoteDataSource;
  private localDataSource: AuthLocalDataSource;

  constructor() {
    this.remoteDataSource = new AuthRemoteDataSource();
    this.localDataSource = new AuthLocalDataSource();
  }

  async signIn(credentials: AuthCredentials): Promise<AuthSession> {
    return this.remoteDataSource.signIn(credentials);
  }

  async signUp(data: SignUpData): Promise<AuthSession> {
    return this.remoteDataSource.signUp(data);
  }

  async signOut(): Promise<void> {
    return this.remoteDataSource.signOut();
  }

  async restoreSession(): Promise<AuthSession | null> {
    return this.localDataSource.getSession();
  }

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    return this.remoteDataSource.refreshSession(refreshToken);
  }

  async saveSession(session: AuthSession): Promise<void> {
    return this.localDataSource.saveSession(session);
  }

  async clearSession(): Promise<void> {
    return this.localDataSource.clearSession();
  }

  async getCurrentUser(): Promise<User | null> {
    return this.remoteDataSource.getCurrentUser();
  }
}

