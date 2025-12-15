import type { PaymentRepository } from '../../domain/repositories/PaymentRepository';
import type { PaymentRequest, PaymentResult } from '../../domain/entities/PaymentRequest';
import { PaymentRemoteDataSource } from '../datasources/PaymentRemoteDataSource';
import { StorageDataSource } from '../datasources/StorageDataSource';

export class PaymentRepositoryImpl implements PaymentRepository {
  private paymentDataSource: PaymentRemoteDataSource;
  private storageDataSource: StorageDataSource;

  constructor() {
    this.paymentDataSource = new PaymentRemoteDataSource();
    this.storageDataSource = new StorageDataSource();
  }

  async createPayment(
    senderId: string,
    request: PaymentRequest
  ): Promise<PaymentResult> {
    return this.paymentDataSource.createPayment(senderId, request);
  }

  async uploadAttachment(
    userId: string,
    uri: string,
    fileName: string
  ): Promise<string> {
    return this.storageDataSource.uploadAttachment(userId, uri, fileName);
  }

  getAttachmentUrl(path: string): string {
    return this.storageDataSource.getPublicUrl(path);
  }
}

