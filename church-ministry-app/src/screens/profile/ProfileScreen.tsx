import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Alert, StatusBar, Platform, Switch,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { MINISTRIES } from '../../data/mockData';
import { Colors, Spacing, BorderRadius, Shadows, Fonts } from '../../theme';

export default function ProfileScreen({ navigation }: any) {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [prayerAlerts, setPrayerAlerts] = useState(true);

  const userMinistries = MINISTRIES.filter(m => user?.ministries.includes(m.id));

  const ICON_MAP: Record<string, string> = {
    'account-tie': '👔', 'shield-account': '🛡️', 'music': '🎵', 'human-child': '👶',
    'video': '📹', 'hands-pray': '🙏', 'account-group': '👥', 'hand-wave': '👋',
    'earth': '🌍', 'human-female': '👩', 'human-male': '👨',
  };

  const ROLE_CONFIG: Record<string, { emoji: string; color: string }> = {
    member: { emoji: '👤', color: Colors.info },
    leader: { emoji: '⭐', color: Colors.warning },
    pastor: { emoji: '✝️', color: Colors.primary },
    elder: { emoji: '🛡️', color: '#795548' },
    admin: { emoji: '⚙️', color: Colors.error },
  };

  const roleConf = ROLE_CONFIG[user?.role ?? 'member'];

  function handleLogout() {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  }

  const joinedDate = user?.joinedDate
    ? new Date(user.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarText}>{user?.name?.[0] ?? '?'}</Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <View style={[styles.roleBadge, { backgroundColor: roleConf.color + '25', borderColor: roleConf.color }]}>
          <Text style={[styles.roleText, { color: roleConf.color }]}>{roleConf.emoji} {user?.role?.charAt(0).toUpperCase()}{user?.role?.slice(1)}</Text>
        </View>
        <Text style={styles.joined}>Member since {joinedDate}</Text>
      </View>

      {/* Contact Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.card}>
          {[
            { emoji: '📧', label: 'Email', value: user?.email },
            { emoji: '📞', label: 'Phone', value: user?.phone ?? 'Not provided' },
          ].map(row => (
            <View key={row.label} style={styles.infoRow}>
              <Text style={styles.infoEmoji}>{row.emoji}</Text>
              <View style={styles.infoTextWrap}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={styles.infoValue}>{row.value}</Text>
              </View>
              <TouchableOpacity onPress={() => Alert.alert('Edit', `Edit ${row.label}`)}>
                <Text style={styles.editBtn}>Edit</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      {/* My Ministries */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>My Ministries ({userMinistries.length})</Text>
        <View style={styles.card}>
          {userMinistries.length === 0 ? (
            <TouchableOpacity onPress={() => navigation.navigate('Ministries')}>
              <Text style={styles.noMinistries}>You haven't joined any ministries yet. Tap to browse →</Text>
            </TouchableOpacity>
          ) : (
            userMinistries.map((m, i) => (
              <View key={m.id}>
                <TouchableOpacity
                  style={styles.ministryRow}
                  onPress={() => navigation.navigate('Ministries', { screen: 'MinistryDetail', params: { ministryId: m.id } })}
                >
                  <View style={[styles.miniIcon, { backgroundColor: m.color + '20' }]}>
                    <Text style={styles.miniIconText}>{ICON_MAP[m.icon] ?? '⛪'}</Text>
                  </View>
                  <View style={styles.miniInfo}>
                    <Text style={styles.miniName}>{m.name}</Text>
                    <Text style={styles.miniSub}>{m.meetingDay}s · {m.meetingTime}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </TouchableOpacity>
                {i < userMinistries.length - 1 && <View style={styles.divider} />}
              </View>
            ))
          )}
        </View>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          {[
            { label: 'Church Announcements', sub: 'Get notified of new announcements', val: notifications, set: setNotifications },
            { label: 'Prayer Requests', sub: 'Be notified of new prayer needs', val: prayerAlerts, set: setPrayerAlerts },
          ].map(item => (
            <View key={item.label} style={styles.settingRow}>
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Text style={styles.settingSub}>{item.sub}</Text>
              </View>
              <Switch
                value={item.val}
                onValueChange={item.set}
                trackColor={{ false: Colors.border, true: Colors.primary + '80' }}
                thumbColor={item.val ? Colors.primary : Colors.textLight}
              />
            </View>
          ))}
        </View>
      </View>

      {/* App Info & Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App</Text>
        <View style={styles.card}>
          {[
            { emoji: '📋', label: 'Terms of Service', onPress: () => Alert.alert('Terms', 'Terms of service...') },
            { emoji: '🔒', label: 'Privacy Policy', onPress: () => Alert.alert('Privacy', 'Privacy policy...') },
            { emoji: 'ℹ️', label: 'About', onPress: () => Alert.alert('About', 'Grace Community Church App v1.0.0') },
          ].map((item, i, arr) => (
            <View key={item.label}>
              <TouchableOpacity style={styles.menuRow} onPress={item.onPress}>
                <Text style={styles.menuEmoji}>{item.emoji}</Text>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
              {i < arr.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.signOutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Grace Community Church App v1.0.0</Text>
      <View style={{ height: Spacing.xl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.lg,
    paddingBottom: Spacing.xxl,
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  avatarLarge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: { fontSize: 40, fontWeight: '700', color: Colors.primary },
  name: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: '#fff', marginBottom: Spacing.xs },
  roleBadge: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    marginBottom: Spacing.xs,
  },
  roleText: { fontSize: Fonts.sizes.sm, fontWeight: '700' },
  joined: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.6)' },

  section: { marginTop: Spacing.lg, paddingHorizontal: Spacing.md },
  sectionTitle: { fontSize: Fonts.sizes.sm, fontWeight: '800', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.xs },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  infoEmoji: { fontSize: 20, marginRight: Spacing.md },
  infoTextWrap: { flex: 1 },
  infoLabel: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, fontWeight: '600', marginBottom: 2 },
  infoValue: { fontSize: Fonts.sizes.md, color: Colors.text, fontWeight: '500' },
  editBtn: { fontSize: Fonts.sizes.sm, color: Colors.primaryLight, fontWeight: '600' },
  divider: { height: 1, backgroundColor: Colors.divider, marginLeft: Spacing.md },

  noMinistries: { padding: Spacing.md, color: Colors.primaryLight, fontSize: Fonts.sizes.sm, fontWeight: '500' },
  ministryRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  miniIcon: { width: 36, height: 36, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  miniIconText: { fontSize: 18 },
  miniInfo: { flex: 1 },
  miniName: { fontSize: Fonts.sizes.md, fontWeight: '600', color: Colors.text },
  miniSub: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  chevron: { fontSize: Fonts.sizes.xl, color: Colors.textLight },

  settingRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  settingText: { flex: 1 },
  settingLabel: { fontSize: Fonts.sizes.md, fontWeight: '600', color: Colors.text },
  settingSub: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },

  menuRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.md },
  menuEmoji: { fontSize: 20, marginRight: Spacing.md },
  menuLabel: { flex: 1, fontSize: Fonts.sizes.md, color: Colors.text, fontWeight: '500' },

  signOutBtn: {
    margin: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Colors.error,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  signOutText: { color: Colors.error, fontSize: Fonts.sizes.md, fontWeight: '700' },
  version: { textAlign: 'center', color: Colors.textLight, fontSize: Fonts.sizes.xs },
});
