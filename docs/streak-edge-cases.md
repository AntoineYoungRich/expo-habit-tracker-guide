# Streak edge cases in a React Native habit tracker

Companion to the [habit tracker guide](../README.md). The dates below are the ones used in
[`habits.test.ts`](../src/__tests__/habits.test.ts), so you can run every case. "Today" is
Tuesday, December 22, 2026.

| Case | Done | Streak | Why |
| --- | --- | --- | --- |
| Today is not done yet | Dec 20, 21 | 2 | The day is not over |
| A planned day was missed | Dec 19, 21, 22 | 2 | December 20 ends it |
| Weekday habit, after a weekend | Fri 18, Mon 21 | 2 | Saturday and Sunday are not planned |
| No planned day at all | Dec 22 | 0 | The loop stops at its limit instead of hanging |

## Time zones

Save the local day when the user taps, and never convert it afterwards. Someone who checks in on
Tuesday in Tokyo and lands in Los Angeles still sees Tuesday as done.

The trade-off: "today" follows the phone. A user who changes the phone's clock can fill in any
day. That is fine for a personal tracker. If streaks have value to other people, as in a
leaderboard, check the date on a server.

## Clock changes

Adding 24 hours to a date is not the same as adding a day. Twice a year in many countries, a day
lasts 23 or 25 hours, and midnight plus 24 hours can land on the wrong date. `addDays` changes the
day number at local noon instead.

## Days that end after midnight

Some people finish their day at 1 a.m. To let the day end at 3 a.m., shift the clock before
reading the date:

```ts
const today = toDateKey(new Date(Date.now() - 3 * 60 * 60 * 1000));
```

The rest of the code does not change. On the night of a clock change, the limit moves by an hour.

## When the schedule changes

This app applies the current schedule to the past. If a daily habit becomes a weekday habit, old
missed weekends stop counting as missed and the streak can grow. To avoid that, save each schedule
with its start date and look up the one that applied on each day.
