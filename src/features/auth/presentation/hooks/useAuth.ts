import { useAuthContext } from '../context/AuthContext';

/**
 * Hook to access authentication state and actions
 * This is the primary hook for consuming auth in components
 */
export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    signIn,
    signUp,
    signOut,
    clearError,
  } = useAuthContext();

  return {
    // State
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    
    // Actions
    signIn,
    signUp,
    signOut,
    clearError,
  };
};

