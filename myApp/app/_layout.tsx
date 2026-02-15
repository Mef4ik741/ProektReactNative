import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { tokenStorage } from '@/services/token-storage';

export const unstable_settings = {
  anchor: '(auth)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const router = useRouter();
  const segments = useSegments();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [hasToken, setHasToken] = useState<boolean>(false);

  const routeGroup = segments[0];

  useEffect(() => {
    let mounted = true;

    setIsCheckingAuth(true);

    (async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (!mounted) return;
        setHasToken(!!token);
      } finally {
        if (mounted) setIsCheckingAuth(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [routeGroup]);

  useEffect(() => {
    if (isCheckingAuth) return;

    const inAuthGroup = routeGroup === '(auth)';
    const inTabsGroup = routeGroup === '(tabs)';

    if (!hasToken && inTabsGroup) {
      router.replace('/(auth)/login');
      return;
    }

    if (hasToken && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [hasToken, isCheckingAuth, router, routeGroup]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack initialRouteName="(auth)">
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
