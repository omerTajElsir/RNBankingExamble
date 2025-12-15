import type { PaymentRepository } from '../repositories/PaymentRepository';
import type { PaymentRequest, PaymentResult } from '../entities/PaymentRequest';
import { ValidationError } from '@/core/errors';
import { validateAmount } from '@/core/utils';
import { Logger } from '@/core/logger';

export class CreatePaymentUseCase {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(senderId: string, request: PaymentRequest): Promise<PaymentResult> {
    // Validate amount
    const amountValidation = validateAmount(request.amount);
    if (!amountValidation.isValid) {
      throw new ValidationError(amountValidation.error!);
    }

    // Validate recipient
    if (!request.recipientId) {
      throw new ValidationError('Please select a recipient');
    }

    if (request.recipientId === senderId) {
      throw new ValidationError('You cannot send money to yourself');
    }

    Logger.info('PAYMENT', 'Creating payment', {
      amount: request.amount,
      recipientId: request.recipientId,
    });

    // Create the payment
    const result = await this.repository.createPayment(senderId, request);

    Logger.info('PAYMENT', 'Payment created successfully', {
      transactionId: result.transactionId,
    });

    return result;
  }
}

