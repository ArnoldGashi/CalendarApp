import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface ScreenTitleProps {
  title: string;
  style?: object;
}

export default function ScreenTitle({ title, style }: ScreenTitleProps) {
  return (
    <Text 
      style={[styles.title, style]} 
      numberOfLines={1} 
      adjustsFontSizeToFit 
      minimumFontScale={0.7}
      allowFontScaling={true}
    >
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.foreground,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.semibold,
    letterSpacing: typography.letterSpacing.widest,
    textAlign: 'center',
    flexShrink: 1,
  },
});
