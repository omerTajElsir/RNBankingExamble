import type { Message } from '@/features/chat/domain/entities/Message';

export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: Date;
}

export interface ConversationWithDetails extends Conversation {
  otherUser: UserPreview;
  lastMessage: Message | null;
  unreadCount: number;
}

export interface UserPreview {
  id: string;
  username: string | null;
  displayName: string | null;
}

