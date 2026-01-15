import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { spacing } from '../../theme/spacing';
import ScreenTitle from './ScreenTitle';

interface HeaderProps {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  title?: string;
  style?: ViewStyle;
}

export default function Header({
  left,
  center,
  right,
  title,
  style,
}: HeaderProps) {
  const hasSideContent = Boolean(left || right);
  
  return (
    <View style={[styles.header, style]}>
      {left && <View style={styles.left}>{left}</View>}
      <View style={[styles.center, !hasSideContent && styles.centerFull]}>
        {title ? <ScreenTitle title={title} /> : center}
      </View>
      {right && <View style={styles.right}>{right}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  left: {
    alignItems: 'flex-start',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerFull: {
    width: '100%',
  },
  right: {
    alignItems: 'flex-end',
  },
});
