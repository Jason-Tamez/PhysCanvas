import { Pressable, ScrollView, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Screen } from '../../components/Screen';
import { useAppState } from '../../state/AppState';

export default function SavedScreen() {
  const { theme, saved, deletePreset, duplicatePreset, setModuleId, replaceLibrary } = useAppState();
  return (
    <Screen style={{ backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text style={{ color: theme.ink, fontSize: 22, fontWeight: '800', marginBottom: 12 }} accessibilityLabel="Saved presets">Saved presets</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Export JSON library backup"
          onPress={async () => {
            const file = new File(Paths.cache, 'physcanvas-library.json');
            await file.write(JSON.stringify(saved, null, 2));
            if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
          }}
        >
          <Text style={{ color: theme.accent, marginBottom: 12 }}>Export library backup</Text>
        </Pressable>
        {saved.length === 0 ? <Text style={{ color: theme.muted }}>No saved problems yet. Save one from Studio.</Text> : null}
        {saved.map((s) => (
          <View key={s.id} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 12, marginBottom: 10, backgroundColor: theme.panel }}>
            <Text style={{ color: theme.ink, fontWeight: '700' }}>{s.title}</Text>
            <Text style={{ color: theme.muted }}>{s.moduleId}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Load ${s.title}`} onPress={() => setModuleId(s.moduleId)}>
              <Text style={{ color: theme.accent }}>Select module</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Duplicate ${s.title}`} onPress={() => duplicatePreset(s.id)}>
              <Text style={{ color: theme.accent2 }}>Duplicate</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Share ${s.title}`}
              onPress={async () => {
                const file = new File(Paths.cache, `${s.id}.json`);
                await file.write(s.json);
                if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
              }}
            >
              <Text style={{ color: theme.accent2 }}>Share JSON</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${s.title}`} onPress={() => deletePreset(s.id)}>
              <Text style={{ color: theme.danger }}>Delete</Text>
            </Pressable>
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Restore empty library"
          onPress={() => replaceLibrary([])}
        >
          <Text style={{ color: theme.muted, marginTop: 8 }}>Clear library</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
