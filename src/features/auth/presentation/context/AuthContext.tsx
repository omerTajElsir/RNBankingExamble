import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type PropsWithChildren,
} from 'react';
import { AuthRepositoryImpl } from '../../data/repositories/AuthRepositoryImpl';
import { SignInUseCase } from '../../domain/usecases/SignInUseCase';
import { SignUpUseCase } from '../../domain/usecases/SignUpUseCase';
import { SignOutUseCase } from '../../domain/usecases/SignOutUseCase';
import { RestoreSessionUseCase } from '../../domain/usecases/RestoreSessionUseCase';
import type { User, AuthCredentials, SignUpData } from '../../domain/entities/User';
import { ErrorInterceptor, AppError } from '@/core/errors';
import { Logger } from '@/core/logger';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: AppError | null;
}

interface AuthActions {
  signIn: (credentials: AuthCredentials) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

type AuthContextValue = AuthState & AuthActions;

const AuthContext = createContext<AuthContextValue | null>(null);

// Initialize repository and use cases
const authRepository = new AuthRepositoryImpl();
const signInUseCase = new SignInUseCase(authRepository);
const signUpUseCase = new SignUpUseCase(authRepository);
const signOutUseCase = new SignOutUseCase(authRepository);
const restoreSessionUseCase = new RestoreSessionUseCase(authRepository);

export const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isInitialized: false,
    error: null,
  });

  // Restore session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        Logger.info('AUTH', 'Initializing authentication');
        const session = await restoreSessionUseCase.execute();

        if (session) {
          setState({
            user: session.user,
            isAuthenticated: true,
            isLoading: false,
            isInitialized: true,
            error: null,
          });
        } else {
          setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            isInitialized: true,
            error: null,
          });
        }
      } catch (error) {
        Logger.error('AUTH', 'Failed to initialize auth', error);
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
          error: ErrorInterceptor.intercept(error),
        });
      }
    };

    initializeAuth();
  }, []);

  const signIn = useCallback(async (credentials: AuthCredentials) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const session = await signInUseCase.execute(credentials);
      Logger.info('AUTH', 'Sign in successful');

      setState({
        user: session.user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      const appError = ErrorInterceptor.intercept(error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: appError,
      }));
      throw appError;
    }
  }, []);

  const signUp = useCallback(async (data: SignUpData) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const session = await signUpUseCase.execute(data);
      Logger.info('AUTH', 'Sign up successful');

      setState({
        user: session.user,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      const appError = ErrorInterceptor.intercept(error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: appError,
      }));
      throw appError;
    }
  }, []);

  const signOut = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      await signOutUseCase.execute();
      Logger.info('AUTH', 'Sign out successful');

      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: null,
      });
    } catch (error) {
      const appError = ErrorInterceptor.intercept(error);
      // Still clear user state on sign out error
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: appError,
      });
    }
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signIn,
      signUp,
      signOut,
      clearError,
    }),
    [state, signIn, signUp, signOut, clearError]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};

