import React, { useCallback, useRef, useEffect } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { MessageBubble } from './MessageBubble';
import { EmptyState, LoadingSpinner } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import type { Message } from '../../domain/entities/Message';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isLoading,
}) => {
  const listRef = useRef<FlatList<Message>>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > 0 && listRef.current) {
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const renderItem = useCallback(
    ({ item, index }: { item: Message; index: number }) => (
      <MessageBubble message={item} index={index} />
    ),
    []
  );

  const keyExtractor = useCallback((item: Message) => item.id, []);

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading messages..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={
          <EmptyState
            title="No Messages"
            message="Send a message to start the conversation"
            style={styles.emptyState}
          />
        }
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingVertical: spacing.md,
    flexGrow: 1,
  },
  emptyState: {
    marginTop: spacing.xxxl,
  },
});
