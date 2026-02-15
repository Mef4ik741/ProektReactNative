import { router } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { setColorSchemePreference, useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth-service';
import { tokenStorage } from '@/services/token-storage';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';
  const mutedText = colors.tabIconDefault;

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundsEnabled, setSoundsEnabled] = useState(true);
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(true);
  const [showLastSeen, setShowLastSeen] = useState(true);

  const doLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const refreshToken = await tokenStorage.getRefreshToken();
      console.log('🔐 Logout: refreshToken present:', !!refreshToken);

      if (refreshToken) {
        try {
          console.log('➡️ Calling POST /api/Auth/logout');
          await authService.logout({ refreshToken });
          console.log('✅ Logout API call finished');
        } catch (e) {
          console.log('⚠️ Logout API failed (ignored):', e);
        }
      } else {
        console.log('⚠️ No refreshToken found, skipping /api/Auth/logout call');
      }

      await tokenStorage.clearTokens();
      router.replace('/(auth)/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const onLogout = async () => {
    if (isLoggingOut) return;

    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm('Are you sure you want to log out?') : true;
      if (ok) await doLogout();
      return;
    }

    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: doLogout,
      },
    ]);
  };

  const onToggleTheme = async () => {
    const next = colorScheme === 'dark' ? 'light' : 'dark';
    try {
      await setColorSchemePreference(next);
    } catch {
      // ignore
    }
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Settings screen">
      <ThemedText type="title" style={styles.title}>Settings</ThemedText>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Account</ThemedText>

        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}>
          <View style={styles.rowIcon}>
            <IconSymbol name="person.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Profile</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Avatar, username, roles</ThemedText>
          </View>
          <ThemedText style={[styles.chevron, { color: mutedText }]}>›</ThemedText>
        </Pressable>

        <Pressable
          onPress={() => Alert.alert('Security', 'Demo settings screen. Add real endpoints when backend is ready.')}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}>
          <View style={styles.rowIcon}>
            <IconSymbol name="lock.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Security</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Password, devices</ThemedText>
          </View>
          <ThemedText style={[styles.chevron, { color: mutedText }]}>›</ThemedText>
        </Pressable>
      </View>

      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Preferences</ThemedText>

        <Pressable
          onPress={() => setPushEnabled((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: pushEnabled }}
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.rowIcon}>
            <IconSymbol name="bell.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Push notifications</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>New messages and calls</ThemedText>
          </View>
          <Switch
            value={pushEnabled}
            onValueChange={setPushEnabled}
            trackColor={{ false: borderColor, true: colors.tint }}
            thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
          />
        </Pressable>

        <Pressable
          onPress={() => setSoundsEnabled((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: soundsEnabled }}
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.rowIcon}>
            <IconSymbol name="speaker.wave.2.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Sounds</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Play message sound</ThemedText>
          </View>
          <Switch
            value={soundsEnabled}
            onValueChange={setSoundsEnabled}
            trackColor={{ false: borderColor, true: colors.tint }}
            thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
          />
        </Pressable>

        <Pressable
          onPress={onToggleTheme}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.rowIcon}>
            <IconSymbol name="moon.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Theme</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Current: {colorScheme}</ThemedText>
          </View>
          <ThemedText style={[styles.chevron, { color: mutedText }]}>{colorScheme === 'dark' ? 'Dark' : 'Light'}</ThemedText>
        </Pressable>
      </View>

      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Privacy</ThemedText>

        <Pressable
          onPress={() => setReadReceiptsEnabled((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: readReceiptsEnabled }}
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.rowIcon}>
            <IconSymbol name="checkmark.circle.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Read receipts</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Show when messages are read</ThemedText>
          </View>
          <Switch
            value={readReceiptsEnabled}
            onValueChange={setReadReceiptsEnabled}
            trackColor={{ false: borderColor, true: colors.tint }}
            thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
          />
        </Pressable>

        <Pressable
          onPress={() => setShowLastSeen((prev) => !prev)}
          accessibilityRole="switch"
          accessibilityState={{ checked: showLastSeen }}
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.rowIcon}>
            <IconSymbol name="clock.fill" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Last seen</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>Show last online time</ThemedText>
          </View>
          <Switch
            value={showLastSeen}
            onValueChange={setShowLastSeen}
            trackColor={{ false: borderColor, true: colors.tint }}
            thumbColor={Platform.OS === 'android' ? '#fff' : undefined}
          />
        </Pressable>
      </View>

      <View style={styles.section}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Support</ThemedText>

        <Pressable
          onPress={() => Alert.alert('Help', 'Demo app. Add FAQ / support chat later.')}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}>
          <View style={styles.rowIcon}>
            <IconSymbol name="questionmark.circle" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>Help</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>FAQ and support</ThemedText>
          </View>
          <ThemedText style={[styles.chevron, { color: mutedText }]}>›</ThemedText>
        </Pressable>

        <Pressable
          onPress={() => Alert.alert('About', 'ProjectBro\nVersion: 0.1.0')}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.row,
            { borderColor, opacity: pressed ? 0.85 : 1 },
          ]}>
          <View style={styles.rowIcon}>
            <IconSymbol name="info.circle" size={18} color={colors.text} />
          </View>
          <View style={styles.rowMain}>
            <ThemedText style={styles.rowTitle}>About</ThemedText>
            <ThemedText style={[styles.rowSubtitle, { color: mutedText }]}>App info</ThemedText>
          </View>
          <ThemedText style={[styles.chevron, { color: mutedText }]}>›</ThemedText>
        </Pressable>
      </View>

      <Pressable
        onPress={onLogout}
        style={({ pressed }) => [
          styles.logoutBtn,
          {
            backgroundColor: '#dc2626',
            opacity: pressed || isLoggingOut ? 0.85 : 1,
          },
        ]}
        accessibilityRole="button">
        <ThemedText style={styles.logoutText}>{isLoggingOut ? 'Logging out...' : 'Log out'}</ThemedText>
      </Pressable>

      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 16,
  },
  title: {
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  section: {
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    paddingHorizontal: 16,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 0,
    borderWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowMain: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  rowSubtitle: {
    fontSize: 12,
  },
  chevron: {
    fontSize: 22,
    fontWeight: '900',
    marginLeft: 10,
  },
  logoutBtn: {
    marginTop: 'auto',
    borderRadius: 0,
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '800',
  },
});
