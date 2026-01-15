import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';
import { CalendarEvent } from '../../../domain/models/CalendarEvent';

interface EventCardProps {
  event: CalendarEvent;
  onPress?: () => void;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${ampm}`;
}

export default function EventCard({ event, onPress }: EventCardProps) {
  const startTime = formatTime(event.start);
  const endTime = formatTime(event.end);

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.content}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.time}>
          {startTime} - {endTime}
        </Text>
        {event.location && <Text style={styles.meta}>{event.location}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: 2,
    marginBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.base,
  },
  title: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  time: {
    fontSize: typography.fontSize.sm,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  meta: {
    fontSize: typography.fontSize.xs,
    color: colors.muted,
  },
});
