import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type CallItem = {
  id: string;
  name: string;
  direction: 'incoming' | 'outgoing' | 'missed';
  time: string;
};

const DEMO_CALLS: CallItem[] = [
  { id: '1', name: 'Alex', direction: 'outgoing', time: 'Today, 10:12' },
  { id: '2', name: 'Family', direction: 'incoming', time: 'Yesterday, 21:05' },
  { id: '3', name: 'Support', direction: 'missed', time: 'Mon, 14:48' },
];

function getDirectionLabel(d: CallItem['direction']) {
  if (d === 'incoming') return 'Incoming';
  if (d === 'outgoing') return 'Outgoing';
  return 'Missed';
}

export default function CallsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const cardBg = colorScheme === 'dark' ? '#1c1e1f' : '#f3f4f6';
  const borderColor = colorScheme === 'dark' ? '#2a2d2e' : '#e5e7eb';

  const [activeFilter, setActiveFilter] = useState<'all' | 'missed'>('all');

  const data = useMemo(() => {
    if (activeFilter === 'missed') return DEMO_CALLS.filter((c) => c.direction === 'missed');
    return DEMO_CALLS;
  }, [activeFilter]);

  return (
    <ThemedView style={[styles.container, { backgroundColor: colors.background }]}
      accessibilityLabel="Calls screen">
      <View style={styles.header}>
        <ThemedText type="title">Calls</ThemedText>

        <View style={styles.filters}>
          <Pressable
            onPress={() => setActiveFilter('all')}
            style={[
              styles.filterChip,
              {
                backgroundColor: activeFilter === 'all' ? colors.tint : cardBg,
                borderColor,
              },
            ]}
            accessibilityRole="button">
            <ThemedText style={[styles.filterText, { color: activeFilter === 'all' ? '#fff' : colors.text }]}
            >All</ThemedText>
          </Pressable>

          <Pressable
            onPress={() => setActiveFilter('missed')}
            style={[
              styles.filterChip,
              {
                backgroundColor: activeFilter === 'missed' ? colors.tint : cardBg,
                borderColor,
              },
            ]}
            accessibilityRole="button">
            <ThemedText style={[styles.filterText, { color: activeFilter === 'missed' ? '#fff' : colors.text }]}
            >Missed</ThemedText>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.rowLeft}>
              <View
                style={[
                  styles.avatar,
                  {
                    backgroundColor: item.direction === 'missed' ? '#ef4444' : colors.tint,
                  },
                ]}
              />
              <View style={styles.rowText}>
                <ThemedText style={styles.rowTitle}>{item.name}</ThemedText>
                <ThemedText style={[styles.rowSubtitle, { color: colors.tabIconDefault }]}>
                  {getDirectionLabel(item.direction)}
                </ThemedText>
              </View>
            </View>

            <ThemedText style={[styles.time, { color: colors.tabIconDefault }]}>{item.time}</ThemedText>
          </View>
        )}
        ListEmptyComponent={
          <ThemedText style={{ color: colors.tabIconDefault }}>No calls yet</ThemedText>
        }
      />

      <Pressable
        onPress={() => {}}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.tint,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
        accessibilityRole="button">
        <ThemedText style={styles.fabText}>+</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    gap: 12,
  },
  filters: {
    flexDirection: 'row',
    gap: 10,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterText: {
    fontWeight: '700',
  },
  list: {
    paddingTop: 16,
    paddingBottom: 90,
    gap: 10,
  },
  row: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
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
  time: {
    fontSize: 12,
    marginLeft: 10,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    marginTop: -2,
  },
});
