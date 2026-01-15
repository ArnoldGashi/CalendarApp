import React, { useState, useEffect, useCallback } from 'react';
import { View, ScrollView, Pressable, Text, StyleSheet } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Screen from '../../app/components/layout/Screen';
import Header from '../../app/components/layout/Header';
import PrimaryButton from '../../app/components/ui/PrimaryButton';
import MonthGrid from '../../app/components/calendar/MonthGrid';
import DayAgenda from '../../app/components/calendar/DayAgenda';
import { CalendarStackParamList } from '../../app/navigation/MainTabs';
import { EventsService } from '../../domain/services/EventsService';
import { StateTreeRepository } from '../../domain/storage/StateTreeRepository';
import { buildMonthGrid, toDayKey, parseDayKey } from '../../utils/dates';
import { CalendarEvent } from '../../domain/models/CalendarEvent';
import { colors } from '../../app/theme/colors';
import { spacing } from '../../app/theme/spacing';
import { typography } from '../../app/theme/typography';

type NavigationProp = NativeStackNavigationProp<
  CalendarStackParamList,
  'CalendarMain'
>;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function formatDate(date: Date): string {
  const dayName = DAY_NAMES[date.getDay()];
  const month = MONTH_NAMES[date.getMonth()];
  const day = date.getDate();
  return `${dayName}, ${month} ${day}`;
}

export default function CalendarScreen() {
  const navigation = useNavigation<NavigationProp>();
  const [viewMode, setViewMode] = useState<'month' | 'day'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [weekStart, setWeekStart] = useState<'sunday' | 'monday'>('sunday');

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const tree = await StateTreeRepository.getTree();
        setWeekStart(tree.preferences.weekStart);
        setViewMode(tree.preferences.defaultView);
      })();
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const dayKey = toDayKey(selectedDate);
        const dayEvents = await EventsService.getEventsForDay(dayKey);
        setEvents(dayEvents);
      })();
    }, [selectedDate]),
  );

  const handleDayPress = (date: Date) => {
    setSelectedDate(date);
    setViewMode('day');
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleDayChange = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setSelectedDate(newDate);
  };

  const handleAddEvent = () => {
    navigation.navigate('EventEditor', {
      mode: 'create',
      initialDay: selectedDate.toISOString(),
    });
  };

  const handleEventPress = (event: CalendarEvent) => {
    navigation.navigate('EventEditor', {
      mode: 'edit',
      eventId: event.id,
    });
  };

  const monthGrid = buildMonthGrid(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    weekStart,
  );

  const headerTitle =
    viewMode === 'month'
      ? `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`
      : formatDate(selectedDate);

  return (
    <Screen>
      <Header title={headerTitle} />
      {viewMode === 'month' ? (
        <ScrollView style={styles.content}>
          <MonthGrid
            weeks={monthGrid}
            onDayPress={handleDayPress}
            weekStart={weekStart}
          />
        </ScrollView>
      ) : (
        <View style={styles.content}>
          <DayAgenda events={events} onEventPress={handleEventPress} />
        </View>
      )}
      <View style={styles.navigationBar}>
        {viewMode === 'month' ? (
          <View style={styles.monthControls}>
            <Pressable
              onPress={() => handleMonthChange('prev')}
              style={styles.navButton}
            >
              <Text style={styles.navButtonText}>{'<'}</Text>
            </Pressable>
            <Pressable
              onPress={() => handleMonthChange('next')}
              style={styles.navButton}
            >
              <Text style={styles.navButtonText}>{'>'}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.dayControls}>
            <Pressable
              onPress={() => handleDayChange('prev')}
              style={styles.navButton}
            >
              <Text style={styles.navButtonText}>{'<'}</Text>
            </Pressable>
            <Pressable
              onPress={() => handleDayChange('next')}
              style={styles.navButton}
            >
              <Text style={styles.navButtonText}>{'>'}</Text>
            </Pressable>
          </View>
        )}
        <Pressable
          onPress={() => setViewMode(viewMode === 'month' ? 'day' : 'month')}
          style={styles.toggleButton}
        >
          <Text style={styles.toggleText}>
            {viewMode === 'month' ? 'Day' : 'Month'}
          </Text>
        </Pressable>
      </View>
      <View style={styles.footer}>
        <PrimaryButton title="ADD EVENT" onPress={handleAddEvent} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
  },
  monthControls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dayControls: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  navButton: {
    padding: spacing.xs,
  },
  navButtonText: {
    fontSize: typography.fontSize.lg,
    color: colors.foreground,
    fontWeight: typography.fontWeight.semibold,
  },
  toggleButton: {
    padding: spacing.xs,
  },
  toggleText: {
    fontSize: typography.fontSize.sm,
    color: colors.foreground,
    fontWeight: typography.fontWeight.medium,
  },
  footer: {
    paddingTop: spacing.sm,
  },
});
