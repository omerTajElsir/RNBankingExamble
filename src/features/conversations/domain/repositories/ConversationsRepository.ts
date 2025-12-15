import type { ConversationWithDetails, UserPreview } from '../entities/Conversation';

export interface ConversationsRepository {
  /**
   * Get all conversations for a user
   */
  getConversations(userId: string): Promise<ConversationWithDetails[]>;

  /**
   * Get all available users (except current user)
   */
  getUsers(currentUserId: string): Promise<UserPreview[]>;

  /**
   * Get or create a conversation between two users
   */
  getOrCreateConversation(user1Id: string, user2Id: string): Promise<string>;
}

