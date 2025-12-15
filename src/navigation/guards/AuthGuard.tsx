import React, { type PropsWithChildren } from 'react';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { LoadingSpinner } from '@/core/components';

interface AuthGuardProps extends PropsWithChildren {
  fallback?: React.ReactNode;
}

/**
 * AuthGuard protects routes that require authentication.
 * Uses AuthContext state directly - NO separate state as per requirements.
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({ children, fallback }) => {
  const { isAuthenticated, isInitialized } = useAuth();

  // Show loading while checking auth state
  if (!isInitialized) {
    return <LoadingSpinner fullScreen message="Loading..." />;
  }

  // If not authenticated, render fallback or nothing
  // Navigation will handle redirecting to auth
  if (!isAuthenticated) {
    return fallback ? <>{fallback}</> : null;
  }

  return <>{children}</>;
};

