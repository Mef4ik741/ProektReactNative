import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ChatPreview = {
  id: string;
  title: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
};

const DEMO_CHATS: ChatPreview[] = [
  { id: '1', title: 'Alex', lastMessage: 'See you at 7?', time: '09:41', unreadCount: 2 },
  { id: '2', title: 'Family', lastMessage: 'Dinner is ready', time: 'Yesterday', unreadCount: 0 },
  { id: '3', title: 'Work', lastMessage: 'Please review the PR', time: 'Mon', unreadCount: 4 },
  { id: '4', title: 'Support', lastMessage: 'Ticket updated', time: 'Sun', unreadCount: 0 },
];

export default function ChatsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardBg = colorScheme === 'dark' ? '#1c1e1f' : '#f3f4f6';
  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DEMO_CHATS;
    return DEMO_CHATS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.lastMessage.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Chats screen">
      <ThemedText type="title" style={styles.title}>Chats</ThemedText>

      <View style={[styles.searchWrap, { borderColor, backgroundColor: cardBg }]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          placeholderTextColor={colors.icon}
          style={[styles.searchInput, { color: colors.text }]}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              router.push({
                pathname: '/(tabs)/chat/[id]',
                params: { id: item.id, title: item.title },
              });
            }}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: 'transparent',
                borderColor,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
            accessibilityRole="button">
            <View style={styles.rowLeft}>
              <View style={[styles.avatar, { backgroundColor: colors.tint }]} />
              <View style={styles.rowText}>
                <ThemedText style={styles.rowTitle}>{item.title}</ThemedText>
                <ThemedText style={[styles.rowSubtitle, { color: colors.tabIconDefault }]} numberOfLines={1}>
                  {item.lastMessage}
                </ThemedText>
              </View>
            </View>

            <View style={styles.rowRight}>
              <ThemedText style={[styles.time, { color: colors.tabIconDefault }]}>{item.time}</ThemedText>
              {item.unreadCount > 0 ? (
                <View style={[styles.badge, { backgroundColor: colors.tint }]}>
                  <ThemedText style={styles.badgeText}>{item.unreadCount}</ThemedText>
                </View>
              ) : null}
            </View>
          </Pressable>
        )}
      />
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
  searchWrap: {
    borderWidth: 1,
    borderRadius: 0,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 16,
  },
  searchInput: {
    fontSize: 16,
  },
  list: {
    paddingTop: 12,
    paddingBottom: 16,
    gap: 0,
  },
  row: {
    borderWidth: 0,
    borderBottomWidth: 1,
    borderRadius: 0,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  rowSubtitle: {
    marginTop: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
    gap: 8,
    marginLeft: 10,
  },
  time: {
    fontSize: 12,
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
  },
});
