import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Screen } from '../../components/Screen';
import { INERTIA_FORMULAS, MATERIAL_FRICTION, REFERENCE_CONSTANTS, TRIG_IDENTITIES } from '../../core/constants';
import { useAppState } from '../../state/AppState';

export default function ReferenceScreen() {
  const { theme } = useAppState();
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const constants = useMemo(
    () => REFERENCE_CONSTANTS.filter((c) => !needle || `${c.label} ${c.value}`.toLowerCase().includes(needle)),
    [needle],
  );
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <Text style={{ color: theme.ink, fontSize: 24, fontWeight: '800' }}>Reference</Text>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search constants, friction, inertia…"
          placeholderTextColor={theme.muted}
          accessibilityLabel="Search reference"
          style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, padding: 10, color: theme.ink }}
        />
        {constants.map((c) => (
          <Pressable
            key={c.key}
            accessibilityRole="button"
            accessibilityLabel={`Copy ${c.label}`}
            onPress={() => Clipboard.setStringAsync(c.insert !== undefined ? String(c.insert) : c.value)}
            style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 10, padding: 10 }}
          >
            <Text style={{ color: theme.ink, fontWeight: '700' }}>{c.label}</Text>
            <Text style={{ color: theme.muted }}>{c.value} · tap to copy</Text>
          </Pressable>
        ))}
        <Text style={{ color: theme.accent, fontWeight: '700', marginTop: 8 }}>Material friction</Text>
        {MATERIAL_FRICTION.filter((m) => !needle || m.material.includes(needle)).map((m) => (
          <Text key={m.material} style={{ color: theme.ink }}>{`${m.material}: μs=${m.mu_s}, μk=${m.mu_k}`}</Text>
        ))}
        <Text style={{ color: theme.accent, fontWeight: '700', marginTop: 8 }}>Moments of inertia</Text>
        {INERTIA_FORMULAS.map((f) => (
          <Text key={f.shape} style={{ color: theme.ink }}>{`${f.shape}: ${f.formula}`}</Text>
        ))}
        <Text style={{ color: theme.accent, fontWeight: '700', marginTop: 8 }}>Trig identities</Text>
        {TRIG_IDENTITIES.map((t) => (
          <Text key={t.name} style={{ color: theme.ink }}>{`${t.name}: ${t.formula}`}</Text>
        ))}
      </ScrollView>
    </Screen>
  );
}
