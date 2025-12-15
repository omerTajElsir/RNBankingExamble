import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { shadows } from '../../theme/shadows';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

type IconButtonVariant = 'default' | 'primary' | 'secondary' | 'ghost';
type IconButtonSize = 'sm' | 'md' | 'lg' | 'fab';

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  style?: ViewStyle;
}

const sizeMap: Record<IconButtonSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  fab: 56,
};

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  onPress,
  variant = 'default',
  size = 'md',
  disabled = false,
  style,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.9,
      useNativeDriver: true,
      tension: 300,
      friction: 15,
    }).start();
  };

  const handlePressOut = () => {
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

  const dimension = sizeMap[size];

  const containerStyle = [
    styles.base,
    styles[`${variant}Variant`],
    {
      width: dimension,
      height: dimension,
      borderRadius: dimension / 2,
    },
    size === 'fab' && styles.fabShadow,
    disabled && styles.disabled,
    style,
  ];

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={0.8}
      style={[containerStyle, animatedStyle]}
    >
      {icon}
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  defaultVariant: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  primaryVariant: {
    backgroundColor: colors.primary,
  },
  secondaryVariant: {
    backgroundColor: colors.secondary,
  },
  ghostVariant: {
    backgroundColor: colors.transparent,
  },
  fabShadow: {
    ...shadows.lg,
  },
  disabled: {
    opacity: 0.5,
  },
});
