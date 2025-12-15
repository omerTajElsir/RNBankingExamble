import React from 'react';
import { StatusBar, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '@/features/auth/presentation/context/AuthContext';
import { RootNavigator, linking } from '@/navigation';
import { ErrorBoundary } from '@/core/components';
import { colors } from '@/core/theme/colors';
import { Logger } from '@/core/logger';

// Ignore specific warnings in development
if (__DEV__) {
  LogBox.ignoreLogs([
    'Non-serializable values were found in the navigation state',
  ]);
}

const App: React.FC = () => {
  const handleError = (error: Error) => {
    Logger.error('GENERAL', 'App error boundary caught error', {
      message: error.message,
      stack: error.stack,
    });
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary onError={handleError}>
        <SafeAreaProvider>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={colors.background}
            translucent={false}
          />
          <AuthProvider>
            <NavigationContainer
              linking={linking}
              onStateChange={(state) => {
                if (__DEV__) {
                  Logger.debug('NAVIGATION', 'Navigation state changed', {
                    routes: state?.routes.map((r) => r.name),
                  });
                }
              }}
            >
              <RootNavigator />
            </NavigationContainer>
          </AuthProvider>
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
};

export default App;
