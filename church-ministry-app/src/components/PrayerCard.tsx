import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PrayerRequest } from '../types';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../theme';

interface Props {
  request: PrayerRequest;
  onPray: (id: string) => void;
}

const CATEGORY_CONFIG: Record<PrayerRequest['category'], { emoji: string; color: string }> = {
  healing: { emoji: '💊', color: '#E53935' },
  family: { emoji: '👨‍👩‍👧', color: '#FF9800' },
  financial: { emoji: '💰', color: '#4CAF50' },
  spiritual: { emoji: '✨', color: '#9C27B0' },
  general: { emoji: '🙏', color: Colors.primary },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days}d ago`;
}

export default function PrayerCard({ request, onPray }: Props) {
  const [isPraying, setIsPraying] = useState(request.isPraying);
  const [count, setCount] = useState(request.prayerCount);
  const cat = CATEGORY_CONFIG[request.category];

  function handlePray() {
    if (!isPraying) {
      setCount(c => c + 1);
      setIsPraying(true);
      onPray(request.id);
    }
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.catBadge, { backgroundColor: cat.color + '18' }]}>
          <Text style={[styles.catText, { color: cat.color }]}>{cat.emoji} {request.category.charAt(0).toUpperCase() + request.category.slice(1)}</Text>
        </View>
        <Text style={styles.date}>{timeAgo(request.date)}</Text>
      </View>
      <Text style={styles.author}>{request.isAnonymous ? 'Anonymous' : request.author}</Text>
      <Text style={styles.request}>{request.request}</Text>
      <View style={styles.footer}>
        <Text style={styles.prayCount}>🙏 {count} {count === 1 ? 'person' : 'people'} praying</Text>
        <TouchableOpacity
          style={[styles.prayBtn, isPraying && styles.prayBtnActive]}
          onPress={handlePray}
          activeOpacity={0.7}
        >
          <Text style={[styles.prayBtnText, isPraying && styles.prayBtnTextActive]}>
            {isPraying ? '✓ Praying' : 'Pray Now'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  catBadge: {
    paddingHorizontal: Spacing.xs,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  catText: { fontSize: Fonts.sizes.xs, fontWeight: '600' },
  date: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  author: {
    fontSize: Fonts.sizes.sm,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  request: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prayCount: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary },
  prayBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  prayBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  prayBtnText: { fontSize: Fonts.sizes.sm, color: Colors.primary, fontWeight: '600' },
  prayBtnTextActive: { color: '#fff' },
});
