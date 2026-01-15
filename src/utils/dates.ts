export function toDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface MonthGridCell {
  date: Date;
  inMonth: boolean;
  isToday: boolean;
}

export interface MonthGridWeek {
  cells: MonthGridCell[];
}

export function buildMonthGrid(
  year: number,
  month: number,
  weekStart: 'sunday' | 'monday' = 'sunday'
): MonthGridWeek[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const firstDayOfWeek = firstDay.getDay();
  const startOffset = weekStart === 'sunday' ? firstDayOfWeek : (firstDayOfWeek + 6) % 7;

  const totalDays = 42;
  const weeks: MonthGridWeek[] = [];

  for (let weekIndex = 0; weekIndex < 6; weekIndex++) {
    const cells: MonthGridCell[] = [];

    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const dayNumber = weekIndex * 7 + dayIndex - startOffset + 1;
      const cellDate = new Date(year, month, dayNumber);
      const cellDateNormalized = new Date(cellDate);
      cellDateNormalized.setHours(0, 0, 0, 0);

      const inMonth = cellDate.getMonth() === month;
      const isToday = cellDateNormalized.getTime() === today.getTime();

      cells.push({
        date: cellDate,
        inMonth,
        isToday,
      });
    }

    weeks.push({ cells });
  }

  return weeks;
}

export function parseDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}
