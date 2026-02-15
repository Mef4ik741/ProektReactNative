import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { avatarStorage } from '@/services/avatar-storage';
import { authService, type AccountProfile } from '@/services/auth-service';

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardBg = colorScheme === 'dark' ? '#1c1e1f' : '#f3f4f6';
  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';
  const mutedText = colors.tabIconDefault;

  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const initials = useMemo(() => {
    return 'U';
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const [savedAvatar, apiProfile] = await Promise.all([
          avatarStorage.getAvatarUri(),
          authService.getProfile(),
        ]);

        if (!mounted) return;

        const p = apiProfile.data ?? null;
        setProfile(p);

        const apiAvatar = p?.imageProfileUrl || p?.imageProfileURL || null;
        setAvatarUri(apiAvatar ?? savedAvatar);

        if (apiAvatar) {
          await avatarStorage.setAvatarUri(apiAvatar);
        }
      } catch {
        const saved = await avatarStorage.getAvatarUri();
        if (!mounted) return;
        setAvatarUri(saved);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const onPickAvatar = async () => {
    if (isSaving) return;

    console.log('🖼️ Pick avatar pressed');

    const ensureUserId = async (): Promise<string | null> => {
      if (profile?.id) return profile.id;
      console.log('ℹ️ profile.id is empty, refetching profile before upload...');
      try {
        const pRes = await authService.getProfile();
        const p = pRes.data ?? null;
        if (p) setProfile(p);
        const id = p?.id ?? null;
        console.log('ℹ️ Refetched profile id:', id);
        return id;
      } catch (e) {
        console.log('⚠️ Failed to refetch profile:', e);
        return null;
      }
    };

    if (Platform.OS === 'web') {
      try {
        const file = await new Promise<File | null>((resolve) => {
          if (typeof document === 'undefined') return resolve(null);

          const input = document.createElement('input');
          input.type = 'file';
          input.accept = 'image/*';
          input.onchange = () => {
            const f = input.files?.[0] ?? null;
            resolve(f);
          };
          input.click();
        });

        if (!file) {
          console.log('🛑 No file selected (web)');
          return;
        }

        const previewUrl = typeof URL !== 'undefined' ? URL.createObjectURL(file) : null;
        if (previewUrl) setAvatarUri(previewUrl);

        const userId = await ensureUserId();
        if (!userId) {
          console.log('🛑 No userId, saving locally only');
          if (previewUrl) await avatarStorage.setAvatarUri(previewUrl);
          Alert.alert('Avatar', 'Не удалось получить userId. Аватар сохранён локально, загрузка на сервер пропущена.');
          return;
        }

        setIsSaving(true);
        console.log('➡️ Calling uploadAvatar (web)...');
        const uploadRes = await authService.uploadAvatar({ userId, file });
        const uploadedUrl =
          uploadRes.data?.avatarUrl || uploadRes.data?.imageProfileUrl || uploadRes.data?.imageProfileURL || null;

        if (uploadedUrl) {
          setAvatarUri(uploadedUrl);
          await avatarStorage.setAvatarUri(uploadedUrl);
          setProfile((prev) => (prev ? { ...prev, imageProfileUrl: uploadedUrl } : prev));
        }
      } catch (e) {
        Alert.alert('Upload failed', e instanceof Error ? e.message : 'Could not upload avatar');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow access to your media library to pick an avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
      allowsMultipleSelection: false,
    });

    if (result.canceled) {
      console.log('🛑 Picker canceled (native)');
      return;
    }

    const asset = result.assets?.[0];
    if (!asset?.uri) {
      console.log('🛑 No asset uri (native)');
      return;
    }

    const fileName = asset.fileName || `avatar-${Date.now()}.jpg`;
    const fileType = asset.type === 'image' ? 'image/jpeg' : 'application/octet-stream';

    try {
      setIsSaving(true);

      // Optimistic preview
      setAvatarUri(asset.uri);

      const userId = await ensureUserId();
      if (!userId) {
        console.log('🛑 No userId, saving locally only');
        await avatarStorage.setAvatarUri(asset.uri);
        Alert.alert('Avatar', 'Не удалось получить userId. Аватар сохранён локально, загрузка на сервер пропущена.');
        return;
      }

      console.log('➡️ Calling uploadAvatar (native)...');
      const uploadRes = await authService.uploadAvatar({
        userId,
        file: {
          uri: asset.uri,
          name: fileName,
          type: fileType,
        },
      });

      const uploadedUrl =
        uploadRes.data?.avatarUrl || uploadRes.data?.imageProfileUrl || uploadRes.data?.imageProfileURL || null;

      if (uploadedUrl) {
        setAvatarUri(uploadedUrl);
        await avatarStorage.setAvatarUri(uploadedUrl);
        setProfile((prev) => (prev ? { ...prev, imageProfileUrl: uploadedUrl } : prev));
      } else {
        // fallback to local preview if API didn't return URL
        await avatarStorage.setAvatarUri(asset.uri);
      }
    } catch (e) {
      Alert.alert('Upload failed', e instanceof Error ? e.message : 'Could not upload avatar');
      const saved = await avatarStorage.getAvatarUri();
      setAvatarUri(saved);
    } finally {
      setIsSaving(false);
    }
  };

  const onRemoveAvatar = async () => {
    if (isSaving) return;

    const doRemove = async () => {
      try {
        setIsSaving(true);
        const res = await authService.deleteAvatar();
        const nextUrl = res.data?.imageProfileUrl || res.data?.imageProfileURL || null;

        setAvatarUri(nextUrl);
        await avatarStorage.setAvatarUri(nextUrl);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                imageProfileUrl: nextUrl ?? undefined,
                imageProfileURL: nextUrl ?? undefined,
              }
            : prev
        );

        if (res.data?.message) {
          Alert.alert('Avatar', res.data.message);
        }
      } catch (e) {
        Alert.alert('Remove failed', e instanceof Error ? e.message : 'Could not remove avatar');
      } finally {
        setIsSaving(false);
      }
    };

    if (Platform.OS === 'web') {
      const ok = typeof window !== 'undefined' ? window.confirm('Do you want to remove your avatar?') : true;
      if (ok) await doRemove();
      return;
    }

    Alert.alert('Remove avatar', 'Do you want to remove your avatar?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: doRemove,
      },
    ]);
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]} accessibilityLabel="Profile screen">
      <ThemedText type="title" style={styles.title}>Profile</ThemedText>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { borderColor }]}> 
          <View style={styles.avatarWrap}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} contentFit="cover" />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: colors.tint }]}>
                <ThemedText style={styles.initials}>{initials}</ThemedText>
              </View>
            )}
          </View>

          <View style={styles.headerMain}>
            <ThemedText style={styles.name}>{profile?.username || 'Your profile'}</ThemedText>
            <ThemedText style={[styles.subtitle, { color: mutedText }]}>
              {isLoading ? 'Loading…' : profile?.isConfirmed ? 'Email confirmed' : 'Email not confirmed'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Actions</ThemedText>

          <Pressable
            onPress={onPickAvatar}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionBtn,
              { backgroundColor: colors.tint, opacity: pressed || isSaving ? 0.9 : 1 },
            ]}>
            <IconSymbol name="arrow.up.circle.fill" size={18} color="#fff" />
            <ThemedText style={styles.actionBtnText}>{isSaving ? 'Saving…' : 'Upload avatar'}</ThemedText>
          </Pressable>

          <Pressable
            onPress={onRemoveAvatar}
            disabled={!avatarUri || isSaving}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionBtn,
              {
                backgroundColor: cardBg,
                borderColor,
                borderWidth: 1,
                opacity: !avatarUri || isSaving ? 0.5 : pressed ? 0.85 : 1,
              },
            ]}>
            <IconSymbol name="trash.fill" size={18} color={colors.text} />
            <ThemedText style={[styles.actionBtnText, { color: colors.text }]}>Remove avatar</ThemedText>
          </Pressable>
        </View>

        <View style={styles.section}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Info</ThemedText>
          <View style={[styles.row, { borderColor }]}> 
            <ThemedText style={[styles.rowLabel, { color: mutedText }]}>Created</ThemedText>
            <ThemedText style={styles.rowValue}>
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
            </ThemedText>
          </View>
        </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  avatarWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '900',
  },
  headerMain: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 12,
  },
  section: {
    paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  actionBtn: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '900',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 14,
  },
  rowLabel: {
    fontSize: 12,
    fontWeight: '800',
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontWeight: '700',
  },
});
