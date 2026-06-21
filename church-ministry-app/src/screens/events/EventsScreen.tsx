import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { EVENTS } from '../../data/mockData';
import EventCard from '../../components/EventCard';
import { Colors, Spacing, BorderRadius, Fonts } from '../../theme';
import { Event } from '../../types';

type Filter = 'all' | Event['type'];

const FILTERS: { key: Filter; label: string; emoji: string }[] = [
  { key: 'all', label: 'All Events', emoji: '📋' },
  { key: 'service', label: 'Services', emoji: '⛪' },
  { key: 'meeting', label: 'Meetings', emoji: '📌' },
  { key: 'outreach', label: 'Outreach', emoji: '🌍' },
  { key: 'social', label: 'Social', emoji: '🎉' },
  { key: 'training', label: 'Training', emoji: '📚' },
];

export default function EventsScreen() {
  const [filter, setFilter] = useState<Filter>('all');

  const sorted = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date));
  const filtered = filter === 'all' ? sorted : sorted.filter(e => e.type === filter);

  const upcoming = filtered.filter(e => new Date(e.date) >= new Date(new Date().toDateString()));
  const past = filtered.filter(e => new Date(e.date) < new Date(new Date().toDateString()));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>Events</Text>
        <Text style={styles.headerSub}>{upcoming.length} upcoming · {past.length} past</Text>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
            activeOpacity={0.7}
          >
            <Text style={styles.filterEmoji}>{f.emoji}</Text>
            <Text style={[styles.filterLabel, filter === f.key && styles.filterLabelActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {upcoming.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Upcoming</Text>
            {upcoming.map(e => <EventCard key={e.id} event={e} />)}
          </>
        )}

        {past.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Past Events</Text>
            {past.map(e => (
              <View key={e.id} style={styles.pastWrapper}>
                <EventCard event={e} />
                <View style={styles.pastOverlay} pointerEvents="none" />
              </View>
            ))}
          </>
        )}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📅</Text>
            <Text style={styles.emptyText}>No events in this category</Text>
          </View>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  headerTitle: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.7)' },
  filterBar: { maxHeight: 52, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  filterContent: { paddingHorizontal: Spacing.sm, alignItems: 'center', gap: Spacing.xs },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.divider,
    gap: 4,
  },
  filterChipActive: { backgroundColor: Colors.primary },
  filterEmoji: { fontSize: 12 },
  filterLabel: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, fontWeight: '500' },
  filterLabelActive: { color: '#fff', fontWeight: '700' },
  sectionLabel: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '800',
    color: Colors.textSecondary,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  pastWrapper: { opacity: 0.55 },
  pastOverlay: { ...StyleSheet.absoluteFillObject },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: Fonts.sizes.lg, color: Colors.textSecondary, fontWeight: '500' },
});
