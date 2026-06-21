import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ministry } from '../types';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../theme';

interface Props {
  ministry: Ministry;
  onPress: () => void;
  compact?: boolean;
}

export default function MinistryCard({ ministry, onPress, compact = false }: Props) {
  const iconMap: Record<string, string> = {
    'account-tie': '👔',
    'shield-account': '🛡️',
    'music': '🎵',
    'human-child': '👶',
    'video': '📹',
    'hands-pray': '🙏',
    'account-group': '👥',
    'hand-wave': '👋',
    'earth': '🌍',
    'human-female': '👩',
    'human-male': '👨',
  };

  if (compact) {
    return (
      <TouchableOpacity style={[styles.compactCard, { borderLeftColor: ministry.color }]} onPress={onPress} activeOpacity={0.7}>
        <View style={[styles.compactIcon, { backgroundColor: ministry.color + '20' }]}>
          <Text style={styles.iconEmoji}>{iconMap[ministry.icon] || '⛪'}</Text>
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>{ministry.name}</Text>
          <Text style={styles.compactSub}>{ministry.memberCount} members</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.iconContainer, { backgroundColor: ministry.color }]}>
        <Text style={styles.iconEmojiLarge}>{iconMap[ministry.icon] || '⛪'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{ministry.name}</Text>
        <Text style={styles.leader} numberOfLines={1}>{ministry.leader}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>📅 {ministry.meetingDay}</Text>
          <Text style={styles.meta}>👥 {ministry.memberCount}</Text>
        </View>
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
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconEmoji: { fontSize: 18 },
  iconEmojiLarge: { fontSize: 26 },
  info: { flex: 1 },
  name: {
    fontSize: Fonts.sizes.md,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  leader: {
    fontSize: Fonts.sizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  metaRow: { flexDirection: 'row', gap: Spacing.md },
  meta: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },

  compactCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    borderLeftWidth: 3,
    padding: Spacing.sm,
    alignItems: 'center',
    marginBottom: Spacing.xs,
    ...Shadows.sm,
  },
  compactIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  compactInfo: { flex: 1 },
  compactName: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.text },
  compactSub: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
});
