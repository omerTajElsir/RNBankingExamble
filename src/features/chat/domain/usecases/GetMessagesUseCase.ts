import type { ChatRepository } from '../repositories/ChatRepository';
import type { Message } from '../entities/Message';

export class GetMessagesUseCase {
  constructor(private readonly repository: ChatRepository) {}

  async execute(conversationId: string, userId: string): Promise<Message[]> {
    return this.repository.getMessages(conversationId, userId);
  }
}

