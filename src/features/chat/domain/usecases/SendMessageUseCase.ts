import type { ChatRepository } from '../repositories/ChatRepository';
import type { Message } from '../entities/Message';
import { ValidationError } from '@/core/errors';

export class SendMessageUseCase {
  constructor(private readonly repository: ChatRepository) {}

  async execute(
    conversationId: string,
    senderId: string,
    content: string,
    isPaymentMessage: boolean = false,
    transactionId?: string
  ): Promise<Message> {
    if (!content.trim() && !isPaymentMessage) {
      throw new ValidationError('Message cannot be empty');
    }

    return this.repository.sendMessage(
      conversationId,
      senderId,
      content,
      isPaymentMessage,
      transactionId
    );
  }
}

