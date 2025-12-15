import type { AuthRepository } from '../repositories/AuthRepository';
import type { AuthCredentials, AuthSession } from '../entities/User';
import { ValidationError } from '@/core/errors';
import { validateEmail, validateRequired } from '@/core/utils';

export class SignInUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(credentials: AuthCredentials): Promise<AuthSession> {
    // Validate inputs
    const emailValidation = validateEmail(credentials.email);
    if (!emailValidation.isValid) {
      throw new ValidationError(emailValidation.error!);
    }

    const passwordValidation = validateRequired(credentials.password, 'Password');
    if (!passwordValidation.isValid) {
      throw new ValidationError(passwordValidation.error!);
    }

    // Perform sign in
    const session = await this.authRepository.signIn(credentials);

    // Save session to secure storage
    await this.authRepository.saveSession(session);

    return session;
  }
}

