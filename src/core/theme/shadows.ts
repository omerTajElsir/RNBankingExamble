import { Platform, ViewStyle } from 'react-native';

type ShadowStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'elevation'
>;

const createShadow = (
  elevation: number,
  offsetY: number,
  radius: number,
  opacity: number
): ShadowStyle => ({
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: offsetY,
  },
  shadowOpacity: opacity,
  shadowRadius: radius,
  elevation: Platform.OS === 'android' ? elevation : 0,
});

export const shadows = {
  /** No shadow */
  none: createShadow(0, 0, 0, 0),

  /** Subtle shadow for cards */
  sm: createShadow(2, 1, 2, 0.05),

  /** Default shadow */
  md: createShadow(4, 2, 4, 0.1),

  /** Elevated shadow */
  lg: createShadow(8, 4, 8, 0.15),

  /** High elevation shadow */
  xl: createShadow(12, 6, 12, 0.2),

  /** Maximum elevation */
  xxl: createShadow(16, 8, 16, 0.25),
} as const;

export type ShadowKey = keyof typeof shadows;

