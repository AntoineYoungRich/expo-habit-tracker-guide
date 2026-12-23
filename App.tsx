import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { HabitTracker } from './src/HabitTracker';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F5F5FA' }}>
        <HabitTracker />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
