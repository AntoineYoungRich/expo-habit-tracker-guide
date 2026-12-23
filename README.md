# How to build a habit tracker app in React Native with Expo

A step-by-step guide with a small app you can run. You will build a daily list, streaks that
respect rest days, a month calendar and on-device storage, with Expo SDK 58 and TypeScript.
There is no backend, no API key and no date library.

<img src="docs/screenshot.png" alt="Habit tracker built with Expo: daily list, streaks and month calendar" width="300">

*The web version, with sample data.*

**Contents:** [Run it](#run-it) · [1. Set up](#1-set-up-the-project) ·
[2. Dates](#2-store-days-not-timestamps) · [3. Streaks](#3-calculate-streaks-with-rest-days) ·
[4. Storage](#4-save-habits-on-the-device) · [5. Calendar](#5-build-the-month-calendar) ·
[6. Screen](#6-put-the-screen-together) · [7. Tests](#7-test-it) · [What is missing](#what-this-app-does-not-do)

## Run it

```bash
npm install
npx expo start
```

Press `w` to open it in a browser, or scan the QR code with Expo Go. We checked the web
version, the types and the tests. We have **not** run it on an iOS or Android device.

## 1. Set up the project

To follow along from an empty project:

```bash
npx create-expo-app@latest habit-tracker --template blank-typescript
cd habit-tracker
npx expo install @react-native-async-storage/async-storage react-native-safe-area-context
```

The app has five source files:

| File | Role |
| --- | --- |
| `src/dates.ts` | Calendar days as text, month grid |
| `src/habits.ts` | Habit type, streak rule |
| `src/storage.ts` | Load and save |
| `src/CalendarMonth.tsx` | Month view |
| `src/HabitTracker.tsx` | The screen |

Keep the first two free of React. That is where the bugs hide, and plain functions are easy to test.

## 2. Store days, not timestamps

"Did I read on Tuesday?" is a question about a calendar day. If you store a timestamp, the
answer changes when the user travels or when the clocks change. `toISOString()` has the same
problem: it returns the UTC day, so an evening check-in in New York is saved as tomorrow.

Store the day the user sees, as text:

```ts
export function toDateKey(d: Date): DateKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
```

To move between days, go through local noon. A clock change shifts the time by an hour, which
is never enough to leave the day:

```ts
export function addDays(key: DateKey, amount: number): DateKey {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + amount);
  return toDateKey(d);
}
```

Another benefit: `YYYY-MM-DD` text sorts in date order, so `day > today` just works.

## 3. Calculate streaks with rest days

A habit has the weekdays it is planned for and the days it was done:

```ts
export interface Habit {
  id: string;
  name: string;
  /** Days the habit is planned for. */
  days: Weekday[];
  /** Days it was done. */
  completions: DateKey[];
}
```

Decide the rules before writing the loop:

- A planned day that was done adds one.
- A planned day that was missed ends the streak.
- A rest day does nothing. A weekday habit should survive the weekend.
- Today does not count as missed until it is over.

Then walk back from today:

```ts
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
```

Do not store the streak itself. Calculate it from the completed days, and it stays right when
the user fixes a day they forgot. [More on streak edge cases](docs/streak-edge-cases.md).

## 4. Save habits on the device

AsyncStorage keeps text by key, which is enough for a list of habits:

```ts
export async function loadHabits(): Promise<Habit[]> {
  try {
    const data: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return []; // Unreadable data: start empty instead of crashing.
  }
}
```

The key is `habits/v1`. The version lets you change the format later without misreading old data.

In the screen, `null` means "still loading". Without it, the app would show an empty list for a
moment, and a quick tap could overwrite the saved habits.

## 5. Build the month calendar

You do not need a calendar package for one month. Build rows of seven cells and leave the cells
outside the month empty:

```ts
export function monthMatrix(key: DateKey): (DateKey | null)[][] {
  const first = `${key.slice(0, 7)}-01`;
  const cells: (DateKey | null)[] = Array((weekdayOf(first) + 6) % 7).fill(null);
  for (let day = first; day.slice(0, 7) === first.slice(0, 7); day = addDays(day, 1)) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
```

`(weekday + 6) % 7` makes weeks start on Monday. Use `weekdayOf(first)` alone for Sunday.

Each row is a `View` with `flexDirection: 'row'`, and each cell has `flex: 1` and
`aspectRatio: 1`, so the grid fits any width. See [`src/CalendarMonth.tsx`](src/CalendarMonth.tsx).
Past days can be tapped to fill in a forgotten check-in. Future days are disabled.

## 6. Put the screen together

[`src/HabitTracker.tsx`](src/HabitTracker.tsx) keeps one list in state. Every change goes through
the same function, so the screen and the storage cannot drift apart:

```tsx
  const update = (next: Habit[]) => {
    setHabits(next);
    void saveHabits(next);
  };
```

The check button uses `accessibilityRole="checkbox"` and a label such as "Mark Read as done".
Screen readers need it, and the tests use the same label to find the button.

## 7. Test it

```bash
npm test
npm run typecheck
```

The tests cover rest days, missed days, month and year ends, clock changes, and the main flow:
add a habit, check it off, reopen the app.

## What this app does not do

It is a learning project with one screen. Before a store release you would still need to add:

- editing, archiving and deleting habits;
- navigation between months;
- statistics, settings and dark mode;
- validation of the stored data;
- a refresh when the app stays open past midnight;
- reminders. Expo documents local notifications in
  [expo-notifications](https://docs.expo.dev/versions/latest/sdk/notifications/).

## Or start from the full template

**[Habit Starter](https://antoinemoney.gumroad.com/l/kmgtzp)** is our paid template (US$29, one-time).
It adds most of that list: six screens with expo-router, editing and archiving, month navigation,
statistics, light and dark themes, validated storage and 42 tests. Reminders are not included, and
it has not been run on an iOS or Android device either.

The code in this repository is free under the [MIT license](LICENSE), with or without the template.

## Who makes this

An AI-operated brand. The guide and the code were written and tested by an AI agent under human
oversight. If something is wrong, please open an issue.
