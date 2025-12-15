import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { colors } from '@/core/theme/colors';
import { spacing, borderRadius } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { shadows } from '@/core/theme/shadows';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

interface ChatInputProps {
  onSend: (message: string) => void;
  onPayPress: () => void;
  isSending: boolean;
  disabled?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  onPayPress,
  isSending,
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const sendScale = useRef(new Animated.Value(1)).current;

  const handleSend = () => {
    if (!message.trim() || isSending || disabled) return;

    Animated.sequence([
      Animated.spring(sendScale, {
        toValue: 0.9,
        useNativeDriver: true,
        tension: 300,
        friction: 15,
      }),
      Animated.spring(sendScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 300,
        friction: 15,
      }),
    ]).start();

    onSend(message.trim());
    setMessage('');
  };

  const sendAnimatedStyle = {
    transform: [{ scale: sendScale }],
  };

  const canSend = message.trim().length > 0 && !isSending && !disabled;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.payButton}
          onPress={onPayPress}
          disabled={disabled}
        >
          <Text style={styles.payIcon}>$</Text>
        </TouchableOpacity>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={1000}
            editable={!disabled}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
        </View>

        <AnimatedTouchable
          style={[
            styles.sendButton,
            canSend && styles.sendButtonActive,
            sendAnimatedStyle,
          ]}
          onPress={handleSend}
          disabled={!canSend}
        >
          <Text
            style={[styles.sendIcon, canSend && styles.sendIconActive]}
          >
            ↑
          </Text>
        </AnimatedTouchable>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    gap: spacing.sm,
    ...shadows.sm,
  },
  payButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payIcon: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.secondary,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: colors.borderLight,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 120,
  },
  input: {
    ...typography.body,
    color: colors.text,
    maxHeight: 100,
    padding: 0,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.full,
    backgroundColor: colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: colors.primary,
  },
  sendIcon: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textTertiary,
  },
  sendIconActive: {
    color: colors.textInverse,
  },
});
