import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habit } from './habits';

const KEY = 'habits/v1';

export async function loadHabits(): Promise<Habit[]> {
  try {
    const data: unknown = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]');
    return Array.isArray(data) ? data : [];
  } catch {
    return []; // Unreadable data: start empty instead of crashing.
  }
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(habits));
}
