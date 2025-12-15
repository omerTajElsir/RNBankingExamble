import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatCurrency } from '@/core/utils';
import type { Balance } from '../../domain/entities/Balance';

interface BalanceCardProps {
  balance: Balance | null;
  userName?: string | null;
  isLoading?: boolean;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  balance,
  userName,
  isLoading = false,
}) => {
  const greeting = getGreeting();
  const displayName = userName ?? 'there';

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>
        {greeting}, {displayName}!
      </Text>

      <Card style={styles.card} variant="elevated">
        <Text style={styles.label}>Available Balance</Text>
        {isLoading ? (
          <View style={styles.skeletonAmount} />
        ) : (
          <Text style={styles.amount}>
            {formatCurrency(balance?.amount ?? 0)}
          </Text>
        )}
        <Text style={styles.currency}>{balance?.currency ?? 'USD'}</Text>
      </Card>
    </View>
  );
};

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  greeting: {
    ...typography.h3,
    color: colors.textInverse,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    padding: spacing.xl,
    alignItems: 'center',
  },
  label: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amount: {
    ...typography.displayLarge,
    color: colors.text,
    marginVertical: spacing.sm,
  },
  currency: {
    ...typography.caption,
    color: colors.textTertiary,
  },
  skeletonAmount: {
    width: 200,
    height: 56,
    backgroundColor: colors.borderLight,
    borderRadius: 8,
    marginVertical: spacing.sm,
  },
});
