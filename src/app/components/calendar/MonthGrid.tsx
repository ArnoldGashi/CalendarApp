import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { MonthGridWeek } from '../../../utils/dates';
import DayCell from './DayCell';

interface MonthGridProps {
  weeks: MonthGridWeek[];
  onDayPress: (date: Date) => void;
  weekStart: 'sunday' | 'monday';
}

const DAY_LABELS_SUNDAY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const DAY_LABELS_MONDAY = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function MonthGrid({ weeks, onDayPress, weekStart }: MonthGridProps) {
  const dayLabels = weekStart === 'sunday' ? DAY_LABELS_SUNDAY : DAY_LABELS_MONDAY;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {dayLabels.map((label, index) => (
          <View key={index} style={styles.headerCell}>
            <Text style={styles.headerText}>{label}</Text>
          </View>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.cells.map((cell, cellIndex) => (
            <DayCell
              key={cellIndex}
              date={cell.date}
              inMonth={cell.inMonth}
              isToday={cell.isToday}
              onPress={() => onDayPress(cell.date)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
  },
  header: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  headerCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  headerText: {
    fontSize: typography.fontSize.xs,
    color: colors.muted,
    fontWeight: typography.fontWeight.medium,
  },
  week: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
});
