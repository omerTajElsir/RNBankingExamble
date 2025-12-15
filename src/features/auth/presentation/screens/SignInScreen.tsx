import React from 'react';
import { SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthForm } from '../components/AuthForm';
import { useAuth } from '../hooks/useAuth';
import { colors } from '@/core/theme/colors';
import type { AuthStackParamList } from '@/core/types';

type NavigationProp = NativeStackNavigationProp<AuthStackParamList, 'SignIn'>;

export const SignInScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { signIn, isLoading, error, clearError } = useAuth();

  const handleSubmit = async (data: { email: string; password: string }) => {
    await signIn(data);
  };

  const handleToggleMode = () => {
    clearError();
    navigation.navigate('SignUp');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthForm
            mode="signIn"
            onSubmit={handleSubmit}
            onToggleMode={handleToggleMode}
            isLoading={isLoading}
            error={error?.userMessage ?? null}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
});

