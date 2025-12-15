import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { IconButton } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { HomeProvider, useHomeContext } from '../context/HomeContext';
import { BalanceCard } from '../components/BalanceCard';
import { TransactionList } from '../components/TransactionList';
import type { MainStackParamList } from '@/core/types';
import type { Transaction } from '../../domain/entities/Transaction';

type NavigationProp = NativeStackNavigationProp<MainStackParamList, 'Home'>;

const HomeScreenContent: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, signOut } = useAuth();
  const {
    balance,
    transactions,
    isLoading,
    isRefreshing,
    hasMore,
    refresh,
    loadMore,
  } = useHomeContext();

  const handleTransactionPress = (transaction: Transaction) => {
    // Navigate to chat with the other user
    const otherUserId = transaction.isIncoming
      ? transaction.senderId
      : transaction.receiverId;
    const otherUserName = transaction.isIncoming
      ? transaction.senderName
      : transaction.receiverName;

    navigation.navigate('Chat', {
      conversationId: '', // Will be resolved in Chat screen
      recipientId: otherUserId,
      recipientName: otherUserName ?? undefined,
    });
  };

  const handleConversationsPress = () => {
    navigation.navigate('Conversations');
  };

  const handlePayPress = () => {
    navigation.navigate('Payment', {});
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <BalanceCard
        balance={balance}
        userName={user?.displayName ?? user?.username}
        isLoading={isLoading && !balance}
      />

      <TransactionList
        transactions={transactions}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        hasMore={hasMore}
        onRefresh={refresh}
        onLoadMore={loadMore}
        onTransactionPress={handleTransactionPress}
      />

      <View style={styles.fabContainer}>
        <IconButton
          icon={<FABPayIcon />}
          onPress={handlePayPress}
          variant="secondary"
          size="fab"
          style={styles.fabPay}
        />
        <IconButton
          icon={<FABChatIcon />}
          onPress={handleConversationsPress}
          variant="primary"
          size="fab"
        />
      </View>
    </SafeAreaView>
  );
};

// Simple FAB icons using Text
const FABChatIcon: React.FC = () => (
  <View style={fabStyles.icon}>
    <View style={fabStyles.chatBubble}>
      <View style={fabStyles.chatDot} />
      <View style={fabStyles.chatDot} />
      <View style={fabStyles.chatDot} />
    </View>
  </View>
);

const FABPayIcon: React.FC = () => (
  <View style={fabStyles.icon}>
    <View style={fabStyles.dollarSign} />
  </View>
);

const fabStyles = StyleSheet.create({
  icon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatBubble: {
    flexDirection: 'row',
    gap: 3,
    alignItems: 'center',
  },
  chatDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textInverse,
  },
  dollarSign: {
    width: 12,
    height: 18,
    borderWidth: 2,
    borderColor: colors.textInverse,
    borderRadius: 4,
  },
});

export const HomeScreen: React.FC = () => {
  return (
    <HomeProvider>
      <HomeScreenContent />
    </HomeProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fabContainer: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    gap: spacing.md,
  },
  fabPay: {
    backgroundColor: colors.secondary,
  },
});
