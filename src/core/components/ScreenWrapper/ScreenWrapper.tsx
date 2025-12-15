import React, { type PropsWithChildren } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';

type AnimationType = 'fade' | 'slide' | 'none';

interface ScreenWrapperProps extends PropsWithChildren {
  animation?: AnimationType;
  backgroundColor?: string;
  style?: ViewStyle;
}

export const ScreenWrapper: React.FC<ScreenWrapperProps> = ({
  children,
  animation = 'fade',
  backgroundColor = colors.background,
  style,
}) => {
  return (
    <View style={[styles.container, { backgroundColor }, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
