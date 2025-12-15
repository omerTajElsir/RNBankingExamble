import type { TransactionStatus } from '@/core/types';

export interface Transaction {
  id: string;
  createdAt: Date;
  senderId: string;
  receiverId: string;
  amount: number;
  description: string | null;
  attachmentPath: string | null;
  status: TransactionStatus;
  // Denormalized fields for display
  senderName: string | null;
  receiverName: string | null;
  isIncoming: boolean;
}

