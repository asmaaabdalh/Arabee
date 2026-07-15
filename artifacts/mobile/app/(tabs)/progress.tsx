import React from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { LESSONS, UNITS } from '@/data/lessons';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  condition: (xp: number, completed: string[], streak: number, letters: number) => boolean;
}

const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_lesson', title: 'First Step', description: 'Complete your first lesson', icon: 'star', color: '#C9A84C', condition: (_, c) => c.length >= 1 },
  { id: 'streak_3', title: '3-Day Streak', description: 'Study 3 days in a row', icon: 'zap', color: '#E67E22', condition: (_, _c, s) => s >= 3 },
  { id: 'streak_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'award', color: '#E74C3C', condition: (_, _c, s) => s >= 7 },
  { id: 'xp_100', title: 'Century', description: 'Earn 100 XP', icon: 'trending-up', color: '#27AE60', condition: (xp) => xp >= 100 },
  { id: 'xp_500', title: 'XP Master', description: 'Earn 500 XP', icon: 'trending-up', color: '#1A8A6F', condition: (xp) => xp >= 500 },
  { id: 'alphabet_half', title: 'Halfway There', description: 'Learn 14 Arabic letters', icon: 'type', color: '#1B4F72', condition: (_, _c, _s, l) => l >= 14 },
  { id: 'alphabet_full', title: 'Alphabet Master', description: 'Learn all 28 Arabic letters', icon: 'book-open', color: '#7D3C98', condition: (_, _c, _s, l) => l >= 28 },
  { id: 'all_units', title: 'Arabee Graduate', description: 'Complete all 8 units', icon: 'award', color: '#C0392B', condition: (_, c) => c.length >= LESSONS.length },
];

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { xp, streak, completedLessons, totalLettersLearned, resetProgress } = useLearning();

  const totalWords = completedLessons.filter((id) => ['L5', 'L6', 'L7', 'L8'].includes(id)).length * 10;
  const completedCount = completedLessons.length;
  const totalLessons = LESSONS.length;
  const overallProgress = completedCount / totalLessons;

  const earnedAchievements = ACHIEVEMENTS.filter((a) => a.condition(xp, completedLessons, streak, totalLettersLearned));
  const lockedAchievements = ACHIEVEMENTS.filter((a) => !a.condition(xp, completedLessons, streak, totalLettersLearned));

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

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Platform.OS === 'web' ? 100 : insets.bottom + 100, paddingTop: Platform.OS === 'web' ? 8 : 8 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Big stats */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.heroTitle}>🐝 Arabee</Text>
        <Text style={styles.heroSub}>Your Learning Stats</Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{xp.toLocaleString()}</Text>
            <Text style={styles.heroStatLabel}>Total XP</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{streak}</Text>
            <Text style={styles.heroStatLabel}>Day Streak</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatVal}>{totalLettersLearned}</Text>
            <Text style={styles.heroStatLabel}>Letters</Text>
          </View>
        </View>

        {/* Overall progress */}
        <View style={styles.overallProgress}>
          <Text style={styles.overallLabel}>Overall Progress — {completedCount}/{totalLessons} lessons</Text>
          <View style={[styles.overallTrack, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <View style={[styles.overallFill, { backgroundColor: colors.accent, width: `${overallProgress * 100}%` }]} />
          </View>
        </View>
      </View>

      {/* Detailed stats grid */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Details</Text>
        <View style={styles.grid}>
          <DetailCard label="Lessons Completed" value={`${completedCount}`} icon="check-circle" color={colors.primary} bg={colors.secondary} />
          <DetailCard label="Letters Mastered" value={`${totalLettersLearned}/28`} icon="type" color="#7D3C98" bg="#F5E8FF" />
          <DetailCard label="Words Learned" value={`~${totalWords}`} icon="book" color="#1A8A6F" bg="#E8F8F5" />
          <DetailCard label="Current Streak" value={`${streak} 🔥`} icon="zap" color="#E67E22" bg="#FEF9E7" />
        </View>
      </View>

      {/* Unit progress */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Unit Breakdown</Text>
        {UNITS.map((unit) => {
          const unitLessons = LESSONS.filter((l) => l.unitId === unit.id);
          const done = unitLessons.filter((l) => completedLessons.includes(l.id)).length;
          const pct = unitLessons.length > 0 ? done / unitLessons.length : 0;
          return (
            <View key={unit.id} style={[styles.unitRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.unitDot, { backgroundColor: unit.color }]} />
              <View style={styles.unitMid}>
                <Text style={[styles.unitName, { color: colors.foreground }]}>{unit.title}</Text>
                <View style={[styles.track, { backgroundColor: colors.muted }]}>
                  <View style={[styles.fill, { backgroundColor: unit.color, width: `${pct * 100}%` }]} />
                </View>
              </View>
              <Text style={[styles.unitPct, { color: unit.color }]}>{Math.round(pct * 100)}%</Text>
            </View>
          );
        })}
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Achievements ({earnedAchievements.length}/{ACHIEVEMENTS.length})
        </Text>
        {earnedAchievements.map((a) => (
          <AchievementRow key={a.id} achievement={a} earned />
        ))}
        {lockedAchievements.length > 0 && (
          <>
            <Text style={[styles.lockedLabel, { color: colors.mutedForeground }]}>Locked</Text>
            {lockedAchievements.map((a) => (
              <AchievementRow key={a.id} achievement={a} earned={false} />
            ))}
          </>
        )}
      </View>

      {/* Reset */}
      <Pressable
        onPress={handleReset}
        style={({ pressed }) => [styles.resetBtn, { borderColor: colors.error, opacity: pressed ? 0.7 : 1 }]}
      >
        <Feather name="trash-2" size={15} color={colors.error} />
        <Text style={[styles.resetText, { color: colors.error }]}>Reset All Progress</Text>
      </Pressable>
    </ScrollView>
  );
}

function AchievementRow({ achievement, earned }: { achievement: AchievementDef; earned: boolean }) {
  const colors = useColors();
  return (
    <View style={[
      styles.achieveRow,
      { backgroundColor: earned ? colors.card : colors.muted, borderColor: earned ? achievement.color + '40' : colors.border, opacity: earned ? 1 : 0.6 }
    ]}>
      <View style={[styles.achieveIcon, { backgroundColor: earned ? achievement.color + '20' : colors.muted }]}>
        <Feather name={achievement.icon as any} size={20} color={earned ? achievement.color : colors.mutedForeground} />
      </View>
      <View style={styles.achieveText}>
        <Text style={[styles.achieveTitle, { color: earned ? colors.foreground : colors.mutedForeground }]}>{achievement.title}</Text>
        <Text style={[styles.achieveDesc, { color: colors.mutedForeground }]}>{achievement.description}</Text>
      </View>
      {earned && <Feather name="check-circle" size={18} color={achievement.color} />}
      {!earned && <Feather name="lock" size={16} color={colors.mutedForeground} />}
    </View>
  );
}

function DetailCard({ label, value, icon, color, bg }: any) {
  return (
    <View style={[detailStyles.card, { backgroundColor: bg }]}>
      <Feather name={icon} size={20} color={color} />
      <Text style={[detailStyles.value, { color }]}>{value}</Text>
      <Text style={detailStyles.label}>{label}</Text>
    </View>
  );
}

const detailStyles = StyleSheet.create({
  card: { flex: 1, minWidth: '45%', borderRadius: 14, padding: 14, gap: 4 },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 11, color: '#8E8E93', fontWeight: '500' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 4 },
  heroCard: { borderRadius: 20, padding: 24, gap: 16, marginBottom: 20 },
  heroTitle: { color: '#FFFFFF', fontSize: 28, fontWeight: '700', textAlign: 'center' },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, textAlign: 'center' },
  heroStats: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  heroStat: { alignItems: 'center', gap: 2 },
  heroStatVal: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  heroStatLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  heroDivider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.2)' },
  overallProgress: { gap: 6 },
  overallLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  overallTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  overallFill: { height: '100%', borderRadius: 4 },
  section: { marginBottom: 24, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 4 },
  unitDot: { width: 10, height: 10, borderRadius: 5 },
  unitMid: { flex: 1, gap: 5 },
  unitName: { fontSize: 13, fontWeight: '600' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  unitPct: { fontSize: 13, fontWeight: '600', width: 36, textAlign: 'right' },
  achieveRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 6 },
  achieveIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  achieveText: { flex: 1 },
  achieveTitle: { fontSize: 14, fontWeight: '600' },
  achieveDesc: { fontSize: 12 },
  lockedLabel: { fontSize: 13, fontWeight: '500', marginTop: 4 },
  resetBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 12, borderWidth: 1.5, marginTop: 8 },
  resetText: { fontSize: 14, fontWeight: '600' },
});
