// Database entity types mapped from schema.sql

export interface Profile {
  id: string;
  username: string | null;
  displayName: string | null;
  accountBalance: number;
}

export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: Date;
  isPaymentMessage: boolean;
  transactionId: string | null;
}

export interface Transaction {
  id: string;
  createdAt: Date;
  senderId: string;
  receiverId: string;
  amount: number;
  description: string | null;
  attachmentPath: string | null;
  status: TransactionStatus;
}

export type TransactionStatus = 'pending' | 'completed' | 'failed';

// Extended types with relations
export interface ConversationWithUsers extends Conversation {
  user1: Profile;
  user2: Profile;
  lastMessage?: Message;
}

export interface MessageWithSender extends Message {
  sender: Profile;
  transaction?: Transaction;
}

export interface TransactionWithUsers extends Transaction {
  sender: Profile;
  receiver: Profile;
}

