import { AuthError as SupabaseAuthError, PostgrestError } from '@supabase/supabase-js';
import { AppError, AuthError, NetworkError, PaymentError, type ErrorCode } from './AppError';
import { Logger } from '../logger/Logger';

interface CapturedError {
  message: string;
  timestamp: Date;
  data?: unknown;
}

class ErrorInterceptorClass {
  private capturedErrors: CapturedError[] = [];
  private maxCapturedErrors = 100;

  /**
   * Intercept and transform any error into an AppError
   */
  intercept(error: unknown): AppError {
    // Already an AppError, just log and return
    if (AppError.isAppError(error)) {
      this.logError(error);
      return error;
    }

    // Supabase auth error
    if (this.isSupabaseAuthError(error)) {
      return this.handleSupabaseAuthError(error);
    }

    // Supabase Postgrest error
    if (this.isPostgrestError(error)) {
      return this.handlePostgrestError(error);
    }

    // Network/fetch error
    if (this.isNetworkError(error)) {
      return this.handleNetworkError(error);
    }

    // Standard Error object
    if (error instanceof Error) {
      return this.handleGenericError(error);
    }

    // Unknown error type
    return this.handleUnknownError(error);
  }

  /**
   * Capture error for logging purposes
   */
  capture(message: string, data?: unknown): void {
    const captured: CapturedError = {
      message,
      timestamp: new Date(),
      data,
    };

    this.capturedErrors.push(captured);

    // Limit stored errors
    if (this.capturedErrors.length > this.maxCapturedErrors) {
      this.capturedErrors.shift();
    }
  }

  /**
   * Get all captured errors
   */
  getCapturedErrors(): readonly CapturedError[] {
    return [...this.capturedErrors];
  }

  /**
   * Clear captured errors
   */
  clearCapturedErrors(): void {
    this.capturedErrors = [];
  }

  private isSupabaseAuthError(error: unknown): error is SupabaseAuthError {
    return (
      error !== null &&
      typeof error === 'object' &&
      'status' in error &&
      'message' in error &&
      '__isAuthError' in error
    );
  }

  private isPostgrestError(error: unknown): error is PostgrestError {
    return (
      error !== null &&
      typeof error === 'object' &&
      'code' in error &&
      'message' in error &&
      'details' in error
    );
  }

  private isNetworkError(error: unknown): boolean {
    if (error instanceof TypeError) {
      return error.message.includes('Network request failed');
    }
    return false;
  }

  private handleSupabaseAuthError(error: SupabaseAuthError): AuthError {
    let code: ErrorCode = 'UNKNOWN_ERROR';
    let userMessage = 'An authentication error occurred.';

    const message = error.message.toLowerCase();

    if (message.includes('invalid login credentials')) {
      code = 'AUTH_INVALID_CREDENTIALS';
      userMessage = 'Invalid email or password.';
    } else if (message.includes('email already registered')) {
      code = 'AUTH_EMAIL_EXISTS';
      userMessage = 'This email is already registered.';
    } else if (message.includes('password')) {
      code = 'AUTH_WEAK_PASSWORD';
      userMessage = 'Password is too weak. Please use a stronger password.';
    } else if (message.includes('session') || message.includes('token')) {
      code = 'AUTH_SESSION_EXPIRED';
      userMessage = 'Your session has expired. Please sign in again.';
    }

    const appError = new AuthError(error.message, code, userMessage, true, error);
    this.logError(appError);
    return appError;
  }

  private handlePostgrestError(error: PostgrestError): AppError {
    let code: ErrorCode = 'UNKNOWN_ERROR';
    let userMessage = 'A database error occurred.';

    if (error.code === '23505') {
      code = 'VALIDATION_ERROR';
      userMessage = 'This record already exists.';
    } else if (error.code === '23503') {
      code = 'NOT_FOUND';
      userMessage = 'Referenced record not found.';
    } else if (error.code === 'PGRST116') {
      code = 'NOT_FOUND';
      userMessage = 'Record not found.';
    }

    const appError = new AppError(error.message, code, userMessage, true, error);
    this.logError(appError);
    return appError;
  }

  private handleNetworkError(error: unknown): NetworkError {
    const appError = new NetworkError(
      error instanceof Error ? error.message : 'Network error',
      'Network error. Please check your internet connection and try again.',
      error
    );
    this.logError(appError);
    return appError;
  }

  private handleGenericError(error: Error): AppError {
    const appError = new AppError(
      error.message,
      'UNKNOWN_ERROR',
      'Something went wrong. Please try again.',
      true,
      error
    );
    this.logError(appError);
    return appError;
  }

  private handleUnknownError(error: unknown): AppError {
    const message = typeof error === 'string' ? error : 'Unknown error';
    const appError = new AppError(
      message,
      'UNKNOWN_ERROR',
      'Something went wrong. Please try again.',
      true,
      error
    );
    this.logError(appError);
    return appError;
  }

  private logError(error: AppError): void {
    Logger.error('NETWORK', `[${error.code}] ${error.message}`, {
      userMessage: error.userMessage,
      recoverable: error.recoverable,
      originalError: error.originalError,
    });
  }
}

export const ErrorInterceptor = new ErrorInterceptorClass();

