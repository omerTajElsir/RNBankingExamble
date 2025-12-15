export const API_ROUTES = {
  // Auth
  AUTH: {
    SIGN_IN: '/auth/v1/token',
    SIGN_UP: '/auth/v1/signup',
    SIGN_OUT: '/auth/v1/logout',
    REFRESH: '/auth/v1/token?grant_type=refresh_token',
  },

  // Profiles
  PROFILES: {
    BASE: 'profiles',
    BY_ID: (id: string) => `profiles?id=eq.${id}`,
    BY_USERNAME: (username: string) => `profiles?username=eq.${username}`,
  },

  // Transactions
  TRANSACTIONS: {
    BASE: 'transactions',
    BY_USER: (userId: string) =>
      `transactions?or=(sender_id.eq.${userId},receiver_id.eq.${userId})&order=created_at.desc`,
  },

  // Conversations
  CONVERSATIONS: {
    BASE: 'conversations',
    BY_USER: (userId: string) =>
      `conversations?or=(user1_id.eq.${userId},user2_id.eq.${userId})&order=created_at.desc`,
  },

  // Messages
  MESSAGES: {
    BASE: 'messages',
    BY_CONVERSATION: (conversationId: string) =>
      `messages?conversation_id=eq.${conversationId}&order=created_at.asc`,
  },

  // Storage
  STORAGE: {
    ATTACHMENTS_BUCKET: 'attachments',
  },
} as const;

