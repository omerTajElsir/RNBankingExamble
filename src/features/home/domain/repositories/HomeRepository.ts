import type { Balance } from '../entities/Balance';
import type { Transaction } from '../entities/Transaction';

export interface HomeRepository {
  /**
   * Get the current user's balance
   */
  getBalance(userId: string): Promise<Balance>;

  /**
   * Get the current user's transactions
   */
  getTransactions(userId: string, limit?: number, offset?: number): Promise<Transaction[]>;

  /**
   * Refresh balance from server
   */
  refreshBalance(userId: string): Promise<Balance>;
}

