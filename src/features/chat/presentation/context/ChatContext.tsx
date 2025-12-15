import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type PropsWithChildren,
} from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { ChatRepositoryImpl } from '../../data/repositories/ChatRepositoryImpl';
import { GetMessagesUseCase } from '../../domain/usecases/GetMessagesUseCase';
import { SendMessageUseCase } from '../../domain/usecases/SendMessageUseCase';
import { SubscribeToMessagesUseCase } from '../../domain/usecases/SubscribeToMessagesUseCase';
import type { Message } from '../../domain/entities/Message';
import { ErrorInterceptor, AppError } from '@/core/errors';
import { Logger } from '@/core/logger';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isSending: boolean;
  error: AppError | null;
}

interface ChatActions {
  sendMessage: (content: string) => Promise<void>;
  sendPaymentMessage: (content: string, transactionId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

interface ChatContextValue extends ChatState, ChatActions {
  conversationId: string;
  userId: string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

// Initialize repository and use cases
const chatRepository = new ChatRepositoryImpl();
const getMessagesUseCase = new GetMessagesUseCase(chatRepository);
const sendMessageUseCase = new SendMessageUseCase(chatRepository);
const subscribeUseCase = new SubscribeToMessagesUseCase(chatRepository);

interface ChatProviderProps extends PropsWithChildren {
  conversationId: string;
  userId: string;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({
  conversationId,
  userId,
  children,
}) => {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: true,
    isSending: false,
    error: null,
  });

  const channelRef = useRef<RealtimeChannel | null>(null);

  const fetchMessages = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      const messages = await getMessagesUseCase.execute(conversationId, userId);
      setState((prev) => ({ ...prev, messages, isLoading: false }));
    } catch (error) {
      Logger.error('CHAT', 'Failed to fetch messages', error);
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: ErrorInterceptor.intercept(error),
      }));
    }
  }, [conversationId, userId]);

  const handleNewMessage = useCallback((message: Message) => {
    setState((prev) => {
      // Avoid duplicates
      if (prev.messages.some((m) => m.id === message.id)) {
        return prev;
      }
      return {
        ...prev,
        messages: [...prev.messages, message],
      };
    });
  }, []);

  // Initial fetch and subscription
  useEffect(() => {
    if (!conversationId || !userId) return;

    fetchMessages();

    // Subscribe to new messages
    channelRef.current = subscribeUseCase.execute(
      conversationId,
      userId,
      handleNewMessage
    );

    return () => {
      if (channelRef.current) {
        subscribeUseCase.unsubscribe(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [conversationId, userId, fetchMessages, handleNewMessage]);

  const sendMessage = useCallback(
    async (content: string) => {
      try {
        setState((prev) => ({ ...prev, isSending: true }));
        const message = await sendMessageUseCase.execute(
          conversationId,
          userId,
          content
        );
        // Optimistically add message (will be deduplicated when realtime arrives)
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, message],
          isSending: false,
        }));
      } catch (error) {
        Logger.error('CHAT', 'Failed to send message', error);
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: ErrorInterceptor.intercept(error),
        }));
        throw error;
      }
    },
    [conversationId, userId]
  );

  const sendPaymentMessage = useCallback(
    async (content: string, transactionId: string) => {
      try {
        setState((prev) => ({ ...prev, isSending: true }));
        const message = await sendMessageUseCase.execute(
          conversationId,
          userId,
          content,
          true,
          transactionId
        );
        setState((prev) => ({
          ...prev,
          messages: [...prev.messages, message],
          isSending: false,
        }));
      } catch (error) {
        Logger.error('CHAT', 'Failed to send payment message', error);
        setState((prev) => ({
          ...prev,
          isSending: false,
          error: ErrorInterceptor.intercept(error),
        }));
        throw error;
      }
    },
    [conversationId, userId]
  );

  const refresh = useCallback(async () => {
    await fetchMessages();
  }, [fetchMessages]);

  const value = useMemo<ChatContextValue>(
    () => ({
      ...state,
      conversationId,
      userId,
      sendMessage,
      sendPaymentMessage,
      refresh,
    }),
    [state, conversationId, userId, sendMessage, sendPaymentMessage, refresh]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChatContext = (): ChatContextValue => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};

