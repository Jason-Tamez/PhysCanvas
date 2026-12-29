import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAppState } from '../../state/AppState';

export default function SettingsScreen() {
  const { theme, themeName, setThemeName } = useAppState();
  const router = useRouter();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Text style={{ color: theme.ink, fontSize: 22, fontWeight: '800' }}>Settings</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: theme.ink }}>Dark Chalkboard theme</Text>
        <Switch
          value={themeName === 'chalkboard'}
          onValueChange={(v) => setThemeName(v ? 'chalkboard' : 'paper')}
          accessibilityLabel="Toggle Dark Chalkboard or Light Paper theme"
        />
      </View>
      <Text style={{ color: theme.muted }}>Light Paper is the alternate classroom theme. All work stays on this device.</Text>
      <Text style={{ color: theme.ink }}>PhysCanvas never contacts a server. Export uses the iOS share sheet only when you ask.</Text>
      <Pressable accessibilityLabel="Open Privacy screen" onPress={() => router.push('/privacy')}>
        <Text style={{ color: theme.accent, fontWeight: '700' }}>Privacy</Text>
      </Pressable>
    </ScrollView>
  );
}
