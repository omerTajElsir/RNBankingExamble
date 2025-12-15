import type { ChatRepository } from '../repositories/ChatRepository';
import type { Message } from '../entities/Message';
import type { RealtimeChannel } from '@supabase/supabase-js';

export class SubscribeToMessagesUseCase {
  constructor(private readonly repository: ChatRepository) {}

  execute(
    conversationId: string,
    userId: string,
    onMessage: (message: Message) => void
  ): RealtimeChannel {
    return this.repository.subscribeToMessages(conversationId, userId, onMessage);
  }

  unsubscribe(channel: RealtimeChannel): void {
    this.repository.unsubscribeFromMessages(channel);
  }
}

