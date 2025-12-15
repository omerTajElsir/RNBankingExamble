import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Badge } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing, borderRadius } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatTime } from '@/core/utils';
import type { Message } from '../../domain/entities/Message';

interface MessageBubbleProps {
  message: Message;
  index?: number;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  index = 0,
}) => {
  const { content, createdAt, isOwn, isPaymentMessage } = message;

  return (
    <View style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer]}>
      <View
        style={[
          styles.bubble,
          isOwn ? styles.ownBubble : styles.otherBubble,
          isPaymentMessage && styles.paymentBubble,
        ]}
      >
        {isPaymentMessage && (
          <Badge
            label="Payment"
            variant="success"
            size="sm"
            style={styles.paymentBadge}
          />
        )}
        <Text
          style={[
            styles.content,
            isOwn ? styles.ownContent : styles.otherContent,
          ]}
        >
          {content}
        </Text>
        <Text
          style={[styles.time, isOwn ? styles.ownTime : styles.otherTime]}
        >
          {formatTime(createdAt)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    maxWidth: '80%',
  },
  ownContainer: {
    alignSelf: 'flex-end',
  },
  otherContainer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  ownBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: spacing.xs,
  },
  otherBubble: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentBubble: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  paymentBadge: {
    marginBottom: spacing.xs,
  },
  content: {
    ...typography.body,
  },
  ownContent: {
    color: colors.textInverse,
  },
  otherContent: {
    color: colors.text,
  },
  time: {
    ...typography.captionSmall,
    marginTop: spacing.xs,
    alignSelf: 'flex-end',
  },
  ownTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherTime: {
    color: colors.textTertiary,
  },
});
