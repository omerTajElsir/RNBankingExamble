import type { HomeRepository } from '../repositories/HomeRepository';
import type { Balance } from '../entities/Balance';

export class GetBalanceUseCase {
  constructor(private readonly homeRepository: HomeRepository) {}

  async execute(userId: string): Promise<Balance> {
    return this.homeRepository.getBalance(userId);
  }
}

