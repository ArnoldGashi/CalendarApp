import { toDayKey, buildMonthGrid, parseDayKey } from '../utils/dates';

describe('dates', () => {
  describe('toDayKey', () => {
    it('should format date as YYYY-MM-DD', () => {
      const date = new Date(2024, 0, 15);
      expect(toDayKey(date)).toBe('2024-01-15');
    });

    it('should pad month and day with zeros', () => {
      const date = new Date(2024, 0, 5);
      expect(toDayKey(date)).toBe('2024-01-05');
    });

    it('should handle different months correctly', () => {
      const date = new Date(2024, 11, 31);
      expect(toDayKey(date)).toBe('2024-12-31');
    });
  });

  describe('parseDayKey', () => {
    it('should parse YYYY-MM-DD string to Date', () => {
      const date = parseDayKey('2024-01-15');
      expect(date.getFullYear()).toBe(2024);
      expect(date.getMonth()).toBe(0);
      expect(date.getDate()).toBe(15);
    });
  });

  describe('buildMonthGrid', () => {
    it('should return 6 weeks', () => {
      const grid = buildMonthGrid(2024, 0);
      expect(grid.length).toBe(6);
    });

    it('should return 7 days per week', () => {
      const grid = buildMonthGrid(2024, 0);
      grid.forEach((week) => {
        expect(week.cells.length).toBe(7);
      });
    });

    it('should mark days in month correctly', () => {
      const grid = buildMonthGrid(2024, 0);
      let inMonthCount = 0;
      grid.forEach((week) => {
        week.cells.forEach((cell) => {
          if (cell.inMonth) {
            inMonthCount++;
          }
        });
      });
      expect(inMonthCount).toBeGreaterThanOrEqual(31);
    });

    it('should mark today correctly', () => {
      const today = new Date();
      const grid = buildMonthGrid(today.getFullYear(), today.getMonth());
      let foundToday = false;
      grid.forEach((week) => {
        week.cells.forEach((cell) => {
          if (cell.isToday) {
            foundToday = true;
            expect(cell.date.getDate()).toBe(today.getDate());
            expect(cell.date.getMonth()).toBe(today.getMonth());
            expect(cell.date.getFullYear()).toBe(today.getFullYear());
          }
        });
      });
      expect(foundToday).toBe(true);
    });

    it('should handle week start on Sunday', () => {
      const grid = buildMonthGrid(2024, 0, 'sunday');
      const firstWeek = grid[0];
      expect(firstWeek.cells[0].date.getDate()).toBeLessThanOrEqual(7);
    });

    it('should handle week start on Monday', () => {
      const grid = buildMonthGrid(2024, 0, 'monday');
      const firstWeek = grid[0];
      expect(firstWeek.cells[0].date.getDate()).toBeLessThanOrEqual(7);
    });
  });
});
