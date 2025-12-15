import React, { useCallback } from 'react';
import { View, Text, StyleSheet, RefreshControl, FlatList } from 'react-native';
import { TransactionItem } from './TransactionItem';
import { EmptyState, LoadingSpinner, Divider } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import type { Transaction } from '../../domain/entities/Transaction';

interface TransactionListProps {
  transactions: Transaction[];
  isLoading: boolean;
  isRefreshing: boolean;
  hasMore: boolean;
  onRefresh: () => void;
  onLoadMore: () => void;
  onTransactionPress?: (transaction: Transaction) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  isLoading,
  isRefreshing,
  hasMore,
  onRefresh,
  onLoadMore,
  onTransactionPress,
}) => {
  const renderItem = useCallback(
    ({ item, index }: { item: Transaction; index: number }) => (
      <TransactionItem
        transaction={item}
        onPress={onTransactionPress}
        index={index}
      />
    ),
    [onTransactionPress]
  );

  const keyExtractor = useCallback((item: Transaction) => item.id, []);

  const ItemSeparator = useCallback(
    () => <Divider spacing={0} color={colors.borderLight} />,
    []
  );

  const ListHeader = useCallback(
    () => (
      <View style={styles.header}>
        <Text style={styles.title}>Recent Transactions</Text>
      </View>
    ),
    []
  );

  const ListEmpty = useCallback(() => {
    if (isLoading) {
      return <LoadingSpinner message="Loading transactions..." />;
    }

    return (
      <EmptyState
        title="No Transactions"
        message="Your transactions will appear here"
      />
    );
  }, [isLoading]);

  const ListFooter = useCallback(() => {
    if (!hasMore || transactions.length === 0) return null;

    return (
      <View style={styles.footer}>
        <LoadingSpinner size="small" />
      </View>
    );
  }, [hasMore, transactions.length]);

  return (
    <View style={styles.container}>
      <FlatList
        data={transactions}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={ItemSeparator}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={ListEmpty}
        ListFooterComponent={ListFooter}
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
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
    paddingBottom: spacing.xxxl,
    flexGrow: 1,
  },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h4,
    color: colors.text,
  },
  footer: {
    padding: spacing.lg,
    alignItems: 'center',
  },
});
