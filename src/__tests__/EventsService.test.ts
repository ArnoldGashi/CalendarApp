import { EventsService } from '../domain/services/EventsService';
import { StateTreeRepository } from '../domain/storage/StateTreeRepository';
import { toDayKey } from '../utils/dates';

jest.mock('../domain/storage/StateTreeRepository');

describe('EventsService', () => {
  let mockTree: any;

  beforeEach(() => {
    mockTree = {
      version: 1,
      createdAtISO: new Date().toISOString(),
      updatedAtISO: new Date().toISOString(),
      auth: {
        status: 'signed_in',
        biometricsEnabled: false,
      },
      users: {
        byId: {},
      },
      events: {
        byId: {},
        byDay: {},
      },
      preferences: {
        theme: 'system',
        weekStart: 'sunday',
        defaultView: 'month',
      },
    };

    (StateTreeRepository.getTree as jest.Mock).mockResolvedValue(mockTree);
    (StateTreeRepository.updateTree as jest.Mock).mockImplementation(
      async (recipeFn: (tree: any) => any) => {
        const updated = recipeFn(mockTree);
        mockTree = updated;
        return updated;
      }
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createEvent', () => {
    it('should create an event and add it to byId', async () => {
      const startDate = new Date('2024-01-15T10:00:00Z');
      const endDate = new Date('2024-01-15T11:00:00Z');

      const event = await EventsService.createEvent({
        title: 'Test Event',
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        description: 'Test description',
      });

      expect(event.title).toBe('Test Event');
      expect(event.id).toBeDefined();
      expect(mockTree.events.byId[event.id]).toBeDefined();
      expect(mockTree.events.byId[event.id].title).toBe('Test Event');
    });

    it('should add event to byDay index', async () => {
      const startDate = new Date('2024-01-15T10:00:00Z');
      const endDate = new Date('2024-01-15T11:00:00Z');
      const dayKey = toDayKey(startDate);

      const event = await EventsService.createEvent({
        title: 'Test Event',
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      });

      expect(mockTree.events.byDay[dayKey]).toContain(event.id);
    });

    it('should throw error if end date is before start date', async () => {
      const startDate = new Date('2024-01-15T11:00:00Z');
      const endDate = new Date('2024-01-15T10:00:00Z');

      await expect(
        EventsService.createEvent({
          title: 'Test Event',
          start: startDate.toISOString(),
          end: endDate.toISOString(),
        })
      ).rejects.toThrow('End date must be after start date');
    });

    it('should sort events by start time in byDay', async () => {
      const day = new Date('2024-01-15');
      const dayKey = toDayKey(day);

      const event1 = await EventsService.createEvent({
        title: 'Event 1',
        start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 14, 0).toISOString(),
        end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 15, 0).toISOString(),
      });

      const event2 = await EventsService.createEvent({
        title: 'Event 2',
        start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 10, 0).toISOString(),
        end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 11, 0).toISOString(),
      });

      const eventIds = mockTree.events.byDay[dayKey];
      expect(eventIds[0]).toBe(event2.id);
      expect(eventIds[1]).toBe(event1.id);
    });
  });

  describe('updateEvent', () => {
    it('should update event in byId', async () => {
      const startDate = new Date('2024-01-15T10:00:00Z');
      const endDate = new Date('2024-01-15T11:00:00Z');

      const event = await EventsService.createEvent({
        title: 'Original Title',
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      });

      const updated = await EventsService.updateEvent(event.id, {
        title: 'Updated Title',
      });

      expect(updated.title).toBe('Updated Title');
      expect(mockTree.events.byId[event.id].title).toBe('Updated Title');
    });

    it('should move event to new day if start date changes', async () => {
      const oldStart = new Date('2024-01-15T10:00:00Z');
      const newStart = new Date('2024-01-16T10:00:00Z');
      const endDate = new Date('2024-01-15T11:00:00Z');
      const oldDayKey = toDayKey(oldStart);
      const newDayKey = toDayKey(newStart);

      const event = await EventsService.createEvent({
        title: 'Test Event',
        start: oldStart.toISOString(),
        end: endDate.toISOString(),
      });

      expect(mockTree.events.byDay[oldDayKey]).toContain(event.id);

      await EventsService.updateEvent(event.id, {
        start: newStart.toISOString(),
        end: new Date('2024-01-16T11:00:00Z').toISOString(),
      });

      expect(mockTree.events.byDay[oldDayKey]).not.toContain(event.id);
      expect(mockTree.events.byDay[newDayKey]).toContain(event.id);
    });

    it('should throw error if end date is before start date', async () => {
      const startDate = new Date('2024-01-15T10:00:00Z');
      const endDate = new Date('2024-01-15T11:00:00Z');

      const event = await EventsService.createEvent({
        title: 'Test Event',
        start: startDate.toISOString(),
        end: endDate.toISOString(),
      });

      await expect(
        EventsService.updateEvent(event.id, {
          end: startDate.toISOString(),
        })
      ).rejects.toThrow('End date must be after start date');
    });
  });

  describe('getEventsForDay', () => {
    it('should return events for a specific day', async () => {
      const day = new Date('2024-01-15');
      const dayKey = toDayKey(day);

      const event1 = await EventsService.createEvent({
        title: 'Event 1',
        start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 10, 0).toISOString(),
        end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 11, 0).toISOString(),
      });

      const event2 = await EventsService.createEvent({
        title: 'Event 2',
        start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 14, 0).toISOString(),
        end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 15, 0).toISOString(),
      });

      const events = await EventsService.getEventsForDay(dayKey);

      expect(events.length).toBe(2);
      expect(events[0].id).toBe(event1.id);
      expect(events[1].id).toBe(event2.id);
    });

    it('should return empty array for day with no events', async () => {
      const dayKey = '2024-01-20';
      const events = await EventsService.getEventsForDay(dayKey);
      expect(events).toEqual([]);
    });
  });
});
