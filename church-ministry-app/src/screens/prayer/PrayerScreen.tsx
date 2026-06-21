import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, TextInput, Alert, StatusBar, Platform, Switch,
} from 'react-native';
import { PRAYER_REQUESTS } from '../../data/mockData';
import PrayerCard from '../../components/PrayerCard';
import { Colors, Spacing, BorderRadius, Fonts, Shadows } from '../../theme';
import { PrayerRequest } from '../../types';

type Category = 'all' | PrayerRequest['category'];

const CATEGORIES: { key: Category; label: string; emoji: string }[] = [
  { key: 'all', label: 'All', emoji: '🙏' },
  { key: 'healing', label: 'Healing', emoji: '💊' },
  { key: 'family', label: 'Family', emoji: '👨‍👩‍👧' },
  { key: 'financial', label: 'Financial', emoji: '💰' },
  { key: 'spiritual', label: 'Spiritual', emoji: '✨' },
  { key: 'general', label: 'General', emoji: '📝' },
];

export default function PrayerScreen() {
  const [requests, setRequests] = useState(PRAYER_REQUESTS);
  const [category, setCategory] = useState<Category>('all');
  const [showModal, setShowModal] = useState(false);
  const [newRequest, setNewRequest] = useState('');
  const [newCategory, setNewCategory] = useState<PrayerRequest['category']>('general');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const filtered = category === 'all' ? requests : requests.filter(r => r.category === category);

  function handlePray(id: string) {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, isPraying: true, prayerCount: r.prayerCount + 1 } : r));
  }

  function handleSubmit() {
    if (!newRequest.trim()) {
      Alert.alert('Required', 'Please enter your prayer request.');
      return;
    }
    const req: PrayerRequest = {
      id: Date.now().toString(),
      author: isAnonymous ? 'Anonymous' : 'You',
      authorId: 'u1',
      request: newRequest.trim(),
      date: new Date().toISOString().split('T')[0],
      isAnonymous,
      category: newCategory,
      prayerCount: 0,
      isPraying: false,
    };
    setRequests(prev => [req, ...prev]);
    setNewRequest('');
    setIsAnonymous(false);
    setNewCategory('general');
    setShowModal(false);
    Alert.alert('Prayer Submitted', 'Your prayer request has been shared with the community. We are standing with you in prayer.');
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.success} />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Prayer Wall</Text>
          <Text style={styles.headerSub}>Standing together in prayer</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Text style={styles.addBtnText}>+ Request</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catBar} contentContainerStyle={styles.catContent}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.catChip, category === cat.key && styles.catChipActive]}
            onPress={() => setCategory(cat.key)}
            activeOpacity={0.7}
          >
            <Text style={styles.catEmoji}>{cat.emoji}</Text>
            <Text style={[styles.catLabel, category === cat.key && styles.catLabelActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Stats banner */}
      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{requests.length}</Text>
          <Text style={styles.statLabel}>Requests</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{requests.reduce((s, r) => s + r.prayerCount, 0)}</Text>
          <Text style={styles.statLabel}>Prayers Offered</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{requests.filter(r => r.isPraying).length}</Text>
          <Text style={styles.statLabel}>You're Praying</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.map(r => <PrayerCard key={r.id} request={r} onPray={handlePray} />)}
        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🙏</Text>
            <Text style={styles.emptyText}>No requests in this category</Text>
          </View>
        )}
        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* Submit Modal */}
      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Share Prayer Request</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.modalCats} contentContainerStyle={{ gap: Spacing.xs }}>
              {CATEGORIES.filter(c => c.key !== 'all').map(cat => (
                <TouchableOpacity
                  key={cat.key}
                  style={[styles.modalCatChip, newCategory === cat.key && styles.modalCatChipActive]}
                  onPress={() => setNewCategory(cat.key as PrayerRequest['category'])}
                >
                  <Text style={styles.catEmoji}>{cat.emoji}</Text>
                  <Text style={[styles.catLabel, newCategory === cat.key && styles.catLabelActive]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.modalLabel}>Your Request</Text>
            <TextInput
              style={styles.modalInput}
              value={newRequest}
              onChangeText={setNewRequest}
              placeholder="Share your prayer request with the community..."
              placeholderTextColor={Colors.textLight}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />

            <View style={styles.anonRow}>
              <View>
                <Text style={styles.anonLabel}>Post Anonymously</Text>
                <Text style={styles.anonSub}>Your name will not be shown</Text>
              </View>
              <Switch
                value={isAnonymous}
                onValueChange={setIsAnonymous}
                trackColor={{ false: Colors.border, true: Colors.primary + '80' }}
                thumbColor={isAnonymous ? Colors.primary : Colors.textLight}
              />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} activeOpacity={0.85}>
              <Text style={styles.submitBtnText}>🙏 Submit Prayer Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.success,
    paddingTop: Platform.OS === 'ios' ? 56 : Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerTitle: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.75)' },
  addBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: Fonts.sizes.sm },

  catBar: { maxHeight: 52, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  catContent: { paddingHorizontal: Spacing.sm, alignItems: 'center', gap: Spacing.xs },
  catChip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs, borderRadius: BorderRadius.round, backgroundColor: Colors.divider, gap: 4,
  },
  catChipActive: { backgroundColor: Colors.success },
  catEmoji: { fontSize: 12 },
  catLabel: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, fontWeight: '500' },
  catLabelActive: { color: '#fff', fontWeight: '700' },

  statsBanner: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: Colors.success },
  statLabel: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary, fontWeight: '500' },
  statDivider: { width: 1, backgroundColor: Colors.border, marginVertical: Spacing.xs },

  list: { paddingTop: Spacing.sm },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: Fonts.sizes.lg, color: Colors.textSecondary },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xl,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  modalTitle: { fontSize: Fonts.sizes.xl, fontWeight: '800', color: Colors.text },
  modalClose: { fontSize: Fonts.sizes.xl, color: Colors.textSecondary },
  modalLabel: { fontSize: Fonts.sizes.sm, fontWeight: '700', color: Colors.text, marginBottom: Spacing.xs },
  modalCats: { maxHeight: 48, marginBottom: Spacing.md },
  modalCatChip: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs, borderRadius: BorderRadius.round, backgroundColor: Colors.divider, gap: 4,
  },
  modalCatChipActive: { backgroundColor: Colors.success },
  modalInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Fonts.sizes.md,
    color: Colors.text,
    minHeight: 100,
    marginBottom: Spacing.md,
  },
  anonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  anonLabel: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.text },
  anonSub: { fontSize: Fonts.sizes.xs, color: Colors.textSecondary },
  submitBtn: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: Fonts.sizes.md, fontWeight: '700' },
});
