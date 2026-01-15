import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface DayCellProps {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
  onPress: () => void;
}

export default function DayCell({ date, inMonth, isToday, onPress }: DayCellProps) {
  const dayNumber = date.getDate();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.cell,
        !inMonth && styles.cellOutOfMonth,
        isToday && styles.cellToday,
      ]}
    >
      <Text
        style={[
          styles.text,
          !inMonth && styles.textOutOfMonth,
          isToday && styles.textToday,
        ]}
      >
        {dayNumber}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 2,
  },
  cellOutOfMonth: {
    opacity: 0.3,
  },
  cellToday: {
    backgroundColor: colors.separator,
  },
  text: {
    fontSize: typography.fontSize.base,
    color: colors.foreground,
  },
  textOutOfMonth: {
    color: colors.muted,
  },
  textToday: {
    fontWeight: typography.fontWeight.semibold,
  },
});
