import { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { parseWordProblem } from '../../core/parser';
import { buildVisionRequestBody, parseVisionResponseText, type VisionExtraction } from '../../core/vision';
import { useAppState } from '../../state/AppState';
import type { ModuleId } from '../../modules/registry';

export default function ScanScreen() {
  const { theme, vision, setModuleId } = useAppState();
  const router = useRouter();
  const [uri, setUri] = useState<string | null>(null);
  const [b64, setB64] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const [parsed, setParsed] = useState<VisionExtraction | null>(null);
  const offline = text.trim() ? parseWordProblem(text) : null;

  const pick = async (camera: boolean) => {
    const perm = camera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setStatus('Permission is required to use the camera or photo library.');
      return;
    }
    const result = camera
      ? await ImagePicker.launchCameraAsync({ base64: true, quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ base64: true, quality: 0.6 });
    if (!result.canceled && result.assets[0]) {
      setUri(result.assets[0].uri);
      setB64(result.assets[0].base64 ?? null);
      setParsed(null);
    }
  };

  const analyze = async () => {
    if (!vision.apiKey || !vision.baseUrl) {
      setStatus('Add a Vision endpoint and key in Settings, or paste the problem text below.');
      return;
    }
    if (!b64) {
      setStatus('Pick or snap a photo first.');
      return;
    }
    setStatus('Analyzing photo…');
    try {
      const res = await fetch(`${vision.baseUrl.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${vision.apiKey}` },
        body: JSON.stringify(buildVisionRequestBody(vision.model, b64)),
      });
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content;
      const checked = parseVisionResponseText(typeof content === 'string' ? content : JSON.stringify(content ?? {}));
      if (!checked.ok) {
        setStatus(checked.error);
        return;
      }
      setParsed(checked.value);
      setStatus('Review the extracted fields, then open Studio.');
    } catch {
      setStatus('The Vision request failed. You can still paste the problem text for the offline parser.');
    }
  };

  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: theme.ink, fontSize: 24, fontWeight: '800' }}>Scan</Text>
        <Text style={{ color: theme.muted }}>
          Photos stay on this device unless you configure your own Vision endpoint and tap Analyze Photo.
        </Text>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Take problem photo" onPress={() => pick(true)}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>Camera</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Pick problem photo" onPress={() => pick(false)}>
            <Text style={{ color: theme.accent, fontWeight: '700' }}>Photo Library</Text>
          </Pressable>
        </View>
        {uri ? <Image source={{ uri }} style={{ width: '100%', height: 220, borderRadius: 12 }} accessibilityLabel="Selected problem photo" /> : null}
        {vision.apiKey ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Analyze Photo" onPress={analyze}>
            <Text style={{ color: theme.accent2, fontWeight: '700' }}>Analyze Photo</Text>
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Open Settings for Vision setup" onPress={() => router.push('/settings')}>
            <Text style={{ color: theme.accent2 }}>No Vision key yet — open Settings, or paste text below.</Text>
          </Pressable>
        )}
        {parsed ? (
          <View style={{ gap: 4 }}>
            <Text style={{ color: theme.ink }}>{parsed.problemSummary}</Text>
            <Text style={{ color: theme.muted }}>{`Module ${parsed.moduleId}, target ${parsed.targetUnknown}`}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open extracted problem in Studio"
              onPress={() => {
                setModuleId(parsed.moduleId as ModuleId);
                router.push('/studio');
              }}
            >
              <Text style={{ color: theme.accent }}>Open in Studio</Text>
            </Pressable>
          </View>
        ) : null}
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Paste or type the problem for the offline parser"
          placeholderTextColor={theme.muted}
          accessibilityLabel="Offline problem text"
          multiline
          style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, minHeight: 90, padding: 10, color: theme.ink }}
        />
        {offline ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open parsed text in Studio"
            onPress={() => {
              setModuleId(offline.bestModule as ModuleId);
              router.push('/studio');
            }}
          >
            <Text style={{ color: theme.accent }}>{`Parser match: ${offline.bestModule}`}</Text>
          </Pressable>
        ) : null}
        {status ? <Text style={{ color: theme.muted }}>{status}</Text> : null}
      </ScrollView>
    </Screen>
  );
}
