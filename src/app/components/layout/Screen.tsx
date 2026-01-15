import React, { ReactNode } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { components } from '../../theme/components';

interface ScreenProps {
  children: ReactNode;
  style?: ViewStyle;
}

export default function Screen({ children, style }: ScreenProps) {
  return (
    <SafeAreaView style={[styles.screen, style]} edges={['top']}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: components.screen.backgroundColor,
    paddingHorizontal: components.screen.paddingHorizontal,
    paddingTop: components.screen.paddingVertical,
    paddingBottom: components.screen.paddingVertical,
  },
});
