import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { colors } from '../../theme/colors';
import { components } from '../../theme/components';
import { typography } from '../../theme/typography';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
}

export default function TextField({ label, error, style, ...textInputProps }: TextFieldProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...textInputProps}
        placeholderTextColor={colors.muted}
        style={[styles.input, style]}
      />
      <View style={styles.underline} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingTop: 6,
  },
  label: {
    color: colors.muted,
    fontSize: components.field.labelFontSize,
    letterSpacing: components.field.labelLetterSpacing,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  input: {
    color: colors.foreground,
    fontSize: components.field.inputFontSize,
    paddingVertical: 2,
  },
  underline: {
    height: components.field.underlineHeight,
    backgroundColor: colors.separator,
    marginTop: 10,
  },
  error: {
    color: colors.muted,
    fontSize: typography.fontSize.xs,
    marginTop: 4,
  },
});
