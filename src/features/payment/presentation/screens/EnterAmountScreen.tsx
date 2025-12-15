import React, { useCallback, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { spacing } from '@/core/theme/spacing';
import { validateAmount } from '@/core/utils';
import { PaymentProvider, usePaymentContext } from '../context/PaymentContext';
import { AmountInput } from '../components/AmountInput';
import type { PaymentStackParamList } from '@/core/types';

type EnterAmountRouteProp = RouteProp<PaymentStackParamList, 'EnterAmount'>;
type NavigationProp = NativeStackNavigationProp<PaymentStackParamList, 'EnterAmount'>;

const EnterAmountContent: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EnterAmountRouteProp>();
  const { amount, setAmount, recipientId, recipientName } = usePaymentContext();
  const [error, setError] = useState<string | null>(null);

  const hasRecipient = !!recipientId;

  const handleContinue = useCallback(() => {
    if (!amount) {
      setError('Please enter an amount');
      return;
    }

    const validation = validateAmount(amount);
    if (!validation.isValid) {
      setError(validation.error ?? 'Invalid amount');
      return;
    }

    setError(null);

    if (hasRecipient) {
      // Skip contact selection, go directly to confirm
      navigation.navigate('ConfirmPayment', {
        amount,
        recipientId: recipientId!,
        recipientName: recipientName ?? 'Unknown',
      });
    } else {
      // Go to contact selection
      navigation.navigate('SelectContact', { amount });
    }
  }, [amount, hasRecipient, recipientId, recipientName, navigation]);

  const handleAmountChange = useCallback(
    (newAmount: number) => {
      setAmount(newAmount);
      setError(null);
    },
    [setAmount]
  );

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <AmountInput
          value={amount}
          onChange={handleAmountChange}
          error={error}
        />
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue"
          onPress={handleContinue}
          fullWidth
          disabled={!amount || amount <= 0}
        />
      </View>
    </View>
  );
};

export const EnterAmountScreen: React.FC = () => {
  const route = useRoute<EnterAmountRouteProp>();
  const { recipientId, recipientName } = route.params ?? {};

  return (
    <PaymentProvider
      initialRecipientId={recipientId}
      initialRecipientName={recipientName}
    >
      <EnterAmountContent />
    </PaymentProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  footer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
});
