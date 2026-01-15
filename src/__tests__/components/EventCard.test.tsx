import React from 'react';
import { render, screen } from '@testing-library/react-native';
import EventCard from '../../app/components/calendar/EventCard';
import { CalendarEvent } from '../../domain/models/CalendarEvent';

const mockEvent: CalendarEvent = {
  id: 'event-1',
  title: 'Test Event',
  start: '2024-01-15T10:00:00Z',
  end: '2024-01-15T11:00:00Z',
  description: 'Test description',
  location: 'Test Location',
  createdAtISO: '2024-01-01T00:00:00Z',
  updatedAtISO: '2024-01-01T00:00:00Z',
};

describe('EventCard', () => {
  it('should render event title', () => {
    render(<EventCard event={mockEvent} />);
    expect(screen.getByText('Test Event')).toBeTruthy();
  });

  it('should render time range', () => {
    render(<EventCard event={mockEvent} />);
    expect(screen.getByText(/AM|PM/)).toBeTruthy();
  });

  it('should render location when provided', () => {
    render(<EventCard event={mockEvent} />);
    expect(screen.getByText('Test Location')).toBeTruthy();
  });

  it('should not render location when not provided', () => {
    const eventWithoutLocation = { ...mockEvent, location: undefined };
    render(<EventCard event={eventWithoutLocation} />);
    expect(screen.queryByText('Test Location')).toBeNull();
  });
});
