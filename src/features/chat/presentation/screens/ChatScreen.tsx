import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChatProvider, useChatContext } from '../context/ChatContext';
import { MessageList } from '../components/MessageList';
import { ChatInput } from '../components/ChatInput';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { colors } from '@/core/theme/colors';
import type { MainStackParamList } from '@/core/types';

type ChatScreenRouteProp = RouteProp<MainStackParamList, 'Chat'>;
type NavigationProp = NativeStackNavigationProp<MainStackParamList, 'Chat'>;

const ChatScreenContent: React.FC = () => {
  const route = useRoute<ChatScreenRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { messages, isLoading, isSending, sendMessage } = useChatContext();
  const { recipientId, recipientName } = route.params;

  const handleSend = useCallback(
    async (content: string) => {
      try {
        await sendMessage(content);
      } catch {
        // Error handled in context
      }
    },
    [sendMessage]
  );

  const handlePayPress = useCallback(() => {
    navigation.navigate('Payment', {
      recipientId,
      recipientName: recipientName ?? undefined,
    });
  }, [navigation, recipientId, recipientName]);

  return (
    <View style={styles.container}>
      <MessageList messages={messages} isLoading={isLoading} />
      <ChatInput
        onSend={handleSend}
        onPayPress={handlePayPress}
        isSending={isSending}
      />
    </View>
  );
};

export const ChatScreen: React.FC = () => {
  const route = useRoute<ChatScreenRouteProp>();
  const { user } = useAuth();
  const { conversationId } = route.params;

  if (!user?.id || !conversationId) {
    return null;
  }

  return (
    <ChatProvider conversationId={conversationId} userId={user.id}>
      <ChatScreenContent />
    </ChatProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
