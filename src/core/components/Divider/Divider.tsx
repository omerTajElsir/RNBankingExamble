import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  thickness?: number;
  color?: string;
  spacing?: number;
  style?: ViewStyle;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  thickness = 1,
  color = colors.border,
  spacing: spacingProp,
  style,
}) => {
  const marginValue = spacingProp ?? spacing.md;

  const dividerStyle: ViewStyle =
    orientation === 'horizontal'
      ? {
          height: thickness,
          width: '100%',
          marginVertical: marginValue,
        }
      : {
          width: thickness,
          height: '100%',
          marginHorizontal: marginValue,
        };

  return (
    <View style={[styles.base, dividerStyle, { backgroundColor: color }, style]} />
  );
};

const styles = StyleSheet.create({
  base: {},
});

