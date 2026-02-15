import { Link, router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { authService } from '@/services/auth-service';
import { tokenStorage } from '@/services/token-storage';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = useMemo(() => username.trim().length > 0 && password.length > 0, [username, password]);

  const onSubmit = async () => {
    const u = username.trim();

    if (!u) {
      setError('Username is required');
      return;
    }

    if (!password) {
      setError('Password is required');
      return;
    }

    setError(null);

    try {
      setIsSubmitting(true);

      const res = await authService.loginByUsername({
        username: u,
        password,
      });

      if (!res.isSuccess) {
        setError(res.message || 'Login failed');
        return;
      }

      const accessToken = res.data?.accessToken;
      const refreshToken = res.data?.refreshToken;

      if (!accessToken) {
        setError('Server did not return accessToken');
        return;
      }

      await tokenStorage.setTokens({ accessToken, refreshToken: refreshToken ?? null });
      router.replace('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Login screen">
      <ThemedText type="title" style={styles.title}>Login</ThemedText>

      <ThemedText style={styles.label}>Username</ThemedText>
      <TextInput
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        placeholder="Enter username"
        placeholderTextColor={colors.icon}
        style={[styles.input, { borderColor: colors.icon, color: colors.text }]}
      />

      <ThemedText style={styles.label}>Password</ThemedText>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Enter password"
        placeholderTextColor={colors.icon}
        style={[styles.input, { borderColor: colors.icon, color: colors.text }]}
      />

      {error ? (
        <ThemedText style={styles.error} accessibilityLabel="Login error">
          {error}
        </ThemedText>
      ) : null}

      <Pressable
        onPress={onSubmit}
        disabled={!canSubmit || isSubmitting}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: canSubmit && !isSubmitting ? colors.tint : colors.tabIconDefault,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
        accessibilityRole="button">
        <ThemedText style={styles.buttonText}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </ThemedText>
      </Pressable>

      <ThemedView style={styles.footer}>
        <ThemedText>Don&apos;t have an account? </ThemedText>
        <Link href="/(auth)/register">
          <ThemedText type="link">Register</ThemedText>
        </Link>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    gap: 10,
  },
  title: {
    marginBottom: 10,
  },
  label: {
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  error: {
    color: '#dc2626',
    marginTop: 6,
  },
  button: {
    marginTop: 10,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  footer: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
