import type { ConversationsRepository } from '../repositories/ConversationsRepository';

export class GetOrCreateConversationUseCase {
  constructor(private readonly repository: ConversationsRepository) {}

  async execute(user1Id: string, user2Id: string): Promise<string> {
    return this.repository.getOrCreateConversation(user1Id, user2Id);
  }
}

