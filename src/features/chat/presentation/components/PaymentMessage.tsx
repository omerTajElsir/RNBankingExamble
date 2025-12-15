import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, Badge } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatAmount } from '@/core/utils';

interface PaymentMessageProps {
  amount: number;
  status: string;
  isOwn: boolean;
  senderName?: string | null;
  receiverName?: string | null;
}

export const PaymentMessage: React.FC<PaymentMessageProps> = ({
  amount,
  status,
  isOwn,
  senderName,
  receiverName,
}) => {
  const statusVariant = status === 'completed' ? 'success' : status === 'pending' ? 'warning' : 'error';
  const message = isOwn
    ? `You sent ${formatAmount(amount)} to ${receiverName ?? 'someone'}`
    : `${senderName ?? 'Someone'} sent you ${formatAmount(amount)}`;

  return (
    <Card style={styles.container} variant="outlined">
      <View style={styles.header}>
        <Text style={styles.icon}>💸</Text>
        <Badge label={status} variant={statusVariant} size="sm" />
      </View>
      <Text style={styles.amount}>{formatAmount(amount)}</Text>
      <Text style={styles.message}>{message}</Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
    padding: spacing.md,
    maxWidth: 280,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  icon: {
    fontSize: 24,
  },
  amount: {
    ...typography.h2,
    color: colors.success,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.bodySmall,
    color: colors.text,
    textAlign: 'center',
  },
});

