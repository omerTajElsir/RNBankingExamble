import { supabase } from '@/core/config';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import type { Message } from '../../domain/entities/Message';
import type { RealtimeChannel, RealtimePostgresInsertPayload } from '@supabase/supabase-js';

interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  is_payment_message: boolean;
  transaction_id: string | null;
  sender: { display_name: string | null; username: string | null } | null;
}

export class ChatRemoteDataSource {
  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    Logger.debug('CHAT', 'Fetching messages', { conversationId });

    const { data, error } = await supabase
      .from('messages')
      .select(`
        id,
        conversation_id,
        sender_id,
        content,
        created_at,
        is_payment_message,
        transaction_id,
        sender:profiles!messages_sender_id_fkey(display_name, username)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return ((data ?? []) as unknown as MessageRow[]).map((row) => this.mapToMessage(row, userId));
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    isPaymentMessage: boolean = false,
    transactionId?: string
  ): Promise<Message> {
    Logger.debug('CHAT', 'Sending message', { conversationId, isPaymentMessage });

    const insertData = {
      conversation_id: conversationId,
      sender_id: senderId,
      content,
      is_payment_message: isPaymentMessage,
      transaction_id: transactionId ?? null,
    };

    const { data, error } = await supabase
      .from('messages')
      .insert(insertData as any)
      .select(`
        id,
        conversation_id,
        sender_id,
        content,
        created_at,
        is_payment_message,
        transaction_id,
        sender:profiles!messages_sender_id_fkey(display_name, username)
      `)
      .single();

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return this.mapToMessage(data as unknown as MessageRow, senderId);
  }

  subscribeToMessages(
    conversationId: string,
    userId: string,
    onMessage: (message: Message) => void
  ): RealtimeChannel {
    Logger.info('CHAT', 'Subscribing to messages', { conversationId });

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        async (payload: RealtimePostgresInsertPayload<any>) => {
          Logger.debug('CHAT', 'New message received', payload);

          // Fetch full message with sender info
          const { data } = await supabase
            .from('messages')
            .select(`
              id,
              conversation_id,
              sender_id,
              content,
              created_at,
              is_payment_message,
              transaction_id,
              sender:profiles!messages_sender_id_fkey(display_name, username)
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            const message = this.mapToMessage(data as unknown as MessageRow, userId);
            onMessage(message);
          }
        }
      )
      .subscribe();

    return channel;
  }

  unsubscribeFromMessages(channel: RealtimeChannel): void {
    Logger.info('CHAT', 'Unsubscribing from messages');
    supabase.removeChannel(channel);
  }

  private mapToMessage(row: MessageRow, currentUserId: string): Message {
    return {
      id: row.id,
      conversationId: row.conversation_id,
      senderId: row.sender_id,
      content: row.content,
      createdAt: new Date(row.created_at),
      isPaymentMessage: row.is_payment_message,
      transactionId: row.transaction_id,
      senderName: row.sender?.display_name ?? row.sender?.username ?? null,
      isOwn: row.sender_id === currentUserId,
    };
  }
}
