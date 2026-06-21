import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Announcement } from '../types';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../theme';

interface Props {
  announcement: Announcement;
}

const PRIORITY_CONFIG: Record<Announcement['priority'], { color: string; label: string; emoji: string }> = {
  urgent: { color: Colors.error, label: 'URGENT', emoji: '🚨' },
  high: { color: Colors.warning, label: 'Important', emoji: '⚠️' },
  normal: { color: Colors.primary, label: 'Announcement', emoji: '📢' },
  low: { color: Colors.textSecondary, label: 'Info', emoji: 'ℹ️' },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export default function AnnouncementCard({ announcement }: Props) {
  const [expanded, setExpanded] = useState(false);
  const config = PRIORITY_CONFIG[announcement.priority];

  return (
    <TouchableOpacity
      style={[styles.card, { borderLeftColor: config.color }]}
      onPress={() => setExpanded(e => !e)}
      activeOpacity={0.8}
    >
      <View style={styles.header}>
        <View style={[styles.badge, { backgroundColor: config.color + '20' }]}>
          <Text style={[styles.badgeText, { color: config.color }]}>{config.emoji} {config.label}</Text>
        </View>
        <Text style={styles.date}>{timeAgo(announcement.date)}</Text>
      </View>
      <Text style={styles.title}>{announcement.title}</Text>
      <Text style={styles.body} numberOfLines={expanded ? undefined : 2}>
        {announcement.body}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.author}>— {announcement.author}</Text>
        <Text style={styles.expand}>{expanded ? 'Show less ▲' : 'Read more ▼'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    padding: Spacing.md,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  badge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    borderRadius: BorderRadius.round,
  },
  badgeText: { fontSize: Fonts.sizes.xs, fontWeight: '700' },
  date: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  title: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  body: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, lineHeight: 20 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  author: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, fontStyle: 'italic' },
  expand: { fontSize: Fonts.sizes.xs, color: Colors.primaryLight, fontWeight: '600' },
});
