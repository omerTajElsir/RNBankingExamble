import type { Session, User } from '@supabase/supabase-js';

// Generic API response wrapper
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

// Auth responses
export interface AuthResponse {
  user: User | null;
  session: Session | null;
}

export interface SignInRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  email: string;
  password: string;
  username?: string;
  displayName?: string;
}

// Pagination
export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Payment
export interface CreatePaymentRequest {
  recipientId: string;
  amount: number;
  description?: string;
  attachmentPath?: string;
}

export interface CreatePaymentResponse {
  transaction: {
    id: string;
    createdAt: string;
    senderId: string;
    receiverId: string;
    amount: number;
    description: string | null;
    attachmentPath: string | null;
    status: string;
  };
  message: {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    createdAt: string;
    isPaymentMessage: boolean;
    transactionId: string;
  };
}

// File upload
export interface UploadFileRequest {
  uri: string;
  fileName: string;
  mimeType: string;
}

export interface UploadFileResponse {
  path: string;
  publicUrl: string;
}

