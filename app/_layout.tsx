import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { ApiKeyModal } from '../src/components/ApiKeyModal';
import { colors } from '../src/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded] = useFonts({
    InstrumentSerif: require('../assets/fonts/InstrumentSerif-Regular.ttf'),
    InstrumentSerifItalic: require('../assets/fonts/InstrumentSerif-Italic.ttf'),
    Geist: require('../assets/fonts/Geist-Regular.ttf'),
    JetBrainsMono: require('../assets/fonts/JetBrainsMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.ink[950] }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.ink[950] },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
      </Stack>
      <ApiKeyModal />
      <StatusBar style="light" />
    </View>
  );
}
