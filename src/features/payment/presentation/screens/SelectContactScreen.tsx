import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ContactSelector } from '../components/ContactSelector';
import { colors } from '@/core/theme/colors';
import type { PaymentStackParamList } from '@/core/types';
import type { UserPreview } from '@/features/conversations/domain/entities/Conversation';

type SelectContactRouteProp = RouteProp<PaymentStackParamList, 'SelectContact'>;
type NavigationProp = NativeStackNavigationProp<PaymentStackParamList, 'SelectContact'>;

export const SelectContactScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<SelectContactRouteProp>();
  const { amount } = route.params;

  const handleSelect = useCallback(
    (user: UserPreview) => {
      navigation.navigate('ConfirmPayment', {
        amount,
        recipientId: user.id,
        recipientName: user.displayName ?? user.username ?? 'Unknown',
      });
    },
    [navigation, amount]
  );

  return (
    <View style={styles.container}>
      <ContactSelector onSelect={handleSelect} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
