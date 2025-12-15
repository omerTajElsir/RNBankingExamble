import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Button } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatAmount } from '@/core/utils';

interface PaymentSuccessProps {
  amount: number;
  recipientName: string;
  onDone: () => void;
  onViewChat: () => void;
}

export const PaymentSuccess: React.FC<PaymentSuccessProps> = ({
  amount,
  recipientName,
  onDone,
  onViewChat,
}) => {
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const confettiOpacity = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animate checkmark
    Animated.sequence([
      Animated.delay(200),
      Animated.spring(checkmarkScale, {
        toValue: 1.2,
        useNativeDriver: true,
        tension: 300,
        friction: 10,
      }),
      Animated.spring(checkmarkScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 15,
      }),
    ]).start();

    // Animate confetti
    Animated.delay(400).start(() => {
      Animated.spring(confettiOpacity, {
        toValue: 1,
        useNativeDriver: true,
        tension: 200,
        friction: 15,
      }).start();
    });

    // Fade in content
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [checkmarkScale, confettiOpacity, fadeAnim]);

  const checkmarkStyle = {
    transform: [{ scale: checkmarkScale }],
  };

  const confettiStyle = {
    opacity: confettiOpacity,
  };

  const contentStyle = {
    opacity: fadeAnim,
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.iconContainer, checkmarkStyle]}>
        <View style={styles.checkmark}>
          <Text style={styles.checkmarkText}>✓</Text>
        </View>
      </Animated.View>

      <Animated.View style={contentStyle}>
        <Text style={styles.title}>Payment Sent!</Text>
      </Animated.View>

      <Animated.View style={contentStyle}>
        <Text style={styles.amount}>{formatAmount(amount)}</Text>
        <Text style={styles.subtitle}>sent to {recipientName}</Text>
      </Animated.View>

      <Animated.View style={[styles.confetti, confettiStyle]}>
        <Text style={styles.confettiEmoji}>🎉</Text>
      </Animated.View>

      <Animated.View style={[styles.buttons, contentStyle]}>
        <Button
          title="View in Chat"
          onPress={onViewChat}
          variant="outline"
          fullWidth
          style={styles.button}
        />
        <Button
          title="Done"
          onPress={onDone}
          fullWidth
          style={styles.button}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  iconContainer: {
    marginBottom: spacing.xl,
  },
  checkmark: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    fontSize: 48,
    color: colors.textInverse,
    fontWeight: '700',
  },
  title: {
    ...typography.h1,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  amount: {
    ...typography.displayLarge,
    color: colors.success,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  confetti: {
    position: 'absolute',
    top: '20%',
  },
  confettiEmoji: {
    fontSize: 48,
  },
  buttons: {
    position: 'absolute',
    bottom: spacing.xxl,
    left: spacing.xl,
    right: spacing.xl,
    gap: spacing.md,
  },
  button: {
    marginTop: spacing.sm,
  },
});
