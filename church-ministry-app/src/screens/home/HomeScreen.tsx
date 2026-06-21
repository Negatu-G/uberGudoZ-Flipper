import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  StatusBar, Platform,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { ANNOUNCEMENTS, EVENTS, SERMONS, MINISTRIES } from '../../data/mockData';
import AnnouncementCard from '../../components/AnnouncementCard';
import EventCard from '../../components/EventCard';
import MinistryCard from '../../components/MinistryCard';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../../theme';

export default function HomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const today = new Date();
  const greeting = today.getHours() < 12 ? 'Good Morning' : today.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  const upcomingEvents = EVENTS
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const latestSermon = SERMONS[0];
  const userMinistries = MINISTRIES.filter(m => user?.ministries.includes(m.id));

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0]} 👋</Text>
        </View>
        <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.avatarText}>{user?.name?.[0] ?? 'G'}</Text>
        </TouchableOpacity>
      </View>

      {/* Scripture of the Day */}
      <View style={styles.scriptureCard}>
        <Text style={styles.scriptureLabel}>📖 Scripture of the Day</Text>
        <Text style={styles.scripture}>
          "For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, plans to give you hope and a future."
        </Text>
        <Text style={styles.scriptureRef}>— Jeremiah 29:11</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { emoji: '🙏', label: 'Prayer\nWall', tab: 'Prayer' },
            { emoji: '📅', label: 'Events\nCalendar', tab: 'Events' },
            { emoji: '⛪', label: 'Ministries', tab: 'Ministries' },
            { emoji: '📢', label: 'Announce-\nments', tab: 'Home' },
          ].map(item => (
            <TouchableOpacity
              key={item.label}
              style={styles.quickBtn}
              onPress={() => navigation.navigate(item.tab)}
              activeOpacity={0.7}
            >
              <Text style={styles.quickEmoji}>{item.emoji}</Text>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Latest Sermon */}
      {latestSermon && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Latest Sermon</Text>
          <View style={styles.sermonCard}>
            <View style={styles.sermonIconWrap}>
              <Text style={styles.sermonIcon}>🎙</Text>
            </View>
            <View style={styles.sermonInfo}>
              <Text style={styles.sermonTitle}>{latestSermon.title}</Text>
              <Text style={styles.sermonPastor}>{latestSermon.pastor}</Text>
              <Text style={styles.sermonScripture}>📖 {latestSermon.scripture}</Text>
              {latestSermon.series && (
                <View style={styles.seriesBadge}>
                  <Text style={styles.seriesText}>Series: {latestSermon.series}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      )}

      {/* My Ministries */}
      {userMinistries.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Ministries</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Ministries')}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>
          {userMinistries.map(m => (
            <MinistryCard
              key={m.id}
              ministry={m}
              compact
              onPress={() => navigation.navigate('Ministries', { screen: 'MinistryDetail', params: { ministryId: m.id } })}
            />
          ))}
        </View>
      )}

      {/* Upcoming Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Events')}>
            <Text style={styles.seeAll}>See All →</Text>
          </TouchableOpacity>
        </View>
        {upcomingEvents.map(e => <EventCard key={e.id} event={e} />)}
      </View>

      {/* Announcements */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Announcements</Text>
        {ANNOUNCEMENTS.slice(0, 3).map(a => <AnnouncementCard key={a.id} announcement={a} />)}
      </View>

      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: Fonts.sizes.md, color: 'rgba(255,255,255,0.75)', fontWeight: '400' },
  userName: { fontSize: Fonts.sizes.xxl, color: '#fff', fontWeight: '800' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: Fonts.sizes.xl, fontWeight: '700', color: Colors.primary },

  scriptureCard: {
    margin: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  scriptureLabel: { fontSize: Fonts.sizes.sm, color: Colors.secondary, fontWeight: '600', marginBottom: Spacing.xs },
  scripture: { fontSize: Fonts.sizes.md, color: '#fff', fontStyle: 'italic', lineHeight: 22, marginBottom: Spacing.xs },
  scriptureRef: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.7)', fontWeight: '600', textAlign: 'right' },

  section: { marginTop: Spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  sectionTitle: { fontSize: Fonts.sizes.lg, fontWeight: '800', color: Colors.text, paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  seeAll: { fontSize: Fonts.sizes.sm, color: Colors.primaryLight, fontWeight: '600' },

  quickGrid: { flexDirection: 'row', paddingHorizontal: Spacing.md, gap: Spacing.sm },
  quickBtn: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  quickEmoji: { fontSize: 26, marginBottom: Spacing.xs },
  quickLabel: { fontSize: Fonts.sizes.xs, color: Colors.text, fontWeight: '600', textAlign: 'center' },

  sermonCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    padding: Spacing.md,
    alignItems: 'flex-start',
    ...Shadows.sm,
  },
  sermonIconWrap: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  sermonIcon: { fontSize: 26 },
  sermonInfo: { flex: 1 },
  sermonTitle: { fontSize: Fonts.sizes.md, fontWeight: '700', color: Colors.text, marginBottom: 3 },
  sermonPastor: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, marginBottom: 3 },
  sermonScripture: { fontSize: Fonts.sizes.sm, color: Colors.primaryLight, marginBottom: Spacing.xs },
  seriesBadge: { backgroundColor: Colors.secondary + '25', paddingHorizontal: Spacing.xs, paddingVertical: 2, borderRadius: BorderRadius.round, alignSelf: 'flex-start' },
  seriesText: { fontSize: Fonts.sizes.xs, color: Colors.secondaryLight, fontWeight: '600' },
});
