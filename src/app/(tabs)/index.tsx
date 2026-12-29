import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { MODULES } from '../../modules/registry';
import { parseWordProblem } from '../../core/parser';
import { useAppState } from '../../state/AppState';
import { Screen } from '../../components/Screen';

export default function TopicsScreen() {
  const { theme, setModuleId } = useAppState();
  const router = useRouter();
  const [q, setQ] = useState('');
  const parsed = useMemo(() => (q.trim() ? parseWordProblem(q) : null), [q]);

  return (
    <Screen style={{ backgroundColor: theme.bg }}>
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={styles.pad}>
      <Text style={[styles.title, { color: theme.ink }]}>PhysCanvas</Text>
      <Text style={{ color: theme.muted, marginBottom: 12 }}>
        Offline diagram studio for mechanics, fluids, waves, and sound. Paste a word problem to auto-fill a module.
      </Text>
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Paste an original word problem…"
        placeholderTextColor={theme.muted}
        accessibilityLabel="Word problem parser input"
        style={[styles.input, { color: theme.ink, borderColor: theme.border, backgroundColor: theme.card }]}
        multiline
      />
      {parsed ? (
        <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.panel }]}>
          <Text style={{ color: theme.accent, fontWeight: '700' }}>{`Best match: ${parsed.bestModule}`}</Text>
          {parsed.parsedSummary.map((s) => (
            <Text key={s} style={{ color: theme.ink }}>{s}</Text>
          ))}
          {parsed.missingHints.map((s) => (
            <Text key={s} style={{ color: theme.danger }}>{s}</Text>
          ))}
          <Pressable
            accessibilityLabel="Open parsed module in Studio"
            onPress={() => {
              setModuleId(parsed.bestModule as typeof MODULES[number]['id']);
              router.push('/studio');
            }}
          >
            <Text style={{ color: theme.accent2, marginTop: 8 }}>Open in Studio</Text>
          </Pressable>
        </View>
      ) : null}
      {MODULES.map((m) => (
        <Pressable
          key={m.id}
          accessibilityLabel={`Open ${m.title}`}
          accessibilityRole="button"
          onPress={() => {
            setModuleId(m.id);
            router.push('/studio');
          }}
          style={[styles.card, { borderColor: theme.border, backgroundColor: theme.panel }]}
        >
          <Text style={{ color: theme.ink, fontSize: 18, fontWeight: '700' }}>{m.title}</Text>
          <Text style={{ color: theme.muted }}>{m.blurb}</Text>
        </Pressable>
      ))}
    </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, minHeight: 80, padding: 10, marginBottom: 12 },
  card: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 10 },
});
