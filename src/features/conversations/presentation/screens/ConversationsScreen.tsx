import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, RefreshControl, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { UserItem } from '../components/UserItem';
import { EmptyState, LoadingSpinner, Divider } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { ConversationsRepositoryImpl } from '../../data/repositories/ConversationsRepositoryImpl';
import { GetUsersUseCase } from '../../domain/usecases/GetUsersUseCase';
import { GetOrCreateConversationUseCase } from '../../domain/usecases/GetOrCreateConversationUseCase';
import type { UserPreview } from '../../domain/entities/Conversation';
import type { MainStackParamList } from '@/core/types';
import { Logger } from '@/core/logger';

type NavigationProp = NativeStackNavigationProp<MainStackParamList, 'Conversations'>;

const repository = new ConversationsRepositoryImpl();
const getUsersUseCase = new GetUsersUseCase(repository);
const getOrCreateConversationUseCase = new GetOrCreateConversationUseCase(repository);

export const ConversationsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserPreview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchUsers = useCallback(async () => {
    if (!user?.id) return;

    try {
      const fetchedUsers = await getUsersUseCase.execute(user.id);
      setUsers(fetchedUsers);
    } catch (error) {
      Logger.error('CHAT', 'Failed to fetch users', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchUsers();
  }, [fetchUsers]);

  const handleUserPress = useCallback(
    async (selectedUser: UserPreview) => {
      if (!user?.id) return;

      try {
        const conversationId = await getOrCreateConversationUseCase.execute(
          user.id,
          selectedUser.id
        );

        navigation.navigate('Chat', {
          conversationId,
          recipientId: selectedUser.id,
          recipientName: selectedUser.displayName ?? selectedUser.username ?? undefined,
        });
      } catch (error) {
        Logger.error('CHAT', 'Failed to get/create conversation', error);
      }
    },
    [user?.id, navigation]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: UserPreview; index: number }) => (
      <UserItem user={item} onPress={handleUserPress} index={index} />
    ),
    [handleUserPress]
  );

  const keyExtractor = useCallback((item: UserPreview) => item.id, []);

  const ItemSeparator = useCallback(
    () => <Divider spacing={0} color={colors.borderLight} />,
    []
  );

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading users..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          <EmptyState
            title="No Users"
            message="No other users found. Invite someone to join!"
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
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
    flexGrow: 1,
  },
});
