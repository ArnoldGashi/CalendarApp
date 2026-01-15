export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
  createdAtISO: string;
  updatedAtISO: string;
}

export interface CreateEventPayload {
  title: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
}

export interface UpdateEventPayload {
  title?: string;
  start?: string;
  end?: string;
  description?: string;
  location?: string;
}
