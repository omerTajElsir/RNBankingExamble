import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  primary: { bg: colors.primaryFaded, text: colors.primary },
  secondary: { bg: colors.secondaryFaded, text: colors.secondary },
  success: { bg: colors.successLight, text: colors.success },
  warning: { bg: colors.warningLight, text: colors.warning },
  error: { bg: colors.errorLight, text: colors.error },
  info: { bg: colors.infoLight, text: colors.info },
};

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'md',
  style,
}) => {
  const { bg, text } = variantColors[variant];

  return (
    <View
      style={[
        styles.container,
        styles[`${size}Container`],
        { backgroundColor: bg },
        style,
      ]}
    >
      <Text style={[styles.label, styles[`${size}Label`], { color: text }]}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    borderRadius: borderRadius.full,
  },
  smContainer: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
  },
  mdContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    fontWeight: '600',
  },
  smLabel: {
    ...typography.captionSmall,
  },
  mdLabel: {
    ...typography.caption,
  },
});

