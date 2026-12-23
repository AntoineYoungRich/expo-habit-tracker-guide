import { addDays, monthMatrix, toDateKey } from '../dates';
import { currentStreak, EVERY_DAY, type Habit, toggleDay, WEEKDAYS } from '../habits';

const TUESDAY = '2026-12-22';

const habit = (completions: string[], days = EVERY_DAY): Habit => ({ id: '1', name: 'Read', days, completions });

test('a day not done yet does not end the streak', () => {
  expect(currentStreak(habit(['2026-12-20', '2026-12-21']), TUESDAY)).toBe(2);
});

test('a missed planned day ends the streak', () => {
  expect(currentStreak(habit(['2026-12-19', '2026-12-21', TUESDAY]), TUESDAY)).toBe(2);
});

test('rest days are skipped', () => {
  // Friday and Monday are done, the weekend is not planned.
  expect(currentStreak(habit(['2026-12-18', '2026-12-21'], WEEKDAYS), TUESDAY)).toBe(2);
});

test('a habit with no planned day has no streak and does not hang', () => {
  expect(currentStreak(habit([TUESDAY], []), TUESDAY)).toBe(0);
});

test('toggling twice restores the habit', () => {
  const h = habit([]);
  expect(toggleDay(h, TUESDAY).completions).toEqual([TUESDAY]);
  expect(toggleDay(toggleDay(h, TUESDAY), TUESDAY)).toEqual(h);
});

test('23:59 belongs to the day the user sees', () => {
  expect(toDateKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
});

test('adding days crosses clock changes, months, leap days and years', () => {
  expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
  expect(addDays('2026-11-02', -2)).toBe('2026-10-31');
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
});

test('the month grid has full weeks and every day once', () => {
  const rows = monthMatrix(TUESDAY);
  expect(rows.every((r) => r.length === 7)).toBe(true);
  expect(rows[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  expect(rows.flat().filter(Boolean)).toHaveLength(31);
});
