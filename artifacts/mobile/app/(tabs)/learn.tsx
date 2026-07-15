import React from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { LessonCard } from '@/components/LessonCard';
import { UNITS, LESSONS, getLessonsByUnit } from '@/data/lessons';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LearnScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completedLessons, isLessonCompleted } = useLearning();

  const isUnitUnlocked = (unitIndex: number) => {
    if (unitIndex === 0) return true;
    const prevUnit = UNITS[unitIndex - 1];
    const prevLessons = getLessonsByUnit(prevUnit.id);
    return prevLessons.every((l) => completedLessons.includes(l.id));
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
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Your Arabic Journey</Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          Complete lessons in order to unlock new content
        </Text>
      </View>

      {UNITS.map((unit, unitIdx) => {
        const lessons = getLessonsByUnit(unit.id);
        const unitUnlocked = isUnitUnlocked(unitIdx);
        const completedCount = lessons.filter((l) => isLessonCompleted(l.id)).length;
        const allDone = completedCount === lessons.length && lessons.length > 0;

        return (
          <View key={unit.id} style={styles.unitSection}>
            {/* Unit header */}
            <View style={[styles.unitHeader, { borderLeftColor: unit.color }]}>
              <View style={styles.unitHeaderTop}>
                <View style={[styles.unitIconBox, { backgroundColor: unit.color + '20' }]}>
                  <Feather name={unit.icon as any} size={18} color={unit.color} />
                </View>
                <View style={styles.unitHeaderText}>
                  <Text style={[styles.unitTitle, { color: unitUnlocked ? colors.foreground : colors.mutedForeground }]}>
                    {unit.title}
                  </Text>
                  <Text style={[styles.unitDesc, { color: colors.mutedForeground }]}>{unit.description}</Text>
                </View>
                {allDone ? (
                  <View style={[styles.completedBadge, { backgroundColor: unit.color + '20' }]}>
                    <Feather name="check-circle" size={16} color={unit.color} />
                  </View>
                ) : !unitUnlocked ? (
                  <Feather name="lock" size={16} color={colors.mutedForeground} />
                ) : (
                  <Text style={[styles.progressText, { color: unit.color }]}>{completedCount}/{lessons.length}</Text>
                )}
              </View>

              {/* Progress bar */}
              {unitUnlocked && (
                <View style={[styles.unitProgress, { backgroundColor: colors.muted }]}>
                  <View style={[styles.unitProgressFill, {
                    backgroundColor: unit.color,
                    width: `${(completedCount / Math.max(lessons.length, 1)) * 100}%`,
                  }]} />
                </View>
              )}
            </View>

            {/* Lessons */}
            <View style={styles.lessonsContainer}>
              {lessons.map((lesson, lessonIdx) => {
                const prevLesson = lessonIdx > 0 ? lessons[lessonIdx - 1] : null;
                const prevDone = !prevLesson || isLessonCompleted(prevLesson.id);
                const locked = !unitUnlocked || !prevDone;
                return (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    isCompleted={isLessonCompleted(lesson.id)}
                    isLocked={locked}
                    unitColor={unit.color}
                    onPress={() => router.push(`/lesson/${lesson.id}`)}
                  />
                );
              })}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, gap: 4 },
  header: { marginBottom: 16, gap: 4 },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSub: { fontSize: 14 },
  unitSection: { marginBottom: 24 },
  unitHeader: { borderLeftWidth: 3, paddingLeft: 12, marginBottom: 12, gap: 8 },
  unitHeaderTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  unitIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  unitHeaderText: { flex: 1 },
  unitTitle: { fontSize: 16, fontWeight: '700' },
  unitDesc: { fontSize: 12 },
  completedBadge: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  progressText: { fontSize: 13, fontWeight: '600' },
  unitProgress: { height: 4, borderRadius: 2, overflow: 'hidden', marginLeft: 2 },
  unitProgressFill: { height: '100%', borderRadius: 2 },
  lessonsContainer: { paddingLeft: 4 },
});
