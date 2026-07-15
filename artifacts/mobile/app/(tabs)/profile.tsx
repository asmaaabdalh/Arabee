import React, { useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/lib/auth';
import { useLearning } from '@/context/LearningContext';
import { LESSONS, UNITS } from '@/data/lessons';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AVATAR_EMOJIS = ['🐝', '🦁', '🐯', '🦊', '🐻', '🐼', '🦋', '🌟', '🔥', '⚡', '🎯', '👑', '🏆', '💎', '🌙', '☀️'];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, logout, updateProfile } = useAuth();
  const { xp, streak, completedLessons, totalLettersLearned, resetProgress } = useLearning();

  const [editNameModal, setEditNameModal] = useState(false);
  const [avatarModal, setAvatarModal] = useState(false);
  const [newName, setNewName] = useState(user?.displayName ?? '');
  const [nameLoading, setNameLoading] = useState(false);

  const completedCount = completedLessons.length;
  const overallPct = Math.round((completedCount / LESSONS.length) * 100);

  const handleSaveName = async () => {
    if (!newName.trim()) return;
    setNameLoading(true);
    await updateProfile({ displayName: newName.trim() });
    setNameLoading(false);
    setEditNameModal(false);
  };

  const handlePickEmoji = async (emoji: string) => {
    await updateProfile({ avatarEmoji: emoji });
    setAvatarModal(false);
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'This will erase all your XP, streak, and completed lessons. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: () => resetProgress() },
      ]
    );
  };

  const displayName = user?.displayName ?? user?.firstName ?? 'Learner';
  const avatarEmoji = user?.avatarEmoji ?? '🐝';
  const email = user?.email ?? '';

  // Rank based on XP
  const rank = xp >= 1000 ? '🏆 Master' : xp >= 500 ? '⭐ Advanced' : xp >= 100 ? '📚 Learner' : '🌱 Beginner';

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: Platform.OS === 'web' ? 100 : insets.bottom + 100 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile hero */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        {/* Avatar */}
        <Pressable onPress={() => setAvatarModal(true)} style={styles.avatarWrap}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarEmoji}>{avatarEmoji}</Text>
          </View>
          <View style={[styles.editAvatarBadge, { backgroundColor: colors.accent }]}>
            <Feather name="edit-2" size={12} color="#FFFFFF" />
          </View>
        </Pressable>

        {/* Name + email */}
        <Pressable onPress={() => { setNewName(displayName); setEditNameModal(true); }} style={styles.nameRow}>
          <Text style={styles.heroName}>{displayName}</Text>
          <Feather name="edit-2" size={14} color="rgba(255,255,255,0.7)" />
        </Pressable>
        {email ? <Text style={styles.heroEmail}>{email}</Text> : null}
        <View style={[styles.rankBadge]}>
          <Text style={styles.rankText}>{rank}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard value={xp.toLocaleString()} label="Total XP" emoji="⚡" color={colors.primary} bg={colors.secondary} />
          <StatCard value={`${streak}`} label="Day Streak" emoji="🔥" color="#E67E22" bg="#FEF9E7" />
          <StatCard value={`${totalLettersLearned}/28`} label="Letters" emoji="🔤" color="#7D3C98" bg="#F5E8FF" />
          <StatCard value={`${completedCount}/${LESSONS.length}`} label="Lessons" emoji="📚" color="#1A8A6F" bg="#E8F8F5" />
        </View>
      </View>

      {/* Overall progress bar */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Overall Progress</Text>
        <View style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.progressHeader}>
            <Text style={[styles.progressPct, { color: colors.primary }]}>{overallPct}%</Text>
            <Text style={[styles.progressSub, { color: colors.mutedForeground }]}>{completedCount} of {LESSONS.length} lessons</Text>
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${overallPct}%` }]} />
          </View>
        </View>
      </View>

      {/* Unit breakdown */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Unit Progress</Text>
        {UNITS.map((unit) => {
          const unitLessons = LESSONS.filter((l) => l.unitId === unit.id);
          const done = unitLessons.filter((l) => completedLessons.includes(l.id)).length;
          const pct = unitLessons.length > 0 ? done / unitLessons.length : 0;
          return (
            <View key={unit.id} style={[styles.unitRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.unitDot, { backgroundColor: unit.color }]} />
              <View style={styles.unitMid}>
                <Text style={[styles.unitName, { color: colors.foreground }]}>{unit.title}</Text>
                <View style={[styles.unitTrack, { backgroundColor: colors.muted }]}>
                  <View style={[styles.unitFill, { backgroundColor: unit.color, width: `${pct * 100}%` }]} />
                </View>
              </View>
              <Text style={[styles.unitPct, { color: unit.color }]}>{Math.round(pct * 100)}%</Text>
            </View>
          );
        })}
      </View>

      {/* Account actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account</Text>
        <View style={[styles.actionsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActionRow
            icon="edit-2"
            label="Edit Display Name"
            onPress={() => { setNewName(displayName); setEditNameModal(true); }}
            color={colors.foreground}
            chevron
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <ActionRow
            icon="trash-2"
            label="Reset All Progress"
            onPress={handleReset}
            color={colors.error}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <ActionRow
            icon="log-out"
            label="Sign Out"
            onPress={handleSignOut}
            color={colors.error}
          />
        </View>
      </View>

      {/* Edit name modal */}
      <Modal visible={editNameModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Edit Display Name</Text>
            <View style={[styles.modalInputWrap, { borderColor: colors.border, backgroundColor: colors.background }]}>
              <TextInput
                style={[styles.modalInput, { color: colors.foreground }]}
                value={newName}
                onChangeText={setNewName}
                placeholder="Your name"
                placeholderTextColor={colors.mutedForeground}
                autoFocus
              />
            </View>
            <View style={styles.modalBtns}>
              <Pressable onPress={() => setEditNameModal(false)} style={[styles.modalCancelBtn, { borderColor: colors.border }]}>
                <Text style={[styles.modalCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveName}
                disabled={nameLoading}
                style={[styles.modalSaveBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.modalSaveText}>{nameLoading ? 'Saving…' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Avatar picker modal */}
      <Modal visible={avatarModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Choose Your Avatar</Text>
            <View style={styles.emojiGrid}>
              {AVATAR_EMOJIS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => handlePickEmoji(emoji)}
                  style={({ pressed }) => [
                    styles.emojiBtn,
                    {
                      backgroundColor: emoji === avatarEmoji ? colors.primary + '20' : colors.background,
                      borderColor: emoji === avatarEmoji ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    }
                  ]}
                >
                  <Text style={styles.emojiOption}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable onPress={() => setAvatarModal(false)} style={[styles.modalCancelBtn, { borderColor: colors.border, marginTop: 8 }]}>
              <Text style={[styles.modalCancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function StatCard({ value, label, emoji, color, bg }: { value: string; label: string; emoji: string; color: string; bg: string }) {
  return (
    <View style={[statStyles.card, { backgroundColor: bg }]}>
      <Text style={statStyles.emoji}>{emoji}</Text>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

function ActionRow({ icon, label, onPress, color, chevron }: { icon: string; label: string; onPress: () => void; color: string; chevron?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Feather name={icon as any} size={18} color={color} />
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
      {chevron && <Feather name="chevron-right" size={16} color={colors.mutedForeground} />}
    </Pressable>
  );
}

const statStyles = StyleSheet.create({
  card: { flex: 1, minWidth: '45%', borderRadius: 14, padding: 14, gap: 2 },
  emoji: { fontSize: 22 },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 11, color: '#8B6914', fontWeight: '500' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 4 },
  heroCard: { borderRadius: 24, padding: 24, alignItems: 'center', gap: 10, marginBottom: 20 },
  avatarWrap: { position: 'relative' },
  avatarCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 52 },
  editAvatarBadge: { position: 'absolute', bottom: 2, right: 2, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heroName: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },
  heroEmail: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  rankBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 5, borderRadius: 20 },
  rankText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  section: { marginBottom: 20, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  progressCard: { borderRadius: 14, padding: 16, borderWidth: 1, gap: 10 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progressPct: { fontSize: 28, fontWeight: '700' },
  progressSub: { fontSize: 13 },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 4 },
  unitDot: { width: 10, height: 10, borderRadius: 5 },
  unitMid: { flex: 1, gap: 5 },
  unitName: { fontSize: 13, fontWeight: '600' },
  unitTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  unitFill: { height: '100%', borderRadius: 2 },
  unitPct: { fontSize: 13, fontWeight: '600', width: 36, textAlign: 'right' },
  actionsCard: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  actionLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  divider: { height: 1, marginLeft: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', borderRadius: 20, padding: 24, gap: 16, maxWidth: 380 },
  modalTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  modalInputWrap: { borderRadius: 12, borderWidth: 1.5, padding: 14 },
  modalInput: { fontSize: 16 },
  modalBtns: { flexDirection: 'row', gap: 10 },
  modalCancelBtn: { flex: 1, padding: 14, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  modalCancelText: { fontSize: 15, fontWeight: '600' },
  modalSaveBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  modalSaveText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  emojiBtn: { width: 56, height: 56, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  emojiOption: { fontSize: 28 },
});
