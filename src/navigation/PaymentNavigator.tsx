import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { PaymentStackParamList } from '@/core/types';
import { colors } from '@/core/theme/colors';

// Placeholder screens - will be implemented in payment phase
import { EnterAmountScreen } from '@/features/payment/presentation/screens/EnterAmountScreen';
import { SelectContactScreen } from '@/features/payment/presentation/screens/SelectContactScreen';
import { ConfirmPaymentScreen } from '@/features/payment/presentation/screens/ConfirmPaymentScreen';

const Stack = createNativeStackNavigator<PaymentStackParamList>();

export const PaymentNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="EnterAmount"
        component={EnterAmountScreen}
        options={{ title: 'Enter Amount' }}
      />
      <Stack.Screen
        name="SelectContact"
        component={SelectContactScreen}
        options={{ title: 'Select Contact' }}
      />
      <Stack.Screen
        name="ConfirmPayment"
        component={ConfirmPaymentScreen}
        options={{ title: 'Confirm Payment' }}
      />
    </Stack.Navigator>
  );
};

