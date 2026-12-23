import { addDays, type DateKey, type Weekday, weekdayOf } from './dates';

export interface Habit {
  id: string;
  name: string;
  /** Days the habit is planned for. */
  days: Weekday[];
  /** Days it was done. */
  completions: DateKey[];
}

export const EVERY_DAY: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
export const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5];

const MAX_DAYS = 3660; // Stop after ten years, even if `days` is empty.

export const isPlannedOn = (habit: Habit, day: DateKey) => habit.days.includes(weekdayOf(day));

export const isDoneOn = (habit: Habit, day: DateKey) => habit.completions.includes(day);

export function toggleDay(habit: Habit, day: DateKey): Habit {
  const completions = isDoneOn(habit, day)
    ? habit.completions.filter((d) => d !== day)
    : [...habit.completions, day];
  return { ...habit, completions };
}

/** Planned days done in a row, counting back from today. */
export function currentStreak(habit: Habit, today: DateKey): number {
  let streak = 0;
  for (let i = 0; i < MAX_DAYS; i++) {
    const day = addDays(today, -i);
    if (!isPlannedOn(habit, day)) continue; // Rest day: skip it.
    if (isDoneOn(habit, day)) streak++;
    else if (day !== today) break; // Missed. Today is not over yet.
  }
  return streak;
}
