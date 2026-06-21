import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { MINISTRIES, EVENTS } from '../../data/mockData';
import EventCard from '../../components/EventCard';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../../theme';
import { MinistriesStackParamList } from '../../types';
import { useAuth } from '../../context/AuthContext';

type Props = {
  navigation: NativeStackNavigationProp<MinistriesStackParamList, 'MinistryDetail'>;
  route: RouteProp<MinistriesStackParamList, 'MinistryDetail'>;
};

const ICON_MAP: Record<string, string> = {
  'account-tie': '👔', 'shield-account': '🛡️', 'music': '🎵', 'human-child': '👶',
  'video': '📹', 'hands-pray': '🙏', 'account-group': '👥', 'hand-wave': '👋',
  'earth': '🌍', 'human-female': '👩', 'human-male': '👨',
};

export default function MinistryDetailScreen({ navigation, route }: Props) {
  const { ministryId } = route.params;
  const ministry = MINISTRIES.find(m => m.id === ministryId);
  const { user } = useAuth();

  if (!ministry) return null;

  const relatedEvents = EVENTS.filter(e => e.ministryId === ministryId);
  const isMember = user?.ministries.includes(ministryId);

  function handleJoin() {
    Alert.alert(
      isMember ? 'Leave Ministry' : 'Join Ministry',
      isMember
        ? `Are you sure you want to leave ${ministry.name}?`
        : `Would you like to join ${ministry.name}? The ministry leader will be notified.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: isMember ? 'Leave' : 'Join',
          style: isMember ? 'destructive' : 'default',
          onPress: () => Alert.alert('Success', isMember ? 'You have left the ministry.' : 'Request sent! The leader will be in touch.'),
        },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: ministry.color }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.heroIcon}>
          <Text style={styles.heroEmoji}>{ICON_MAP[ministry.icon] || '⛪'}</Text>
        </View>
        <Text style={styles.heroName}>{ministry.name}</Text>
        <View style={styles.membersBadge}>
          <Text style={styles.membersText}>👥 {ministry.memberCount} members</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Join / Leave Button */}
        <TouchableOpacity
          style={[styles.joinBtn, isMember && styles.leaveBtn]}
          onPress={handleJoin}
          activeOpacity={0.85}
        >
          <Text style={[styles.joinBtnText, isMember && styles.leaveBtnText]}>
            {isMember ? '✓ You are a member · Tap to leave' : '+ Join This Ministry'}
          </Text>
        </TouchableOpacity>

        {/* Info Cards */}
        <View style={styles.infoGrid}>
          {[
            { emoji: '👤', label: 'Leader', value: ministry.leader },
            { emoji: '📅', label: 'Meets', value: `${ministry.meetingDay}s at ${ministry.meetingTime}` },
          ].map(info => (
            <View key={info.label} style={styles.infoCard}>
              <Text style={styles.infoEmoji}>{info.emoji}</Text>
              <Text style={styles.infoLabel}>{info.label}</Text>
              <Text style={styles.infoValue}>{info.value}</Text>
            </View>
          ))}
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About This Ministry</Text>
          <Text style={styles.description}>{ministry.description}</Text>
        </View>

        {/* Contact */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Get In Touch</Text>
          <TouchableOpacity
            style={[styles.contactBtn, { borderColor: ministry.color }]}
            onPress={() => Alert.alert('Contact', `Email sent to ${ministry.leader}!`)}
          >
            <Text style={[styles.contactBtnText, { color: ministry.color }]}>📧 Email Ministry Leader</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.contactBtn, { borderColor: ministry.color }]}
            onPress={() => Alert.alert('Contact', 'Opening phone dialer...')}
          >
            <Text style={[styles.contactBtnText, { color: ministry.color }]}>📞 Call Ministry Leader</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Events */}
        {relatedEvents.length > 0 && (
          <View style={styles.eventsSection}>
            <Text style={styles.cardTitle}>Upcoming Events</Text>
            {relatedEvents.map(e => <EventCard key={e.id} event={e} />)}
          </View>
        )}
      </View>

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: {
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.lg,
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
  },
  backBtn: { position: 'absolute', top: Platform.OS === 'ios' ? 56 : Spacing.lg, left: Spacing.lg, padding: Spacing.xs },
  backText: { fontSize: 22, color: '#fff', fontWeight: '600' },
  heroIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  heroEmoji: { fontSize: 40 },
  heroName: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: Spacing.sm },
  membersBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: BorderRadius.round, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
  membersText: { fontSize: Fonts.sizes.sm, color: '#fff', fontWeight: '600' },
  content: { marginTop: -Spacing.xl, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: Colors.background, paddingTop: Spacing.lg },
  joinBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    margin: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  leaveBtn: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.border },
  joinBtnText: { color: '#fff', fontSize: Fonts.sizes.md, fontWeight: '700' },
  leaveBtnText: { color: Colors.textSecondary },
  infoGrid: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.md },
  infoCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  infoEmoji: { fontSize: 22, marginBottom: Spacing.xs },
  infoLabel: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, fontWeight: '600', marginBottom: 3 },
  infoValue: { fontSize: Fonts.sizes.sm, color: Colors.text, fontWeight: '700', textAlign: 'center' },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  cardTitle: { fontSize: Fonts.sizes.lg, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm, paddingHorizontal: Spacing.md },
  description: { fontSize: Fonts.sizes.md, color: Colors.textSecondary, lineHeight: 22 },
  contactBtn: {
    borderWidth: 1.5,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  contactBtnText: { fontSize: Fonts.sizes.sm, fontWeight: '600' },
  eventsSection: { marginBottom: Spacing.md },
});
