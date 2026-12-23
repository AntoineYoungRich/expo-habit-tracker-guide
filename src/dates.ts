/** A local calendar day, "YYYY-MM-DD". Never a timestamp. */
export type DateKey = string;

/** 0 = Sunday ... 6 = Saturday, like Date#getDay. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const pad = (n: number) => String(n).padStart(2, '0');

export function toDateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Local noon: a one-hour clock change can never move it to another day. */
export function parseDateKey(key: DateKey): Date {
  return new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10)), 12);
}

export const todayKey = (): DateKey => toDateKey(new Date());

export const weekdayOf = (key: DateKey) => parseDateKey(key).getDay() as Weekday;

export function addDays(key: DateKey, amount: number): DateKey {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + amount);
  return toDateKey(d);
}

/** Rows of 7 days, Monday first. Cells outside the month are null. */
export function monthMatrix(key: DateKey): (DateKey | null)[][] {
  const first = `${key.slice(0, 7)}-01`;
  const cells: (DateKey | null)[] = Array((weekdayOf(first) + 6) % 7).fill(null);
  for (let day = first; day.slice(0, 7) === first.slice(0, 7); day = addDays(day, 1)) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);

  const rows: (DateKey | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}
