import { StateTree, StateTreeV1 } from '../models/StateTree';

const nowISO = () => new Date().toISOString();

export function migrate(data: StateTree | null): StateTreeV1 {
  if (!data) {
    return {
      version: 1,
      createdAtISO: nowISO(),
      updatedAtISO: nowISO(),
      auth: {
        status: 'signed_out',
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
  }

  if (data.version !== 1) {
    return migrate(null);
  }

  return data as StateTreeV1;
}
