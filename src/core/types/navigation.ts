import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Profile } from './entities';

// Auth Stack
export type AuthStackParamList = {
  SignIn: undefined;
  SignUp: undefined;
};

// Main Stack
export type MainStackParamList = {
  Home: undefined;
  Conversations: undefined;
  Chat: {
    conversationId: string;
    recipientId: string;
    recipientName?: string;
  };
  Payment: {
    recipientId?: string;
    recipientName?: string;
  };
};

// Payment Stack (nested in Main)
export type PaymentStackParamList = {
  EnterAmount: {
    recipientId?: string;
    recipientName?: string;
  };
  SelectContact: {
    amount: number;
  };
  ConfirmPayment: {
    amount: number;
    recipientId: string;
    recipientName: string;
  };
};

// Root Stack
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

// Screen Props Types
export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type MainStackScreenProps<T extends keyof MainStackParamList> =
  NativeStackScreenProps<MainStackParamList, T>;

export type PaymentStackScreenProps<T extends keyof PaymentStackParamList> =
  NativeStackScreenProps<PaymentStackParamList, T>;

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

// Navigation helper types
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

