import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Avatar, Badge } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatAmount, formatRelativeTime } from '@/core/utils';
import type { Transaction } from '../../domain/entities/Transaction';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
  index?: number;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({
  transaction,
  onPress,
  index = 0,
}) => {
  const {
    amount,
    isIncoming,
    senderName,
    receiverName,
    description,
    createdAt,
    status,
  } = transaction;

  const contactName = isIncoming ? senderName : receiverName;
  const amountDisplay = `${isIncoming ? '+' : '-'}${formatAmount(amount)}`;
  const amountColor = isIncoming ? colors.success : colors.text;

  const handlePress = () => {
    onPress?.(transaction);
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      onPress={handlePress}
    >
      <Avatar name={contactName} size="md" />

      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={styles.name} numberOfLines={1}>
            {contactName ?? 'Unknown'}
          </Text>
          <Text style={[styles.amount, { color: amountColor }]}>
            {amountDisplay}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.description} numberOfLines={1}>
            {description ?? (isIncoming ? 'Received' : 'Sent')}
          </Text>
          <Text style={styles.time}>{formatRelativeTime(createdAt)}</Text>
        </View>

        {status !== 'completed' && (
          <Badge
            label={status}
            variant={status === 'pending' ? 'warning' : 'error'}
            size="sm"
            style={styles.badge}
          />
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  pressed: {
    backgroundColor: colors.borderLight,
  },
  content: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    ...typography.label,
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  amount: {
    ...typography.label,
    fontWeight: '600',
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
    marginTop: spacing.xs,
  },
  time: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
  badge: {
    marginTop: spacing.xs,
  },
});
