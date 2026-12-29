import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { StudioWorkspace } from '../../studio/StudioWorkspace';
import { useAppState } from '../../state/AppState';
import { Screen } from '../../components/Screen';

export default function PracticeScreen() {
  const { moduleId, setPracticeMode, stats, theme } = useAppState();
  useEffect(() => {
    setPracticeMode(true);
    return () => setPracticeMode(false);
  }, [setPracticeMode]);
  const acc = stats.attempts ? Math.round((100 * stats.correct) / stats.attempts) : 0;
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
        <Text style={{ color: theme.ink }}>{`Streak ${stats.streak} · Accuracy ${acc}% · Attempts ${stats.attempts}`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Practice uses the current Studio module">
          <Text style={{ color: theme.muted }}>Generate a random problem from Studio after opening a topic.</Text>
        </Pressable>
      </View>
      <StudioWorkspace moduleId={moduleId} />
    </Screen>
  );
}
