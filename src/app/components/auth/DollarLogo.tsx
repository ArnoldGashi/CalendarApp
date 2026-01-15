import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { colors } from '../../theme/colors';

export default function DollarLogo() {
  return (
    <View style={styles.container}>
      <Svg width="96" height="96" viewBox="0 0 24 24" style={styles.svg}>
        <Rect
          x="1"
          y="4"
          width="22"
          height="16"
          rx="2"
          ry="2"
          fill="none"
          stroke={colors.foreground}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line
          x1="1"
          y1="10"
          x2="23"
          y2="10"
          stroke={colors.foreground}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  svg: {
    alignSelf: 'center',
  },
});
