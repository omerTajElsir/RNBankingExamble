export { colors, type ColorKey } from './colors';
export { spacing, borderRadius, type SpacingKey, type BorderRadiusKey } from './spacing';
export { typography, type TypographyKey } from './typography';
export { shadows, type ShadowKey } from './shadows';

// Combined theme object for convenience
export const theme = {
  colors: require('./colors').colors,
  spacing: require('./spacing').spacing,
  borderRadius: require('./spacing').borderRadius,
  typography: require('./typography').typography,
  shadows: require('./shadows').shadows,
} as const;

