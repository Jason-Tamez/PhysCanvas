import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { useAppState } from '../../state/AppState';

function TabLabel({ label, color }: { label: string; color: string }) {
  return <Text style={{ color, fontSize: 11, fontWeight: '700' }}>{label}</Text>;
}

export default function TabsLayout() {
  const { theme } = useAppState();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: theme.panel },
        headerTintColor: theme.ink,
        tabBarStyle: { backgroundColor: theme.panel, borderTopColor: theme.border },
        tabBarActiveTintColor: theme.accent,
        tabBarInactiveTintColor: theme.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Topics', tabBarLabel: ({ color }) => <TabLabel label="Topics" color={String(color)} />, tabBarAccessibilityLabel: 'Topics' }} />
      <Tabs.Screen name="scan" options={{ title: 'Scan', tabBarLabel: ({ color }) => <TabLabel label="Scan" color={String(color)} />, tabBarAccessibilityLabel: 'Scan' }} />
      <Tabs.Screen name="studio" options={{ title: 'Studio', tabBarLabel: ({ color }) => <TabLabel label="Studio" color={String(color)} />, tabBarAccessibilityLabel: 'Studio' }} />
      <Tabs.Screen name="practice" options={{ title: 'Practice', tabBarLabel: ({ color }) => <TabLabel label="Practice" color={String(color)} />, tabBarAccessibilityLabel: 'Practice' }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarLabel: ({ color }) => <TabLabel label="Saved" color={String(color)} />, tabBarAccessibilityLabel: 'Saved' }} />
      <Tabs.Screen name="reference" options={{ title: 'Reference', tabBarLabel: ({ color }) => <TabLabel label="Ref" color={String(color)} />, tabBarAccessibilityLabel: 'Reference' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarLabel: ({ color }) => <TabLabel label="Settings" color={String(color)} />, tabBarAccessibilityLabel: 'Settings' }} />
    </Tabs>
  );
}
