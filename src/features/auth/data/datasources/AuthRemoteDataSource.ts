import { supabase } from '@/core/config';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import type { User, AuthSession, AuthCredentials, SignUpData } from '../../domain/entities/User';

interface SupabaseProfile {
  id: string;
  username: string | null;
  display_name: string | null;
  account_balance: number;
}

export class AuthRemoteDataSource {
  async signIn(credentials: AuthCredentials): Promise<AuthSession> {
    Logger.debug('AUTH', 'Attempting sign in', { email: credentials.email });

    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    if (!data.session || !data.user) {
      throw ErrorInterceptor.intercept(new Error('No session returned from sign in'));
    }

    // Fetch user profile
    const profile = await this.fetchProfile(data.user.id);

    return this.mapToAuthSession(data.session, data.user.email!, profile);
  }

  async signUp(signUpData: SignUpData): Promise<AuthSession> {
    Logger.debug('AUTH', 'Attempting sign up', { email: signUpData.email });

    const { data, error } = await supabase.auth.signUp({
      email: signUpData.email,
      password: signUpData.password,
    });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    if (!data.session || !data.user) {
      throw ErrorInterceptor.intercept(
        new Error('No session returned from sign up. Please check your email.')
      );
    }

    // Create user profile
    const profile = await this.createProfile(
      data.user.id,
      signUpData.username,
      signUpData.displayName
    );

    return this.mapToAuthSession(data.session, data.user.email!, profile);
  }

  async signOut(): Promise<void> {
    Logger.debug('AUTH', 'Signing out');

    const { error } = await supabase.auth.signOut();

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }
  }

  async refreshSession(refreshToken: string): Promise<AuthSession> {
    Logger.debug('AUTH', 'Refreshing session');

    // Use refreshSession (NOT setSession) as per requirements
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    if (!data.session || !data.user) {
      throw ErrorInterceptor.intercept(new Error('Failed to refresh session'));
    }

    const profile = await this.fetchProfile(data.user.id);

    return this.mapToAuthSession(data.session, data.user.email!, profile);
  }

  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const profile = await this.fetchProfile(user.id);

    return {
      id: user.id,
      email: user.email!,
      username: profile?.username ?? null,
      displayName: profile?.display_name ?? null,
      accountBalance: profile?.account_balance ?? 0,
    };
  }

  private async fetchProfile(userId: string): Promise<SupabaseProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      Logger.warn('AUTH', 'Failed to fetch profile', error);
      return null;
    }

    return data as SupabaseProfile;
  }

  private async createProfile(
    userId: string,
    username?: string,
    displayName?: string
  ): Promise<SupabaseProfile> {
    const insertData = {
      id: userId,
      username: username ?? null,
      display_name: displayName ?? null,
      account_balance: 0,
    };

    const { data, error } = await supabase
      .from('profiles')
      .insert(insertData as any)
      .select()
      .single();

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return data as SupabaseProfile;
  }

  private mapToAuthSession(
    session: { access_token: string; refresh_token: string; expires_at?: number },
    email: string,
    profile: SupabaseProfile | null
  ): AuthSession {
    return {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: (session.expires_at ?? Math.floor(Date.now() / 1000) + 3600) * 1000,
      user: {
        id: profile?.id ?? '',
        email,
        username: profile?.username ?? null,
        displayName: profile?.display_name ?? null,
        accountBalance: profile?.account_balance ?? 0,
      },
    };
  }
}
