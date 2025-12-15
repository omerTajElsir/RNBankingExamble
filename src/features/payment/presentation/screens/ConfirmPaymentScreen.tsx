import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, CommonActions } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, Card, Avatar, Input, LoadingSpinner } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { typography } from '@/core/theme/typography';
import { formatAmount } from '@/core/utils';
import { PaymentRepositoryImpl } from '../../data/repositories/PaymentRepositoryImpl';
import { CreatePaymentUseCase } from '../../domain/usecases/CreatePaymentUseCase';
import { UploadAttachmentUseCase } from '../../domain/usecases/UploadAttachmentUseCase';
import { AttachmentPicker } from '../components/AttachmentPicker';
import { PaymentSuccess } from '../components/PaymentSuccess';
import { useAuth } from '@/features/auth/presentation/hooks/useAuth';
import { ErrorInterceptor } from '@/core/errors';
import { Logger } from '@/core/logger';
import type { PaymentStackParamList, MainStackParamList } from '@/core/types';

type ConfirmPaymentRouteProp = RouteProp<PaymentStackParamList, 'ConfirmPayment'>;
type NavigationProp = NativeStackNavigationProp<PaymentStackParamList, 'ConfirmPayment'>;

const paymentRepository = new PaymentRepositoryImpl();
const createPaymentUseCase = new CreatePaymentUseCase(paymentRepository);
const uploadAttachmentUseCase = new UploadAttachmentUseCase(paymentRepository);

type ScreenState = 'confirm' | 'processing' | 'success' | 'error';

export const ConfirmPaymentScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ConfirmPaymentRouteProp>();
  const { user } = useAuth();
  const { amount, recipientId, recipientName } = route.params;

  const [description, setDescription] = useState('');
  const [attachmentUri, setAttachmentUri] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [screenState, setScreenState] = useState<ScreenState>('confirm');
  const [error, setError] = useState<string | null>(null);
  const [resultConversationId, setResultConversationId] = useState<string | null>(null);

  const handleConfirm = useCallback(async () => {
    if (!user?.id) return;

    setScreenState('processing');
    setError(null);

    try {
      // Upload attachment if present
      let attachmentPath: string | undefined;
      if (attachmentUri && attachmentName) {
        Logger.info('PAYMENT', 'Uploading attachment');
        attachmentPath = await uploadAttachmentUseCase.execute(
          user.id,
          attachmentUri,
          attachmentName
        );
      }

      // Create payment
      const result = await createPaymentUseCase.execute(user.id, {
        recipientId,
        amount,
        description: description || undefined,
        attachmentUri: attachmentPath,
      });

      setResultConversationId(result.conversationId);
      setScreenState('success');

      Logger.info('PAYMENT', 'Payment successful', { transactionId: result.transactionId });
    } catch (err) {
      const appError = ErrorInterceptor.intercept(err);
      setError(appError.userMessage);
      setScreenState('error');
    }
  }, [user?.id, recipientId, amount, description, attachmentUri, attachmentName]);

  const handleDone = useCallback(() => {
    // Navigate back to home and reset payment stack
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'EnterAmount' }],
      })
    );
    navigation.getParent()?.goBack();
  }, [navigation]);

  const handleViewChat = useCallback(() => {
    if (!resultConversationId) {
      handleDone();
      return;
    }

    // Navigate to chat
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'EnterAmount' }],
      })
    );
    
    // Get the parent navigator and navigate to chat
    const parent = navigation.getParent<NativeStackNavigationProp<MainStackParamList>>();
    parent?.navigate('Chat', {
      conversationId: resultConversationId,
      recipientId,
      recipientName,
    });
  }, [navigation, resultConversationId, recipientId, recipientName, handleDone]);

  const handleRetry = useCallback(() => {
    setScreenState('confirm');
    setError(null);
  }, []);

  if (screenState === 'processing') {
    return (
      <View style={styles.centerContainer}>
        <LoadingSpinner message="Processing payment..." />
      </View>
    );
  }

  if (screenState === 'success') {
    return (
      <PaymentSuccess
        amount={amount}
        recipientName={recipientName}
        onDone={handleDone}
        onViewChat={handleViewChat}
      />
    );
  }

  if (screenState === 'error') {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorIcon}>❌</Text>
        <Text style={styles.errorTitle}>Payment Failed</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <View style={styles.errorButtons}>
          <Button title="Try Again" onPress={handleRetry} fullWidth />
          <Button
            title="Cancel"
            onPress={handleDone}
            variant="ghost"
            fullWidth
            style={styles.cancelButton}
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Card style={styles.summaryCard}>
        <Text style={styles.label}>Sending</Text>
        <Text style={styles.amount}>{formatAmount(amount)}</Text>
      </Card>

      <Card style={styles.recipientCard}>
        <Text style={styles.label}>To</Text>
        <View style={styles.recipient}>
          <Avatar name={recipientName} size="lg" />
          <Text style={styles.recipientName}>{recipientName}</Text>
        </View>
      </Card>

      <View style={styles.section}>
        <Input
          label="Note (optional)"
          placeholder="What's this for?"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={2}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Attachment</Text>
        <AttachmentPicker
          attachmentUri={attachmentUri}
          attachmentName={attachmentName}
          onAttach={(uri, name) => {
            setAttachmentUri(uri);
            setAttachmentName(name);
          }}
          onRemove={() => {
            setAttachmentUri(null);
            setAttachmentName(null);
          }}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title={`Send ${formatAmount(amount)}`}
          onPress={handleConfirm}
          fullWidth
          size="lg"
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  summaryCard: {
    alignItems: 'center',
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  label: {
    ...typography.labelSmall,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amount: {
    ...typography.displayLarge,
    color: colors.primary,
    marginTop: spacing.sm,
  },
  recipientCard: {
    alignItems: 'center',
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  recipient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  recipientName: {
    ...typography.h3,
    color: colors.text,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.label,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  footer: {
    marginTop: spacing.xl,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  errorTitle: {
    ...typography.h2,
    color: colors.error,
    marginBottom: spacing.sm,
  },
  errorMessage: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  errorButtons: {
    width: '100%',
  },
  cancelButton: {
    marginTop: spacing.md,
  },
});
