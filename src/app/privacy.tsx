import { ScrollView, Text } from 'react-native';
import { Screen } from '../components/Screen';
import { useAppState } from '../state/AppState';

const LICENSES = [
  'Expo and Expo Router — MIT',
  'React and React Native — MIT',
  'react-native-svg — MIT',
  'three — MIT',
  'expo-gl, expo-haptics, expo-image-picker, expo-secure-store, expo-file-system, expo-sharing — MIT',
  'AsyncStorage — MIT',
  'react-native-view-shot — MIT',
];

export default function PrivacyScreen() {
  const { theme } = useAppState();
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: theme.ink, fontSize: 24, fontWeight: '800' }}>Privacy + Licenses</Text>
        <Text style={{ color: theme.ink, lineHeight: 22 }}>
          PhysCanvas does not create accounts, show ads, or run analytics. Core solving stays on this device.
        </Text>
        <Text style={{ color: theme.ink, lineHeight: 22 }}>
          Photos stay on device unless you enter your own Vision API endpoint and key and tap Analyze Photo. That request goes only to the endpoint you configured.
        </Text>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Open-source licenses</Text>
        {LICENSES.map((l) => (
          <Text key={l} style={{ color: theme.muted }}>{l}</Text>
        ))}
      </ScrollView>
    </Screen>
  );
}
