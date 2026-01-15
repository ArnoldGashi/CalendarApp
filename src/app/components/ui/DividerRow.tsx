import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { components } from '../../theme/components';

interface DividerRowProps {
  label: string;
}

export default function DividerRow({ label }: DividerRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <Text style={styles.label}>{label}</Text>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: components.divider.gap,
    paddingVertical: 2,
  },
  line: {
    flex: 1,
    height: components.divider.height,
    backgroundColor: colors.separator,
  },
  label: {
    color: colors.muted,
    fontSize: components.divider.fontSize,
    letterSpacing: components.divider.letterSpacing,
  },
});
