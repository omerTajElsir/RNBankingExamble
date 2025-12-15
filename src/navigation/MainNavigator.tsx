import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { MainStackParamList } from '@/core/types';
import { colors } from '@/core/theme/colors';

// Placeholder screens - will be implemented in later phases
import { HomeScreen } from '@/features/home/presentation/screens/HomeScreen';
import { ConversationsScreen } from '@/features/conversations/presentation/screens/ConversationsScreen';
import { ChatScreen } from '@/features/chat/presentation/screens/ChatScreen';
import { PaymentNavigator } from './PaymentNavigator';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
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
        name="Home"
        component={HomeScreen}
        options={{ title: 'Home', headerShown: false }}
      />
      <Stack.Screen
        name="Conversations"
        component={ConversationsScreen}
        options={{ title: 'Messages' }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={({ route }) => ({
          title: route.params.recipientName ?? 'Chat',
        })}
      />
      <Stack.Screen
        name="Payment"
        component={PaymentNavigator}
        options={{
          presentation: 'modal',
          headerShown: false,
          animation: 'slide_from_bottom',
        }}
      />
    </Stack.Navigator>
  );
};

