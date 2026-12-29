import { ScrollView, Text } from 'react-native';
import { useAppState } from '../state/AppState';

export default function PrivacyScreen() {
  const { theme } = useAppState();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, gap: 10 }}>
      <Text style={{ color: theme.ink, fontSize: 24, fontWeight: '800' }}>Privacy</Text>
      <Text style={{ color: theme.ink, lineHeight: 22 }}>
        PhysCanvas is an offline studio. It does not create accounts, does not show ads, and does not send problem data, diagrams, or settings to a server.
      </Text>
      <Text style={{ color: theme.ink, lineHeight: 22 }}>
        Saved presets and the chalkboard/paper theme live in on-device storage. Export uses the system share sheet only when you tap Export or Share.
      </Text>
      <Text style={{ color: theme.ink, lineHeight: 22 }}>
        The app makes no network calls at runtime. There is no tracking SDK and no analytics identifier.
      </Text>
    </ScrollView>
  );
}
