import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { CalendarMonth } from './CalendarMonth';
import { type DateKey, todayKey } from './dates';
import { currentStreak, EVERY_DAY, type Habit, isDoneOn, isPlannedOn, toggleDay, WEEKDAYS } from './habits';
import { loadHabits, saveHabits } from './storage';

const COLOR = '#4F46E5';

export function HabitTracker({ today = todayKey() }: { today?: DateKey }) {
  const [habits, setHabits] = useState<Habit[] | null>(null); // null = still loading
  const [openId, setOpenId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [weekdaysOnly, setWeekdaysOnly] = useState(false);

  useEffect(() => {
    void loadHabits().then(setHabits);
  }, []);

  if (!habits) return null;

  const update = (next: Habit[]) => {
    setHabits(next);
    void saveHabits(next);
  };

  const add = () => {
    if (!name.trim()) return;
    const days = weekdaysOnly ? WEEKDAYS : EVERY_DAY;
    update([...habits, { id: String(Date.now()), name: name.trim(), days, completions: [] }]);
    setName('');
  };

  const toggle = (id: string, day: DateKey) =>
    update(habits.map((h) => (h.id === id ? toggleDay(h, day) : h)));

  const planned = habits.filter((h) => isPlannedOn(h, today));
  const open = habits.find((h) => h.id === openId);

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Today</Text>
      <Text>{`${planned.filter((h) => isDoneOn(h, today)).length} of ${planned.length} done`}</Text>

      {habits.map((h) => {
        const done = isDoneOn(h, today);
        return (
          <View key={h.id} style={styles.row}>
            <Pressable
              style={styles.grow}
              accessibilityRole="button"
              onPress={() => setOpenId(h.id === openId ? null : h.id)}
            >
              <Text style={styles.name}>{h.name}</Text>
              <Text>{`${currentStreak(h, today)} day streak`}</Text>
            </Pressable>
            {isPlannedOn(h, today) ? (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`Mark ${h.name} as ${done ? 'not done' : 'done'}`}
                onPress={() => toggle(h.id, today)}
                style={[styles.check, done && { backgroundColor: COLOR }]}
              />
            ) : (
              <Text>Rest day</Text>
            )}
          </View>
        );
      })}

      {open && (
        <View style={styles.card}>
          <Text style={styles.name}>{open.name}</Text>
          <CalendarMonth
            month={today}
            today={today}
            color={COLOR}
            isDone={(day) => isDoneOn(open, day)}
            onToggle={(day) => toggle(open.id, day)}
          />
        </View>
      )}

      <View style={styles.card}>
        <TextInput
          style={styles.input}
          accessibilityLabel="Habit name"
          placeholder="New habit"
          placeholderTextColor="#71717A"
          value={name}
          onChangeText={setName}
        />
        <Pressable accessibilityRole="button" onPress={() => setWeekdaysOnly(!weekdaysOnly)}>
          <Text>{weekdaysOnly ? 'Repeats: weekdays (tap to change)' : 'Repeats: every day (tap to change)'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.button} onPress={add}>
          <Text style={styles.buttonText}>Add habit</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16 },
  grow: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600' },
  check: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: COLOR },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, gap: 12 },
  input: { borderWidth: 1, borderColor: '#D4D4D8', borderRadius: 8, padding: 12, fontSize: 16 },
  button: { backgroundColor: COLOR, borderRadius: 8, padding: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '600' },
});
