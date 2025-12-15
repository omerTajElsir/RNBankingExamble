import { supabase } from '@/core/config';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import { PAYMENT, PAGINATION } from '@/core/constants';
import type { Balance } from '../../domain/entities/Balance';
import type { Transaction } from '../../domain/entities/Transaction';

export class HomeRemoteDataSource {
  async getBalance(userId: string): Promise<Balance> {
    Logger.debug('HOME', 'Fetching balance', { userId });

    const { data, error } = await supabase
      .from('profiles')
      .select('account_balance')
      .eq('id', userId)
      .single();

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return {
      amount: data?.account_balance ?? 0,
      currency: PAYMENT.CURRENCY,
      lastUpdated: new Date(),
    };
  }

  async getTransactions(
    userId: string,
    limit: number = PAGINATION.DEFAULT_PAGE_SIZE,
    offset: number = 0
  ): Promise<Transaction[]> {
    Logger.debug('HOME', 'Fetching transactions', { userId, limit, offset });

    const { data, error } = await supabase
      .from('transactions')
      .select(`
        id,
        created_at,
        sender_id,
        receiver_id,
        amount,
        description,
        attachment_path,
        status,
        sender:profiles!transactions_sender_id_fkey(display_name, username),
        receiver:profiles!transactions_receiver_id_fkey(display_name, username)
      `)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw ErrorInterceptor.intercept(error);
    }

    return (data ?? []).map((row: any) => this.mapToTransaction(row, userId));
  }

  private mapToTransaction(row: any, currentUserId: string): Transaction {
    const isIncoming = row.receiver_id === currentUserId;
    
    // Handle both single object and array responses from Supabase joins
    const sender = Array.isArray(row.sender) ? row.sender[0] : row.sender;
    const receiver = Array.isArray(row.receiver) ? row.receiver[0] : row.receiver;

    return {
      id: row.id,
      createdAt: new Date(row.created_at),
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      amount: row.amount,
      description: row.description,
      attachmentPath: row.attachment_path,
      status: row.status as Transaction['status'],
      senderName: sender?.display_name ?? sender?.username ?? null,
      receiverName: receiver?.display_name ?? receiver?.username ?? null,
      isIncoming,
    };
  }
}
