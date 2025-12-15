import type { ChatRepository } from '../../domain/repositories/ChatRepository';
import type { Message } from '../../domain/entities/Message';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { ChatRemoteDataSource } from '../datasources/ChatRemoteDataSource';

export class ChatRepositoryImpl implements ChatRepository {
  private remoteDataSource: ChatRemoteDataSource;

  constructor() {
    this.remoteDataSource = new ChatRemoteDataSource();
  }

  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    return this.remoteDataSource.getMessages(conversationId, userId);
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    isPaymentMessage?: boolean,
    transactionId?: string
  ): Promise<Message> {
    return this.remoteDataSource.sendMessage(
      conversationId,
      senderId,
      content,
      isPaymentMessage,
      transactionId
    );
  }

  subscribeToMessages(
    conversationId: string,
    userId: string,
    onMessage: (message: Message) => void
  ): RealtimeChannel {
    return this.remoteDataSource.subscribeToMessages(conversationId, userId, onMessage);
  }

  unsubscribeFromMessages(channel: RealtimeChannel): void {
    this.remoteDataSource.unsubscribeFromMessages(channel);
  }
}

