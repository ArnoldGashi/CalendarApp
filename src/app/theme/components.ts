import { colors } from './colors';
import { spacing } from './spacing';
import { typography } from './typography';

export const components = {
  screen: {
    paddingHorizontal: 22,
    paddingVertical: 24,
    backgroundColor: colors.background,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  field: {
    labelFontSize: typography.fontSize.xs,
    labelLetterSpacing: typography.letterSpacing.wide,
    inputFontSize: typography.fontSize.base,
    underlineHeight: 1,
  },
  button: {
    height: 48,
    borderRadius: 2,
    fontSize: typography.fontSize.sm,
    letterSpacing: typography.letterSpacing.wider,
    fontWeight: typography.fontWeight.semibold,
  },
  divider: {
    height: 1,
    gap: 10,
    fontSize: typography.fontSize.xs,
    letterSpacing: typography.letterSpacing.wide,
  },
} as const;

export type Components = typeof components;
