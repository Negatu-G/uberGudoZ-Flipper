import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { MINISTRIES } from '../../data/mockData';
import MinistryCard from '../../components/MinistryCard';
import { Colors, Spacing, BorderRadius, Fonts } from '../../theme';
import { Ministry } from '../../types';

type Category = 'all' | Ministry['category'];

const CATEGORIES: { key: Category; label: string; emoji: string }[] = [
  { key: 'all', label: 'All', emoji: '⛪' },
  { key: 'leadership', label: 'Leadership', emoji: '👑' },
  { key: 'worship', label: 'Worship', emoji: '🎵' },
  { key: 'children', label: 'Children', emoji: '👶' },
  { key: 'tech', label: 'Tech', emoji: '📹' },
  { key: 'prayer', label: 'Prayer', emoji: '🙏' },
  { key: 'outreach', label: 'Outreach', emoji: '🌍' },
];

export default function MinistriesScreen({ navigation }: any) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('all');

  const filtered = MINISTRIES.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'all' || m.category === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ministries</Text>
        <Text style={styles.headerSub}>{MINISTRIES.length} active ministries</Text>
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Search ministries..."
          placeholderTextColor="rgba(255,255,255,0.6)"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryBar} contentContainerStyle={styles.categoryContent}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.catChip, activeCategory === cat.key && styles.catChipActive]}
            onPress={() => setActiveCategory(cat.key)}
            activeOpacity={0.7}
          >
            <Text style={styles.catEmoji}>{cat.emoji}</Text>
            <Text style={[styles.catLabel, activeCategory === cat.key && styles.catLabelActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>No ministries found</Text>
          </View>
        ) : (
          filtered.map(m => (
            <MinistryCard
              key={m.id}
              ministry={m}
              onPress={() => navigation.navigate('MinistryDetail', { ministryId: m.id })}
            />
          ))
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
  headerSub: { fontSize: Fonts.sizes.sm, color: 'rgba(255,255,255,0.7)', marginBottom: Spacing.md },
  search: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: '#fff',
    fontSize: Fonts.sizes.md,
  },
  categoryBar: { maxHeight: 56, backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  categoryContent: { paddingHorizontal: Spacing.md, alignItems: 'center', gap: Spacing.xs },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.divider,
    gap: 4,
  },
  catChipActive: { backgroundColor: Colors.primary },
  catEmoji: { fontSize: 13 },
  catLabel: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary, fontWeight: '500' },
  catLabelActive: { color: '#fff', fontWeight: '700' },
  list: { paddingTop: Spacing.sm },
  empty: { alignItems: 'center', paddingTop: Spacing.xxl },
  emptyEmoji: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: Fonts.sizes.lg, color: Colors.textSecondary, fontWeight: '500' },
});
