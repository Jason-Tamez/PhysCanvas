import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { useAppState } from '../state/AppState';

const CARDS = [
  { title: 'Draw the physics', body: 'Pick a topic, set the knowns, and PhysCanvas solves forward or backward with SI math.' },
  { title: 'See it to scale', body: 'Every arrow and curve is drawn from the solved geometry. Practice mode hides the answer until you commit.' },
  { title: 'Stay on this device', body: 'Core solving works offline. Photo parsing is optional and only runs if you add your own Vision key.' },
];

export default function OnboardingScreen() {
  const { theme, finishOnboarding } = useAppState();
  const router = useRouter();
  const [i, setI] = useState(0);
  const card = CARDS[i];
  const done = async () => {
    await finishOnboarding();
    router.replace('/');
  };
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <View style={{ flex: 1, padding: 20, justifyContent: 'center', gap: 16 }}>
        <Text style={{ color: theme.muted }}>{`Card ${i + 1} of 3`}</Text>
        <Text style={{ color: theme.ink, fontSize: 28, fontWeight: '800' }}>{card.title}</Text>
        <Text style={{ color: theme.ink, fontSize: 17, lineHeight: 24 }}>{card.body}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={i < 2 ? 'Next onboarding card' : 'Start using PhysCanvas'}
          onPress={() => (i < 2 ? setI(i + 1) : done())}
        >
          <Text style={{ color: theme.accent, fontSize: 18, fontWeight: '700' }}>{i < 2 ? 'Next' : 'Start'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Skip onboarding" onPress={done}>
          <Text style={{ color: theme.muted }}>Skip</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
