import type { PaymentRequest, PaymentResult } from '../entities/PaymentRequest';

export interface PaymentRepository {
  /**
   * Create a payment transaction
   */
  createPayment(
    senderId: string,
    request: PaymentRequest
  ): Promise<PaymentResult>;

  /**
   * Upload an attachment to Supabase Storage
   */
  uploadAttachment(
    userId: string,
    uri: string,
    fileName: string
  ): Promise<string>;

  /**
   * Get the public URL for an attachment
   */
  getAttachmentUrl(path: string): string;
}

