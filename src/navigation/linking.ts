import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from '@/core/types';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['maltestapp://', 'https://maltestapp.com'],
  config: {
    screens: {
      Auth: {
        screens: {
          SignIn: 'signin',
          SignUp: 'signup',
        },
      },
      Main: {
        screens: {
          Home: 'home',
          Conversations: 'conversations',
          Chat: 'chat/:conversationId',
          Payment: {
            screens: {
              EnterAmount: 'pay',
              SelectContact: 'pay/contact',
              ConfirmPayment: 'pay/confirm',
            },
          },
        },
      },
    },
  },
};

