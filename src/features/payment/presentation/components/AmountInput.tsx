import React, { useState, useCallback, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Animated } from 'react-native';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { PAYMENT } from '@/core/constants';

interface AmountInputProps {
  value: number | null;
  onChange: (amount: number) => void;
  error?: string | null;
}

export const AmountInput: React.FC<AmountInputProps> = ({
  value,
  onChange,
  error,
}) => {
  const [inputValue, setInputValue] = useState(value?.toString() ?? '');
  const scale = useRef(new Animated.Value(1)).current;

  const handleChange = useCallback(
    (text: string) => {
      // Allow only numbers and one decimal point
      const cleaned = text.replace(/[^0-9.]/g, '');
      const parts = cleaned.split('.');
      const formatted = parts.length > 2
        ? `${parts[0]}.${parts.slice(1).join('')}`
        : cleaned;

      // Limit to 2 decimal places
      const [whole, decimal] = formatted.split('.');
      const finalValue = decimal !== undefined
        ? `${whole}.${decimal.slice(0, 2)}`
        : formatted;

      setInputValue(finalValue);

      const numValue = parseFloat(finalValue);
      if (!isNaN(numValue) && numValue > 0) {
        onChange(numValue);
      }
    },
    [onChange]
  );

  const handleFocus = () => {
    Animated.spring(scale, {
      toValue: 1.05,
      useNativeDriver: true,
      tension: 300,
      friction: 15,
    }).start();
  };

  const handleBlur = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 15,
    }).start();
  };

  const animatedStyle = {
    transform: [{ scale }],
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Enter Amount</Text>

      <Animated.View style={[styles.inputContainer, animatedStyle]}>
        <Text style={styles.currency}>{PAYMENT.CURRENCY_SYMBOL}</Text>
        <TextInput
          style={styles.input}
          value={inputValue}
          onChangeText={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={colors.textTertiary}
          maxLength={10}
          selectTextOnFocus
        />
      </Animated.View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.hint}>
        Min: {PAYMENT.CURRENCY_SYMBOL}{PAYMENT.MIN_AMOUNT.toFixed(2)} • Max: {PAYMENT.CURRENCY_SYMBOL}{PAYMENT.MAX_AMOUNT.toLocaleString()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  label: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.xl,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  currency: {
    ...typography.displayLarge,
    color: colors.textSecondary,
    marginRight: spacing.xs,
  },
  input: {
    ...typography.displayLarge,
    color: colors.text,
    minWidth: 150,
    textAlign: 'center',
  },
  error: {
    ...typography.bodySmall,
    color: colors.error,
    marginTop: spacing.sm,
  },
  hint: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: spacing.lg,
  },
});
