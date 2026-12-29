import { Pressable, ScrollView, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { useAppState } from '../../state/AppState';

export default function SavedScreen() {
  const { theme, saved, deletePreset, setModuleId } = useAppState();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ color: theme.ink, fontSize: 22, fontWeight: '800', marginBottom: 12 }} accessibilityLabel="Saved presets">Saved presets</Text>
      <Text style={{ color: theme.muted, marginBottom: 12 }}>Load, share, or delete JSON snapshots stored only on this device.</Text>
      {saved.length === 0 ? <Text style={{ color: theme.muted }}>No saved problems yet. Save one from Studio.</Text> : null}
      {saved.map((s) => (
        <View key={s.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 12, marginBottom: 10, backgroundColor: theme.panel }}>
          <Text style={{ color: theme.ink, fontWeight: '700' }}>{s.title}</Text>
          <Text style={{ color: theme.muted }}>{s.moduleId}</Text>
          <Pressable accessibilityLabel={`Load ${s.title}`} onPress={() => setModuleId(s.moduleId)}>
            <Text style={{ color: theme.accent }}>Select module</Text>
          </Pressable>
          <Pressable
            accessibilityLabel={`Share ${s.title}`}
            onPress={async () => {
              const file = new File(Paths.cache, `${s.id}.json`);
              await file.write(s.json);
              if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
            }}
          >
            <Text style={{ color: theme.accent2 }}>Share JSON</Text>
          </Pressable>
          <Pressable accessibilityLabel={`Delete ${s.title}`} onPress={() => deletePreset(s.id)}>
            <Text style={{ color: theme.danger }}>Delete</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
