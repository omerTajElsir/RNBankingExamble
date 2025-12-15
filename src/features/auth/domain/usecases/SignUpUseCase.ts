import type { AuthRepository } from '../repositories/AuthRepository';
import type { SignUpData, AuthSession } from '../entities/User';
import { ValidationError } from '@/core/errors';
import { validateEmail, validatePassword, validateUsername } from '@/core/utils';

export class SignUpUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(data: SignUpData): Promise<AuthSession> {
    // Validate inputs
    const emailValidation = validateEmail(data.email);
    if (!emailValidation.isValid) {
      throw new ValidationError(emailValidation.error!);
    }

    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.isValid) {
      throw new ValidationError(passwordValidation.error!);
    }

    if (data.username) {
      const usernameValidation = validateUsername(data.username);
      if (!usernameValidation.isValid) {
        throw new ValidationError(usernameValidation.error!);
      }
    }

    // Perform sign up
    const session = await this.authRepository.signUp(data);

    // Save session to secure storage
    await this.authRepository.saveSession(session);

    return session;
  }
}

