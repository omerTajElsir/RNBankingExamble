import type { User } from '../../domain/entities/User';
import type { Profile } from '@/core/types';

export class UserMapper {
  static fromProfile(profile: Profile, email: string): User {
    return {
      id: profile.id,
      email,
      username: profile.username,
      displayName: profile.displayName,
      accountBalance: profile.accountBalance,
    };
  }

  static toProfile(user: User): Omit<Profile, 'id'> & { id: string } {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      accountBalance: user.accountBalance,
    };
  }
}

