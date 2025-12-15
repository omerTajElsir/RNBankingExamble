import { supabase } from '@/core/config';
import { ErrorInterceptor, PaymentError } from '@/core/errors';
import { Logger } from '@/core/logger';
import { formatAmount } from '@/core/utils';
import type { PaymentRequest, PaymentResult } from '../../domain/entities/PaymentRequest';

export class PaymentRemoteDataSource {
  async createPayment(
    senderId: string,
    request: PaymentRequest
  ): Promise<PaymentResult> {
    Logger.debug('PAYMENT', 'Creating payment transaction');

    // 1. Check sender balance
    const { data: senderData, error: senderError } = await supabase
      .from('profiles')
      .select('account_balance')
      .eq('id', senderId)
      .single();

    if (senderError) {
      throw ErrorInterceptor.intercept(senderError);
    }

    const senderBalance = senderData?.account_balance ?? 0;

    if (senderBalance < request.amount) {
      throw new PaymentError(
        'Insufficient funds',
        'PAYMENT_INSUFFICIENT_FUNDS',
        `Insufficient funds. Your balance is ${formatAmount(senderBalance)}`
      );
    }

    // 2. Create the transaction
    const { data: txData, error: txError } = await supabase
      .from('transactions')
      .insert({
        sender_id: senderId,
        receiver_id: request.recipientId,
        amount: request.amount,
        description: request.description ?? null,
        attachment_path: request.attachmentUri ?? null,
        status: 'completed',
      })
      .select('id')
      .single();

    if (txError) {
      throw ErrorInterceptor.intercept(txError);
    }

    const transactionId = txData?.id;

    // 3. Update sender balance (deduct)
    const newSenderBalance = senderBalance - request.amount;
    await supabase
      .from('profiles')
      .update({ account_balance: newSenderBalance })
      .eq('id', senderId);

    // 4. Update receiver balance (add)
    const { data: receiverData } = await supabase
      .from('profiles')
      .select('account_balance')
      .eq('id', request.recipientId)
      .single();

    const receiverBalance = receiverData?.account_balance ?? 0;
    const newReceiverBalance = receiverBalance + request.amount;

    await supabase
      .from('profiles')
      .update({ account_balance: newReceiverBalance })
      .eq('id', request.recipientId);

    // 5. Get or create conversation
    let conversationId: string;

    const { data: existingConv } = await supabase
      .from('conversations')
      .select('id')
      .or(
        `and(user1_id.eq.${senderId},user2_id.eq.${request.recipientId}),and(user1_id.eq.${request.recipientId},user2_id.eq.${senderId})`
      )
      .single();

    if (existingConv) {
      conversationId = existingConv.id;
    } else {
      const { data: newConv, error: convError } = await supabase
        .from('conversations')
        .insert({
          user1_id: senderId,
          user2_id: request.recipientId,
        })
        .select('id')
        .single();

      if (convError) {
        throw ErrorInterceptor.intercept(convError);
      }

      conversationId = newConv?.id;
    }

    // 6. Create payment message
    const messageContent = request.description
      ? `Sent ${formatAmount(request.amount)} - ${request.description}`
      : `Sent ${formatAmount(request.amount)}`;

    const { data: msgData, error: msgError } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: senderId,
        content: messageContent,
        is_payment_message: true,
        transaction_id: transactionId,
      })
      .select('id')
      .single();

    if (msgError) {
      throw ErrorInterceptor.intercept(msgError);
    }

    const messageId = msgData?.id;

    return {
      transactionId,
      messageId,
      conversationId,
      success: true,
    };
  }
}
