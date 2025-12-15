import { Platform, TextStyle } from 'react-native';

// Base text style with Android fixes
const baseTextStyle: TextStyle = {
  includeFontPadding: false, // Android fix for consistent line heights
  textAlignVertical: 'center',
};

export const typography = {
  // Display styles
  displayLarge: {
    ...baseTextStyle,
    fontSize: 48,
    lineHeight: 56, // Absolute line height
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  displayMedium: {
    ...baseTextStyle,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '700' as const,
    letterSpacing: -0.25,
  },

  // Heading styles
  h1: {
    ...baseTextStyle,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700' as const,
  },
  h2: {
    ...baseTextStyle,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '600' as const,
  },
  h3: {
    ...baseTextStyle,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600' as const,
  },
  h4: {
    ...baseTextStyle,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600' as const,
  },

  // Body styles
  bodyLarge: {
    ...baseTextStyle,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400' as const,
  },
  body: {
    ...baseTextStyle,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  bodySmall: {
    ...baseTextStyle,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },

  // Label styles
  labelLarge: {
    ...baseTextStyle,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },
  label: {
    ...baseTextStyle,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
  labelSmall: {
    ...baseTextStyle,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
  },

  // Caption styles
  caption: {
    ...baseTextStyle,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  captionSmall: {
    ...baseTextStyle,
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '400' as const,
  },

  // Button text
  button: {
    ...baseTextStyle,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600' as const,
  },
  buttonSmall: {
    ...baseTextStyle,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600' as const,
  },
} as const;

export type TypographyKey = keyof typeof typography;

