export const typography = {
  fontSize: {
    xs: 11,
    sm: 12,
    base: 16,
    lg: 18,
    xl: 34,
  },
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
  },
  letterSpacing: {
    tight: 0.4,
    normal: 0.6,
    wide: 1.6,
    wider: 2.2,
    widest: 6,
  },
} as const;

export type Typography = typeof typography;
