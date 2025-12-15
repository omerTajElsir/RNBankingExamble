import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Avatar } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatUsername } from '@/core/utils';
import type { UserPreview } from '../../domain/entities/Conversation';

interface UserItemProps {
  user: UserPreview;
  onPress: (user: UserPreview) => void;
  index?: number;
}

export const UserItem: React.FC<UserItemProps> = ({
  user,
  onPress,
  index = 0,
}) => {
  const { displayName, username } = user;
  const name = displayName ?? username ?? 'Unknown';

  return (
    <Pressable
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={() => onPress(user)}
    >
      <Avatar name={name} size="lg" />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {username && (
          <Text style={styles.username} numberOfLines={1}>
            {formatUsername(username)}
          </Text>
        )}
      </View>

      <View style={styles.chevron}>
        <Text style={styles.chevronText}>›</Text>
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
  name: {
    ...typography.label,
    color: colors.text,
  },
  username: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.xs / 2,
  },
  chevron: {
    paddingLeft: spacing.sm,
  },
  chevronText: {
    fontSize: 24,
    color: colors.textTertiary,
  },
});
