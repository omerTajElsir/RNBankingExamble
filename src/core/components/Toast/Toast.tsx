import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Pressable, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { typography } from '../../theme/typography';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastProps {
  message: string;
  type?: ToastType;
  duration?: number;
  onDismiss: () => void;
}

const typeConfig: Record<ToastType, { bg: string; text: string; icon: string }> = {
  success: { bg: colors.successLight, text: colors.success, icon: '✓' },
  error: { bg: colors.errorLight, text: colors.error, icon: '✕' },
  warning: { bg: colors.warningLight, text: colors.warning, icon: '!' },
  info: { bg: colors.infoLight, text: colors.info, icon: 'i' },
};

export const Toast: React.FC<ToastProps> = ({
  message,
  type = 'info',
  duration = 3000,
  onDismiss,
}) => {
  const insets = useSafeAreaInsets();
  const config = typeConfig[type];
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 200,
        friction: 15,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: -100,
          useNativeDriver: true,
          tension: 200,
          friction: 15,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(onDismiss);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onDismiss, translateY, opacity]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: config.bg,
          top: insets.top + spacing.md,
          transform: [{ translateY }],
          opacity,
        },
      ]}
    >
      <Pressable onPress={onDismiss} style={styles.content}>
        <Text style={[styles.icon, { color: config.text }]}>{config.icon}</Text>
        <Text style={[styles.message, { color: config.text }]} numberOfLines={2}>
          {message}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    borderRadius: borderRadius.md,
    zIndex: 9999,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.sm,
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
    width: 24,
    height: 24,
    textAlign: 'center',
    lineHeight: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.3)',
    overflow: 'hidden',
  },
  message: {
    ...typography.body,
    flex: 1,
  },
});
