import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { Avatar, Input, LoadingSpinner, Divider } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatUsername } from '@/core/utils';
import { useDebounce } from '@/core/hooks';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { ConversationsRepositoryImpl } from '@/features/conversations/data/repositories/ConversationsRepositoryImpl';
import { GetUsersUseCase } from '@/features/conversations/domain/usecases/GetUsersUseCase';
import type { UserPreview } from '@/features/conversations/domain/entities/Conversation';

interface ContactSelectorProps {
  onSelect: (user: UserPreview) => void;
}

const repository = new ConversationsRepositoryImpl();
const getUsersUseCase = new GetUsersUseCase(repository);

export const ContactSelector: React.FC<ContactSelectorProps> = ({
  onSelect,
}) => {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserPreview[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserPreview[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const debouncedQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user?.id) return;

      try {
        const fetchedUsers = await getUsersUseCase.execute(user.id);
        setUsers(fetchedUsers);
        setFilteredUsers(fetchedUsers);
      } catch {
        // Handle error
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [user?.id]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setFilteredUsers(users);
      return;
    }

    const query = debouncedQuery.toLowerCase();
    const filtered = users.filter(
      (u) =>
        u.displayName?.toLowerCase().includes(query) ||
        u.username?.toLowerCase().includes(query)
    );
    setFilteredUsers(filtered);
  }, [debouncedQuery, users]);

  const renderItem = useCallback(
    ({ item }: { item: UserPreview }) => (
      <Pressable
        style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
        onPress={() => onSelect(item)}
      >
        <Avatar name={item.displayName ?? item.username} size="md" />
        <View style={styles.itemContent}>
          <Text style={styles.itemName}>
            {item.displayName ?? item.username ?? 'Unknown'}
          </Text>
          {item.username && (
            <Text style={styles.itemUsername}>{formatUsername(item.username)}</Text>
          )}
        </View>
      </Pressable>
    ),
    [onSelect]
  );

  const keyExtractor = useCallback((item: UserPreview) => item.id, []);

  if (isLoading) {
    return <LoadingSpinner fullScreen message="Loading contacts..." />;
  }

  return (
    <View style={styles.container}>
      <Input
        placeholder="Search contacts..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        containerStyle={styles.search}
      />

      <FlatList
        data={filteredUsers}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={() => <Divider spacing={0} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No contacts found</Text>
          </View>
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
  search: {
    margin: spacing.md,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  itemPressed: {
    backgroundColor: colors.borderLight,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    ...typography.label,
    color: colors.text,
  },
  itemUsername: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  empty: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
