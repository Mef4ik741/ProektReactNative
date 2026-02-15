import { router } from 'expo-router';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardBg = colorScheme === 'dark' ? '#1c1e1f' : '#f3f4f6';
  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';

  const surface = colorScheme === 'dark' ? '#0f1112' : '#ffffff';

  const recentChats = [
    { id: '1', title: 'Alex', last: 'See you at 7?', time: '09:41', unread: 2 },
    { id: '3', title: 'Work', last: 'Please review the PR', time: 'Mon', unread: 4 },
    { id: '2', title: 'Family', last: 'Dinner is ready', time: 'Yesterday', unread: 0 },
  ];

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Home screen">
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={[styles.avatar, { backgroundColor: colors.tint }]} />
          <View>
            <ThemedText style={[styles.hello, { color: colors.tabIconDefault }]}>Welcome back</ThemedText>
            <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>Home</ThemedText>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Pressable
            onPress={() => router.push('/(tabs)/chats')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.iconBtn,
              { backgroundColor: surface, borderColor, opacity: pressed ? 0.85 : 1 },
            ]}>
            <MaterialCommunityIcons name="magnify" size={20} color={colors.text} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/settings')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.iconBtn,
              { backgroundColor: surface, borderColor, opacity: pressed ? 0.85 : 1 },
            ]}>
            <MaterialCommunityIcons name="cog-outline" size={20} color={colors.text} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.quickActions, { borderColor }]}
      >
        <Pressable
          onPress={() => router.push('/(tabs)/chats')}
          style={({ pressed }) => [
            styles.quickAction,
            { backgroundColor: cardBg, opacity: pressed ? 0.9 : 1 },
          ]}
          accessibilityRole="button">
          <View style={[styles.quickIcon, { backgroundColor: colors.tint }]}>
            <MaterialCommunityIcons name="message-outline" size={20} color="#fff" />
          </View>
          <View style={styles.quickText}>
            <ThemedText style={styles.quickTitle}>Chats</ThemedText>
            <ThemedText style={[styles.quickSubtitle, { color: colors.tabIconDefault }]}>Open dialogs</ThemedText>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={colors.tabIconDefault} />
        </Pressable>

        <Pressable
          onPress={() => router.push('/(tabs)/calls')}
          style={({ pressed }) => [
            styles.quickAction,
            { backgroundColor: cardBg, opacity: pressed ? 0.9 : 1 },
          ]}
          accessibilityRole="button">
          <View style={[styles.quickIcon, { backgroundColor: '#10b981' }]}>
            <MaterialCommunityIcons name="phone-outline" size={20} color="#fff" />
          </View>
          <View style={styles.quickText}>
            <ThemedText style={styles.quickTitle}>Calls</ThemedText>
            <ThemedText style={[styles.quickSubtitle, { color: colors.tabIconDefault }]}>Start a call</ThemedText>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={colors.tabIconDefault} />
        </Pressable>
      </View>

      <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}
      >
        <View style={styles.cardHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Overview</ThemedText>
          <View style={[styles.pill, { backgroundColor: colorScheme === 'dark' ? '#0b3b2a' : '#d1fae5' }]}>
            <MaterialCommunityIcons name="circle" size={10} color="#10b981" />
            <ThemedText style={[styles.pillText, { color: colorScheme === 'dark' ? '#34d399' : '#065f46' }]}>Online</ThemedText>
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>4</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Unread</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>2</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Calls today</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={styles.statValue}>3</ThemedText>
            <ThemedText style={[styles.statLabel, { color: colors.tabIconDefault }]}>Pinned</ThemedText>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}
      >
        <View style={styles.cardHeader}>
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Recent chats</ThemedText>
          <Pressable
            onPress={() => router.push('/(tabs)/chats')}
            accessibilityRole="button"
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <ThemedText style={[styles.link, { color: colors.tint }]}>See all</ThemedText>
          </Pressable>
        </View>

        {recentChats.map((c) => (
          <Pressable
            key={c.id}
            onPress={() =>
              router.push({ pathname: '/(tabs)/chat/[id]', params: { id: c.id, title: c.title } })
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.recentRow,
              { backgroundColor: surface, borderColor, opacity: pressed ? 0.9 : 1 },
            ]}>
            <View style={styles.recentLeft}>
              <View style={[styles.recentAvatar, { backgroundColor: colors.tint }]} />
              <View style={styles.recentText}>
                <ThemedText style={styles.recentTitle}>{c.title}</ThemedText>
                <ThemedText style={[styles.recentSubtitle, { color: colors.tabIconDefault }]} numberOfLines={1}>
                  {c.last}
                </ThemedText>
              </View>
            </View>

            <View style={styles.recentRight}>
              <ThemedText style={[styles.recentTime, { color: colors.tabIconDefault }]}>{c.time}</ThemedText>
              {c.unread > 0 ? (
                <View style={[styles.badge, { backgroundColor: colors.tint }]}>
                  <ThemedText style={styles.badgeText}>{c.unread}</ThemedText>
                </View>
              ) : (
                <MaterialCommunityIcons name="check" size={16} color={colors.tabIconDefault} />
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  hello: {
    fontSize: 12,
    marginBottom: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 0,
    borderRadius: 0,
    padding: 14,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quickActions: {
    borderWidth: 0,
    borderRadius: 0,
    padding: 0,
    gap: 10,
  },
  quickAction: {
    borderRadius: 0,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
    flex: 1,
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  quickSubtitle: {
    marginTop: 2,
    fontSize: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  statItem: {
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    marginTop: 2,
    fontSize: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  link: {
    fontSize: 13,
    fontWeight: '800',
  },
  recentRow: {
    borderWidth: 0,
    borderRadius: 0,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  recentAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  recentText: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  recentSubtitle: {
    marginTop: 2,
    fontSize: 12,
  },
  recentRight: {
    alignItems: 'flex-end',
    gap: 8,
    marginLeft: 10,
  },
  recentTime: {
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
