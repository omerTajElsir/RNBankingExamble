export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: Date;
  isPaymentMessage: boolean;
  transactionId: string | null;
  // Denormalized for display
  senderName: string | null;
  isOwn: boolean;
}

export interface PaymentMessageData {
  transactionId: string;
  amount: number;
  status: string;
}

