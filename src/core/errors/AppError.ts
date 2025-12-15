export type ErrorCode =
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_SESSION_EXPIRED'
  | 'AUTH_EMAIL_EXISTS'
  | 'AUTH_WEAK_PASSWORD'
  | 'AUTH_NETWORK_ERROR'
  | 'NETWORK_ERROR'
  | 'NETWORK_TIMEOUT'
  | 'PAYMENT_INSUFFICIENT_FUNDS'
  | 'PAYMENT_INVALID_AMOUNT'
  | 'PAYMENT_FAILED'
  | 'STORAGE_UPLOAD_FAILED'
  | 'STORAGE_DOWNLOAD_FAILED'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: ErrorCode,
    public readonly userMessage: string,
    public readonly recoverable: boolean = true,
    public readonly originalError?: unknown
  ) {
    super(message);
    this.name = 'AppError';
  }

  static isAppError(error: unknown): error is AppError {
    return error instanceof AppError;
  }
}

// Specialized error classes
export class AuthError extends AppError {
  constructor(
    message: string,
    code: ErrorCode,
    userMessage: string,
    recoverable: boolean = true,
    originalError?: unknown
  ) {
    super(message, code, userMessage, recoverable, originalError);
    this.name = 'AuthError';
  }
}

export class NetworkError extends AppError {
  constructor(
    message: string,
    userMessage: string = 'Network error. Please check your connection.',
    originalError?: unknown
  ) {
    super(message, 'NETWORK_ERROR', userMessage, true, originalError);
    this.name = 'NetworkError';
  }
}

export class PaymentError extends AppError {
  constructor(
    message: string,
    code: ErrorCode,
    userMessage: string,
    recoverable: boolean = true,
    originalError?: unknown
  ) {
    super(message, code, userMessage, recoverable, originalError);
    this.name = 'PaymentError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, userMessage: string = message) {
    super(message, 'VALIDATION_ERROR', userMessage, true);
    this.name = 'ValidationError';
  }
}
