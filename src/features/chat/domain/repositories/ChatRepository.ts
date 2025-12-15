import type { Message } from '../entities/Message';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface ChatRepository {
  /**
   * Get messages for a conversation
   */
  getMessages(conversationId: string, userId: string): Promise<Message[]>;

  /**
   * Send a message
   */
  sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    isPaymentMessage?: boolean,
    transactionId?: string
  ): Promise<Message>;

  /**
   * Subscribe to new messages in a conversation
   */
  subscribeToMessages(
    conversationId: string,
    userId: string,
    onMessage: (message: Message) => void
  ): RealtimeChannel;

  /**
   * Unsubscribe from messages
   */
  unsubscribeFromMessages(channel: RealtimeChannel): void;
}

