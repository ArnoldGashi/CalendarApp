import React from 'react';
import {
  Pressable,
  Text,
  ActivityIndicator,
  StyleSheet,
  PressableProps,
} from 'react-native';
import { colors } from '../../theme/colors';
import { components } from '../../theme/components';
import { typography } from '../../theme/typography';

interface PrimaryButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  variant?: 'primary' | 'secondary' | 'text';
  loading?: boolean;
}

export default function PrimaryButton({
  title,
  variant = 'primary',
  loading,
  disabled,
  ...pressableProps
}: PrimaryButtonProps) {
  return (
    <Pressable
      {...pressableProps}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary'
          ? styles.primary
          : variant === 'secondary'
            ? styles.secondary
            : styles.text,
        (disabled || loading) && styles.disabled,
        pressed && !(disabled || loading) && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={
            variant === 'primary'
              ? colors.background
              : variant === 'text'
                ? colors.foreground
                : colors.foreground
          }
        />
      ) : (
        <Text
          style={[
            styles.textStyle,
            variant === 'primary'
              ? styles.textPrimary
              : variant === 'text'
                ? styles.textText
                : styles.textSecondary,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: components.button.height,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: components.button.borderRadius,
  },
  primary: {
    backgroundColor: colors.foreground,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.foreground,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  text: {
    backgroundColor: 'transparent',
  },
  textStyle: {
    fontSize: components.button.fontSize,
    letterSpacing: components.button.letterSpacing,
    fontWeight: components.button.fontWeight,
  },
  textPrimary: {
    color: colors.background,
  },
  textSecondary: {
    color: colors.foreground,
  },
  textText: {
    color: colors.foreground,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
});
