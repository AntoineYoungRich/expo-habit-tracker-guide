import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { HabitTracker } from '../HabitTracker';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const TODAY = '2026-12-22';

beforeEach(async () => {
  await AsyncStorage.clear();
});

test('adds a habit, checks it off, and keeps it after a restart', async () => {
  const app = await render(<HabitTracker today={TODAY} />);
  await fireEvent.changeText(await screen.findByLabelText('Habit name'), 'Read');
  await fireEvent.press(screen.getByText('Add habit'));
  await fireEvent.press(await screen.findByLabelText('Mark Read as done'));
  expect(await screen.findByText('1 of 1 done')).toBeTruthy();
  expect(screen.getByText('1 day streak')).toBeTruthy();

  await waitFor(async () => {
    expect(await AsyncStorage.getItem('habits/v1')).toContain(TODAY);
  });
  await app.unmount();
  await render(<HabitTracker today={TODAY} />);
  expect(await screen.findByText('1 of 1 done')).toBeTruthy();
});

test('the calendar marks past days and ignores future ones', async () => {
  await render(<HabitTracker today={TODAY} />);
  await fireEvent.changeText(await screen.findByLabelText('Habit name'), 'Run');
  await fireEvent.press(screen.getByText('Add habit'));
  await fireEvent.press(await screen.findByText('Run'));

  await fireEvent.press(screen.getByLabelText('2026-12-21'));
  expect(await screen.findByLabelText('2026-12-21, done')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('2026-12-23'));
  expect(screen.queryByLabelText('2026-12-23, done')).toBeNull();
});

test('starts empty when the stored data is unreadable', async () => {
  await AsyncStorage.setItem('habits/v1', '{broken');
  await render(<HabitTracker today={TODAY} />);
  expect(await screen.findByText('0 of 0 done')).toBeTruthy();
});
