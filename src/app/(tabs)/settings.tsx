import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { G_PRESETS } from '../../core/constants';
import { useAppState } from '../../state/AppState';

export default function SettingsScreen() {
  const { theme, settings, updateSettings, vision, saveVision, clearVision } = useAppState();
  const router = useRouter();
  const [baseUrl, setBaseUrl] = useState(vision.baseUrl);
  const [model, setModel] = useState(vision.model);
  const [apiKey, setApiKey] = useState(vision.apiKey);
  const [msg, setMsg] = useState('');

  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={{ color: theme.ink, fontSize: 22, fontWeight: '800' }}>Settings</Text>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Gravity g</Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          {G_PRESETS.map((g) => (
            <Pressable key={g} accessibilityRole="button" accessibilityLabel={`Set g to ${g}`} onPress={() => updateSettings({ g })}>
              <Text style={{ color: settings.g === g ? theme.accent : theme.ink }}>{String(g)}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Sig figs</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {([2, 3, 4, 'auto'] as const).map((s) => (
            <Pressable key={String(s)} accessibilityRole="button" accessibilityLabel={`Sig figs ${s}`} onPress={() => updateSettings({ sigFigs: s })}>
              <Text style={{ color: settings.sigFigs === s ? theme.accent : theme.ink }}>{String(s)}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Sign conventions</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Toggle ramp axis" onPress={() => updateSettings({ axisX: settings.axisX === 'downRamp' ? 'upRamp' : 'downRamp' })}>
          <Text style={{ color: theme.ink }}>{`+x ${settings.axisX === 'downRamp' ? 'down ramp' : 'up ramp'}`}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Toggle y axis" onPress={() => updateSettings({ axisY: settings.axisY === 'up' ? 'down' : 'up' })}>
          <Text style={{ color: theme.ink }}>{`+y ${settings.axisY}`}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Toggle torque sign" onPress={() => updateSettings({ torqueSign: settings.torqueSign === 'ccw' ? 'cw' : 'ccw' })}>
          <Text style={{ color: theme.ink }}>{settings.torqueSign === 'ccw' ? 'CCW positive' : 'CW positive'}</Text>
        </Pressable>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Teaching style</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Concise Walkthrough" onPress={() => updateSettings({ teachingStyle: 'concise' })}>
          <Text style={{ color: settings.teachingStyle === 'concise' ? theme.accent : theme.ink }}>Concise Walkthrough</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Deep Intuition" onPress={() => updateSettings({ teachingStyle: 'deep' })}>
          <Text style={{ color: settings.teachingStyle === 'deep' ? theme.accent : theme.ink }}>Deep Intuition</Text>
        </Pressable>
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Theme</Text>
        {(['system', 'chalkboard', 'paper'] as const).map((t) => (
          <Pressable key={t} accessibilityRole="button" accessibilityLabel={`Theme ${t}`} onPress={() => updateSettings({ theme: t })}>
            <Text style={{ color: settings.theme === t ? theme.accent : theme.ink }}>{t}</Text>
          </Pressable>
        ))}
        <Text style={{ color: theme.ink, fontWeight: '700' }}>Optional Vision API</Text>
        <Text style={{ color: theme.muted }}>The key is stored in the device secure store. Nothing is baked into the app.</Text>
        <TextInput value={baseUrl} onChangeText={setBaseUrl} accessibilityLabel="Vision base URL" placeholder="https://api.x.ai/v1" placeholderTextColor={theme.muted} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 8, color: theme.ink }} />
        <TextInput value={model} onChangeText={setModel} accessibilityLabel="Vision model name" style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 8, color: theme.ink }} />
        <TextInput value={apiKey} onChangeText={setApiKey} accessibilityLabel="Vision API key" secureTextEntry placeholder="API key" placeholderTextColor={theme.muted} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 8, padding: 8, color: theme.ink }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Save Vision settings"
          onPress={async () => {
            await saveVision({ baseUrl, model, apiKey });
            setMsg('Vision settings saved on this device.');
          }}
        >
          <Text style={{ color: theme.accent }}>Save Vision settings</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Test Vision settings"
          onPress={() => setMsg(apiKey && baseUrl ? 'Endpoint and key are present. Photo analysis still requires a working provider.' : 'Add a base URL and key first.')}
        >
          <Text style={{ color: theme.accent2 }}>Test</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove Vision settings"
          onPress={async () => {
            await clearVision();
            setApiKey('');
            setMsg('Vision key removed.');
          }}
        >
          <Text style={{ color: theme.danger }}>Remove</Text>
        </Pressable>
        {msg ? <Text style={{ color: theme.muted }}>{msg}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Open Privacy screen" onPress={() => router.push('/privacy')}>
          <Text style={{ color: theme.accent, fontWeight: '700' }}>Privacy + Licenses</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
