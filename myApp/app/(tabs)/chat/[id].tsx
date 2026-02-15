import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Message = {
  id: string;
  text?: string;
  media?: {
    uri: string;
    type: 'image' | 'video' | 'unknown';
  };
  direction: 'in' | 'out';
  time: string;
};

export default function ChatScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title?: string }>();

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardBg = colorScheme === 'dark' ? '#1c1e1f' : '#f3f4f6';
  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';

  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: 'm1', text: `Hello from chat #${id}`, direction: 'in', time: '09:40' },
    { id: 'm2', text: 'This is a demo dialog screen.', direction: 'in', time: '09:41' },
    { id: 'm3', text: 'You can type and send messages here.', direction: 'out', time: '09:42' },
  ]);

  const headerTitle = useMemo(() => {
    if (typeof title === 'string' && title.trim().length > 0) return title;
    return `Chat ${id}`;
  }, [id, title]);

  const onSend = () => {
    const text = draft.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        text,
        direction: 'out',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setDraft('');
  };

  const pushMediaMessage = (asset: ImagePicker.ImagePickerAsset) => {
    const uri = asset.uri;
    const t = asset.type;
    const mediaType: 'image' | 'video' | 'unknown' = t === 'image' || t === 'video' ? t : 'unknown';

    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        direction: 'out',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        media: {
          uri,
          type: mediaType,
        },
      },
    ]);
  };

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 1,
      allowsMultipleSelection: false,
    });

    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset) return;
    pushMediaMessage(asset);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset) return;
    pushMediaMessage(asset);
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Chat screen">
      <Stack.Screen
        options={{
          title: headerTitle,
          headerShown: true,
          headerRight: () => (
            <View style={styles.headerActions}>
              <Pressable
                onPress={() => {}}
                accessibilityRole="button"
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
                <MaterialCommunityIcons name="phone-outline" size={22} color={colors.text} />
              </Pressable>
              <Pressable
                onPress={() => {}}
                accessibilityRole="button"
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
                <MaterialCommunityIcons name="dots-vertical" size={22} color={colors.text} />
              </Pressable>
            </View>
          ),
        }}
      />

      <FlatList
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.direction === 'out' ? styles.outBubble : styles.inBubble,
              {
                backgroundColor: item.direction === 'out' ? colors.tint : cardBg,
                borderColor,
              },
            ]}>
            {item.media?.type === 'image' ? (
              <Image
                source={{ uri: item.media.uri }}
                style={styles.mediaImage}
                contentFit="cover"
              />
            ) : null}

            {item.media?.type === 'video' ? (
              <View style={styles.videoStub}>
                <MaterialCommunityIcons
                  name="video-outline"
                  size={22}
                  color={item.direction === 'out' ? '#fff' : colors.text}
                />
                <ThemedText
                  style={{
                    color: item.direction === 'out' ? '#fff' : colors.text,
                    fontWeight: '700',
                  }}>
                  Video
                </ThemedText>
              </View>
            ) : null}

            {item.text ? (
              <ThemedText
                style={{
                  color: item.direction === 'out' ? '#fff' : colors.text,
                  fontWeight: '600',
                }}>
                {item.text}
              </ThemedText>
            ) : null}
            <ThemedText style={[styles.time, { color: item.direction === 'out' ? 'rgba(255,255,255,0.85)' : colors.tabIconDefault }]}
            >
              {item.time}
            </ThemedText>
          </View>
        )}
      />

      <View style={[styles.composer, { borderColor, backgroundColor: cardBg }]}
      >
        <Pressable
          onPress={pickFromLibrary}
          accessibilityRole="button"
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <MaterialCommunityIcons name="paperclip" size={22} color={colors.text} />
        </Pressable>

        <Pressable
          onPress={takePhoto}
          accessibilityRole="button"
          style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <MaterialCommunityIcons name="camera-outline" size={22} color={colors.text} />
        </Pressable>

        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message"
          placeholderTextColor={colors.icon}
          style={[styles.input, { color: colors.text }]}
          multiline
        />

        <Pressable
          onPress={onSend}
          style={({ pressed }) => [
            styles.sendBtn,
            {
              backgroundColor: draft.trim().length > 0 ? colors.tint : colors.tabIconDefault,
              opacity: pressed ? 0.9 : 1,
            },
          ]}
          accessibilityRole="button">
          <MaterialCommunityIcons name="send" size={20} color="#fff" />
        </Pressable>
      </View>

    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingRight: 4,
  },
  list: {
    padding: 16,
    gap: 10,
    paddingBottom: 90,
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  inBubble: {
    alignSelf: 'flex-start',
  },
  outBubble: {
    alignSelf: 'flex-end',
  },
  time: {
    fontSize: 12,
  },
  composer: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 6,
    maxHeight: 120,
  },
  sendBtn: {
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaImage: {
    width: 220,
    height: 220,
    borderRadius: 14,
  },
  videoStub: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
