import { CalendarEvent, CreateEventPayload, UpdateEventPayload } from '../models/CalendarEvent';
import { StateTreeRepository } from '../storage/StateTreeRepository';
import { toDayKey } from '../../utils/dates';

const nowISO = () => new Date().toISOString();
const generateEventId = () => `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

export class EventsService {
  static async createEvent(payload: CreateEventPayload): Promise<CalendarEvent> {
    const eventId = generateEventId();
    const startDate = new Date(payload.start);
    const endDate = new Date(payload.end);

    if (endDate <= startDate) {
      throw new Error('End date must be after start date');
    }

    const event: CalendarEvent = {
      id: eventId,
      title: payload.title,
      start: payload.start,
      end: payload.end,
      description: payload.description,
      location: payload.location,
      createdAtISO: nowISO(),
      updatedAtISO: nowISO(),
    };

    const dayKey = toDayKey(startDate);

    await StateTreeRepository.updateTree((tree) => {
      const eventsByDay = { ...tree.events.byDay };
      const dayEvents = eventsByDay[dayKey] || [];

      const sortedEvents = [...dayEvents, eventId].sort((a, b) => {
        const eventA = tree.events.byId[a] || event;
        const eventB = tree.events.byId[b] || event;
        return new Date(eventA.start).getTime() - new Date(eventB.start).getTime();
      });

      return {
        ...tree,
        updatedAtISO: nowISO(),
        events: {
          ...tree.events,
          byId: {
            ...tree.events.byId,
            [eventId]: event,
          },
          byDay: {
            ...eventsByDay,
            [dayKey]: sortedEvents,
          },
        },
      };
    });

    return event;
  }

  static async updateEvent(eventId: string, changes: UpdateEventPayload): Promise<CalendarEvent> {
    const tree = await StateTreeRepository.getTree();
    const existingEvent = tree.events.byId[eventId];

    if (!existingEvent) {
      throw new Error('Event not found');
    }

    const updatedEvent: CalendarEvent = {
      ...existingEvent,
      ...changes,
      updatedAtISO: nowISO(),
    };

    const startDate = new Date(updatedEvent.start);
    const endDate = new Date(updatedEvent.end);
    if (endDate <= startDate) {
      throw new Error('End date must be after start date');
    }

    const oldDayKey = toDayKey(new Date(existingEvent.start));
    const newDayKey = toDayKey(new Date(updatedEvent.start));

    await StateTreeRepository.updateTree((tree) => {
      const eventsByDay = { ...tree.events.byDay };

      if (oldDayKey !== newDayKey) {
        const oldDayEvents = eventsByDay[oldDayKey] || [];
        eventsByDay[oldDayKey] = oldDayEvents.filter((id) => id !== eventId);
      }

      const newDayEvents = eventsByDay[newDayKey] || [];
      const eventIdsWithoutThis = newDayEvents.filter((id) => id !== eventId);

      const sortedEvents = [...eventIdsWithoutThis, eventId].sort((a, b) => {
        const eventA = tree.events.byId[a] || updatedEvent;
        const eventB = tree.events.byId[b] || updatedEvent;
        return new Date(eventA.start).getTime() - new Date(eventB.start).getTime();
      });

      eventsByDay[newDayKey] = sortedEvents;

      return {
        ...tree,
        updatedAtISO: nowISO(),
        events: {
          ...tree.events,
          byId: {
            ...tree.events.byId,
            [eventId]: updatedEvent,
          },
          byDay: eventsByDay,
        },
      };
    });

    return updatedEvent;
  }

  static async getEventsForDay(dayKey: string): Promise<CalendarEvent[]> {
    const tree = await StateTreeRepository.getTree();
    const eventIds = tree.events.byDay[dayKey] || [];
    const events = eventIds
      .map((id) => tree.events.byId[id])
      .filter((event): event is CalendarEvent => event !== undefined);

    return events.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }

  static async deleteEvent(eventId: string): Promise<void> {
    const tree = await StateTreeRepository.getTree();
    const event = tree.events.byId[eventId];

    if (!event) {
      throw new Error('Event not found');
    }

    const dayKey = toDayKey(new Date(event.start));

    await StateTreeRepository.updateTree((tree) => {
      const eventsByDay = { ...tree.events.byDay };
      const dayEvents = eventsByDay[dayKey] || [];
      eventsByDay[dayKey] = dayEvents.filter((id) => id !== eventId);

      const eventsById = { ...tree.events.byId };
      delete eventsById[eventId];

      return {
        ...tree,
        updatedAtISO: nowISO(),
        events: {
          byId: eventsById,
          byDay: eventsByDay,
        },
      };
    });
  }
}
