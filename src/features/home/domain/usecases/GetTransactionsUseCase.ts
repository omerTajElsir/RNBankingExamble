import type { HomeRepository } from '../repositories/HomeRepository';
import type { Transaction } from '../entities/Transaction';
import { PAGINATION } from '@/core/constants';

export class GetTransactionsUseCase {
  constructor(private readonly homeRepository: HomeRepository) {}

  async execute(
    userId: string,
    page: number = 0,
    pageSize: number = PAGINATION.DEFAULT_PAGE_SIZE
  ): Promise<Transaction[]> {
    const offset = page * pageSize;
    return this.homeRepository.getTransactions(userId, pageSize, offset);
  }
}

