import type { ConversationsRepository } from '../repositories/ConversationsRepository';
import type { UserPreview } from '../entities/Conversation';

export class GetUsersUseCase {
  constructor(private readonly repository: ConversationsRepository) {}

  async execute(currentUserId: string): Promise<UserPreview[]> {
    return this.repository.getUsers(currentUserId);
  }
}

