import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { useAuth } from '@/lib/auth';
import { StreakBanner } from '@/components/StreakBanner';
import { UNITS, LESSONS } from '@/data/lessons';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { streak, xp, dailyProgress, dailyGoal, dailyXP, completedLessons, totalLettersLearned } = useLearning();
  const { user } = useAuth();

  // Find next lesson to do
  const nextLesson = LESSONS.find((l) => !completedLessons.includes(l.id));
  const nextUnit = nextLesson ? UNITS.find((u) => u.id === nextLesson.unitId) : null;

  const handleContinue = () => {
    if (!nextLesson) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push(`/lesson/${nextLesson.id}`);
  };

  const completedCount = completedLessons.length;
  const totalLessons = LESSONS.length;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StreakBanner
        streak={streak}
        xp={xp}
        dailyProgress={dailyProgress}
        dailyGoal={dailyGoal}
        dailyXP={dailyXP}
        userName={user?.firstName}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === 'web' ? 100 : insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Continue learning card */}
        {nextLesson && nextUnit ? (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Continue Learning</Text>
            <Pressable
              onPress={handleContinue}
              style={({ pressed }) => [
                styles.continueCard,
                { backgroundColor: nextUnit.color, opacity: pressed ? 0.9 : 1 },
              ]}
            >
              <View style={styles.continueLeft}>
                <Text style={styles.continueUnit}>{nextUnit.title}</Text>
                <Text style={styles.continueLesson}>{nextLesson.title}</Text>
                <Text style={styles.continueSub}>{nextLesson.subtitle}</Text>
                <View style={styles.xpPill}>
                  <Text style={styles.xpPillText}>+{nextLesson.xpReward} XP</Text>
                </View>
              </View>
              <View style={styles.continueRight}>
                <Text style={styles.beeStart}>🐝</Text>
                <Text style={styles.startText}>ابدأ</Text>
                <Text style={styles.startSubText}>Start</Text>
              </View>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.completedCard, { backgroundColor: colors.primary, borderRadius: 16 }]}>
            <Text style={styles.completedText}>🎉 Amazing! You've completed all lessons!</Text>
            <Text style={styles.completedSub}>Review lessons in the Learn tab to keep your streak alive.</Text>
          </View>
        )}

        {/* Quick stats */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Your Progress</Text>
          <View style={styles.statsGrid}>
            <StatCard icon="book-open" label="Lessons Done" value={`${completedCount}/${totalLessons}`} color={colors.primary} bg={colors.secondary} />
            <StatCard icon="type" label="Letters Learned" value={`${totalLettersLearned}/28`} color="#7D3C98" bg="#F5E8FF" />
            <StatCard icon="zap" label="Today's XP" value={`${dailyXP}`} color={colors.accent} bg={colors.accentLight} />
            <StatCard icon="award" label="Total XP" value={xp.toLocaleString()} color="#1A8A6F" bg="#E8F8F5" />
          </View>
        </View>

        {/* All units quick view */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>All Units</Text>
          {UNITS.map((unit) => {
            const unitLessons = LESSONS.filter((l) => l.unitId === unit.id);
            const doneCount = unitLessons.filter((l) => completedLessons.includes(l.id)).length;
            const progress = unitLessons.length > 0 ? doneCount / unitLessons.length : 0;
            return (
              <Pressable
                key={unit.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  router.push('/(tabs)/learn');
                }}
                style={({ pressed }) => [
                  styles.unitRow,
                  { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <View style={[styles.unitDot, { backgroundColor: unit.color }]} />
                <View style={styles.unitMid}>
                  <Text style={[styles.unitRowTitle, { color: colors.foreground }]}>{unit.title}</Text>
                  <View style={[styles.unitProgressTrack, { backgroundColor: colors.muted }]}>
                    <View style={[styles.unitProgressFill, { backgroundColor: unit.color, width: `${progress * 100}%` }]} />
                  </View>
                </View>
                <Text style={[styles.unitCount, { color: colors.mutedForeground }]}>{doneCount}/{unitLessons.length}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ icon, label, value, color, bg }: { icon: string; label: string; value: string; color: string; bg: string }) {
  return (
    <View style={[statStyles.card, { backgroundColor: bg }]}>
      <Feather name={icon as any} size={20} color={color} />
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: { flex: 1, minWidth: '45%', borderRadius: 14, padding: 14, gap: 4, alignItems: 'flex-start' },
  value: { fontSize: 20, fontWeight: '700' },
  label: { fontSize: 11, color: '#8B6914', fontWeight: '500' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 4 },
  section: { marginBottom: 20, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  continueCard: { borderRadius: 18, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 5 },
  continueLeft: { gap: 4, flex: 1 },
  continueUnit: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  continueLesson: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  continueSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13 },
  xpPill: { marginTop: 6, backgroundColor: 'rgba(255,255,255,0.25)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, alignSelf: 'flex-start' },
  xpPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  continueRight: { alignItems: 'center', gap: 4 },
  beeStart: { fontSize: 32 },
  startText: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  startSubText: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  completedCard: { padding: 20, gap: 6, marginBottom: 20 },
  completedText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  completedSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  unitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 4 },
  unitDot: { width: 10, height: 10, borderRadius: 5 },
  unitMid: { flex: 1, gap: 5 },
  unitRowTitle: { fontSize: 13, fontWeight: '600' },
  unitProgressTrack: { height: 4, borderRadius: 2, overflow: 'hidden' },
  unitProgressFill: { height: '100%', borderRadius: 2 },
  unitCount: { fontSize: 12, fontWeight: '500' },
});
