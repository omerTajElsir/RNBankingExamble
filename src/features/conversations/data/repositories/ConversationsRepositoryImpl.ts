import type { ConversationsRepository } from '../../domain/repositories/ConversationsRepository';
import type { ConversationWithDetails, UserPreview } from '../../domain/entities/Conversation';
import { ConversationsRemoteDataSource } from '../datasources/ConversationsRemoteDataSource';

export class ConversationsRepositoryImpl implements ConversationsRepository {
  private remoteDataSource: ConversationsRemoteDataSource;

  constructor() {
    this.remoteDataSource = new ConversationsRemoteDataSource();
  }

  async getConversations(userId: string): Promise<ConversationWithDetails[]> {
    return this.remoteDataSource.getConversations(userId);
  }

  async getUsers(currentUserId: string): Promise<UserPreview[]> {
    return this.remoteDataSource.getUsers(currentUserId);
  }

  async getOrCreateConversation(user1Id: string, user2Id: string): Promise<string> {
    return this.remoteDataSource.getOrCreateConversation(user1Id, user2Id);
  }
}

