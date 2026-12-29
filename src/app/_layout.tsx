import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStateProvider, useAppState } from '../state/AppState';

function RootStack() {
  const { theme, onboarded } = useAppState();
  const router = useRouter();
  useEffect(() => {
    if (!onboarded) router.replace('/onboarding');
  }, [onboarded, router]);
  return (
    <>
      <StatusBar style={theme.name === 'chalkboard' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerStyle: { backgroundColor: theme.panel }, headerTintColor: theme.ink, contentStyle: { backgroundColor: theme.bg } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome', headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <RootStack />
      </AppStateProvider>
    </SafeAreaProvider>
  );
}
