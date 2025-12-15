import type { HomeRepository } from '../../domain/repositories/HomeRepository';
import type { Balance } from '../../domain/entities/Balance';
import type { Transaction } from '../../domain/entities/Transaction';
import { HomeRemoteDataSource } from '../datasources/HomeRemoteDataSource';

export class HomeRepositoryImpl implements HomeRepository {
  private remoteDataSource: HomeRemoteDataSource;

  constructor() {
    this.remoteDataSource = new HomeRemoteDataSource();
  }

  async getBalance(userId: string): Promise<Balance> {
    return this.remoteDataSource.getBalance(userId);
  }

  async getTransactions(
    userId: string,
    limit?: number,
    offset?: number
  ): Promise<Transaction[]> {
    return this.remoteDataSource.getTransactions(userId, limit, offset);
  }

  async refreshBalance(userId: string): Promise<Balance> {
    return this.remoteDataSource.getBalance(userId);
  }
}

