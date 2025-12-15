import type { AuthRepository } from '../repositories/AuthRepository';

export class SignOutUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(): Promise<void> {
    // Sign out from Supabase
    await this.authRepository.signOut();

    // Clear session from secure storage
    await this.authRepository.clearSession();
  }
}

