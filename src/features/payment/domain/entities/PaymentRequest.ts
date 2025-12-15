export interface PaymentRequest {
  recipientId: string;
  amount: number;
  description?: string;
  attachmentUri?: string;
}

export interface PaymentResult {
  transactionId: string;
  messageId: string;
  conversationId: string;
  success: boolean;
}

export type PaymentStep = 'amount' | 'contact' | 'confirm' | 'processing' | 'success' | 'error';

export interface PaymentState {
  step: PaymentStep;
  amount: number | null;
  recipientId: string | null;
  recipientName: string | null;
  description: string;
  attachmentUri: string | null;
  attachmentName: string | null;
  isProcessing: boolean;
  error: string | null;
  result: PaymentResult | null;
}

