export type AuthStatus = 'signed_out' | 'signed_in';

export interface User {
  id: string;
  email: string;
  password: string;
  createdAtISO: string;
}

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

export interface StateTreeV1 {
  version: 1;
  createdAtISO: string;
  updatedAtISO: string;
  auth: {
    status: AuthStatus;
    token?: string;
    lastLoginAt?: string;
    biometricsEnabled: boolean;
  };
  users: {
    byId: { [userId: string]: User };
  };
  events: {
    byId: { [eventId: string]: CalendarEvent };
    byDay: { [dayKey: string]: string[] };
  };
  preferences: {
    theme: 'light' | 'dark' | 'system';
    weekStart: 'sunday' | 'monday';
    defaultView: 'day' | 'month';
  };
}

export type StateTree = StateTreeV1;
