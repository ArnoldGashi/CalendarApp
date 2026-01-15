import React from 'react';
import { TextInputProps } from 'react-native';
import TextField from './TextField';

interface PasswordFieldProps extends Omit<TextInputProps, 'secureTextEntry'> {
  label: string;
  error?: string;
}

export default function PasswordField(props: PasswordFieldProps) {
  return <TextField {...props} secureTextEntry autoCapitalize="none" autoCorrect={false} textContentType="none" passwordRules="" />;
}
