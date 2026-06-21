import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Event } from '../types';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../theme';

interface Props {
  event: Event;
  onPress?: () => void;
}

const TYPE_CONFIG: Record<Event['type'], { emoji: string; color: string; label: string }> = {
  service: { emoji: '⛪', color: Colors.primary, label: 'Service' },
  meeting: { emoji: '📋', color: Colors.info, label: 'Meeting' },
  outreach: { emoji: '🌍', color: '#009688', label: 'Outreach' },
  social: { emoji: '🎉', color: '#E91E63', label: 'Social' },
  training: { emoji: '📚', color: '#FF9800', label: 'Training' },
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function EventCard({ event, onPress }: Props) {
  const config = TYPE_CONFIG[event.type];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.dateBadge, { backgroundColor: config.color }]}>
        <Text style={styles.dateText}>{formatDate(event.date).split(' ')[0]}</Text>
        <Text style={styles.dateNum}>{new Date(event.date + 'T00:00:00').getDate()}</Text>
        <Text style={styles.dateMonth}>{formatDate(event.date).split(' ')[2]}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.row}>
          <View style={[styles.typeBadge, { backgroundColor: config.color + '20' }]}>
            <Text style={[styles.typeText, { color: config.color }]}>{config.emoji} {config.label}</Text>
          </View>
          {event.isRecurring && <Text style={styles.recurring}>🔄 Recurring</Text>}
        </View>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.time}>🕐 {event.time}</Text>
        <Text style={styles.location}>📍 {event.location}</Text>
        {event.attendees !== undefined && (
          <Text style={styles.attendees}>👥 {event.attendees} expected</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  dateBadge: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
  },
  dateText: { fontSize: Fonts.sizes.xs, color: '#fff', fontWeight: '600', opacity: 0.85 },
  dateNum: { fontSize: Fonts.sizes.xxl, color: '#fff', fontWeight: '800', lineHeight: 28 },
  dateMonth: { fontSize: Fonts.sizes.xs, color: '#fff', fontWeight: '600', opacity: 0.85 },
  content: { flex: 1, padding: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs, gap: Spacing.xs },
  typeBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  typeText: { fontSize: Fonts.sizes.xs, fontWeight: '600' },
  recurring: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  title: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  time: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginBottom: 2 },
  location: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginBottom: 2 },
  attendees: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, marginTop: 2 },
});
