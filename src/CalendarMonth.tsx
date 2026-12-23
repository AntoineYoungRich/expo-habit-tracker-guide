import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type DateKey, monthMatrix } from './dates';

interface Props {
  /** Any day of the month to show. */
  month: DateKey;
  today: DateKey;
  color: string;
  isDone: (day: DateKey) => boolean;
  onToggle: (day: DateKey) => void;
}

/** Month grid, weeks starting on Monday. Past days can be tapped, future days cannot. */
export function CalendarMonth({ month, today, color, isDone, onToggle }: Props) {
  return (
    <View>
      {monthMatrix(month).map((week, i) => (
        <View key={i} style={styles.week}>
          {week.map((day, j) => {
            if (!day) return <View key={j} style={styles.cell} />;
            const done = isDone(day);
            const future = day > today;
            return (
              <Pressable
                key={day}
                style={styles.cell}
                disabled={future}
                onPress={() => onToggle(day)}
                accessibilityRole="button"
                accessibilityLabel={`${day}${done ? ', done' : ''}`}
              >
                <View style={[styles.day, done && { backgroundColor: color }, day === today && { borderColor: color }]}>
                  <Text style={{ color: done ? '#FFFFFF' : future ? '#A1A1AA' : '#18181B' }}>{Number(day.slice(8))}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row' },
  cell: { flex: 1, aspectRatio: 1, padding: 3 },
  day: { flex: 1, borderRadius: 999, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
});
