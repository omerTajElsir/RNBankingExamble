export interface User {
  id: string;
  email: string;
  username: string | null;
  displayName: string | null;
  accountBalance: number;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: User;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SignUpData extends AuthCredentials {
  username?: string;
  displayName?: string;
}

