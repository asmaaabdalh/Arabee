import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { getLessonById, getUnitById } from '@/data/lessons';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ExerciseScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeLesson, isLessonCompleted } = useLearning();

  const lesson = getLessonById(lessonId ?? '');
  const unit = lesson ? getUnitById(lesson.unitId) : null;

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [lives, setLives] = useState(3);
  const [done, setDone] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }).start();
  }, [currentIdx]);

  if (!lesson || !unit) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Exercise not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: colors.primary, marginTop: 10 }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const questions = lesson.questions;
  const totalQ = questions.length;
  const progress = totalQ > 0 ? currentIdx / totalQ : 0;
  const q = questions[currentIdx];
  const alreadyCompleted = isLessonCompleted(lesson.id);

  const handleAnswer = (idx: number) => {
    if (selected !== null || done) return;
    setSelected(idx);

    const isCorrect = idx === q.correctIndex;
    if (isCorrect) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCorrect((c) => c + 1);
      // scale up celebration
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.03, tension: 300, friction: 10, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 300, friction: 10, useNativeDriver: true }),
      ]).start();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setWrong((w) => w + 1);
      setLives((l) => Math.max(0, l - 1));
      // shake animation
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
      ]).start();
    }

    // Advance after delay
    setTimeout(() => {
      const nextIdx = currentIdx + 1;
      if (nextIdx >= totalQ || (!isCorrect && lives <= 1)) {
        // Done - calculate XP
        const accuracy = isCorrect ? (correct + 1) / totalQ : correct / totalQ;
        const earned = Math.round(lesson.xpReward * Math.max(0.3, accuracy));
        setXpEarned(earned);
        completeLesson(lesson.id, earned);
        setDone(true);
      } else {
        scaleAnim.setValue(0.92);
        setCurrentIdx(nextIdx);
        setSelected(null);
      }
    }, 1400);
  };

  // ── DONE screen ──────────────────────────────────────────────────────────
  if (done) {
    const accuracyPct = totalQ > 0 ? Math.round((correct / totalQ) * 100) : 0;
    const isPerfect = wrong === 0;
    const isGood = accuracyPct >= 60;

    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.background, paddingTop: Platform.OS === 'web' ? 67 : insets.top }]}>
        <View style={[styles.doneCard, { backgroundColor: colors.card, borderColor: unit.color + '40' }]}>
          <Text style={styles.doneEmoji}>{isPerfect ? '🏆' : isGood ? '⭐' : '💪'}</Text>
          <Text style={[styles.doneTitle, { color: colors.foreground }]}>
            {isPerfect ? 'Perfect!' : isGood ? 'Great job!' : 'Keep it up!'}
          </Text>
          <Text style={[styles.doneSubtitle, { color: colors.mutedForeground }]}>
            {lesson.title} complete
          </Text>

          <View style={styles.doneStats}>
            <DoneStat label="XP Earned" value={`+${xpEarned}`} color={unit.color} />
            <DoneStat label="Correct" value={`${correct}/${totalQ}`} color={colors.success} />
            <DoneStat label="Accuracy" value={`${accuracyPct}%`} color={colors.primary} />
          </View>

          {alreadyCompleted && (
            <Text style={[styles.reviewNote, { color: colors.mutedForeground }]}>
              Lesson reviewed — you earned partial XP
            </Text>
          )}

          <Pressable
            onPress={() => router.replace('/(tabs)/learn')}
            style={({ pressed }) => [
              styles.doneBtn,
              { backgroundColor: unit.color, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.doneBtnText}>Continue Learning</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setCurrentIdx(0);
              setSelected(null);
              setCorrect(0);
              setWrong(0);
              setLives(3);
              setDone(false);
              scaleAnim.setValue(0.92);
            }}
            style={styles.retryBtn}
          >
            <Text style={[styles.retryText, { color: colors.mutedForeground }]}>Try Again</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ── QUESTION screen ──────────────────────────────────────────────────────
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Top bar */}
      <View style={[
        styles.topBar,
        { paddingTop: Platform.OS === 'web' ? 67 : insets.top + 8, backgroundColor: colors.card, borderBottomColor: colors.border }
      ]}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={22} color={colors.mutedForeground} />
        </Pressable>

        {/* Progress bar */}
        <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
          <Animated.View
            style={[styles.progressFill, { backgroundColor: unit.color, width: `${progress * 100}%` }]}
          />
        </View>

        {/* Lives */}
        <View style={styles.livesRow}>
          {[0, 1, 2].map((i) => (
            <Feather
              key={i}
              name="heart"
              size={18}
              color={i < lives ? '#E74C3C' : colors.muted}
            />
          ))}
        </View>
      </View>

      {/* Question content */}
      <Animated.View
        style={[
          styles.questionArea,
          { transform: [{ scale: scaleAnim }, { translateX: shakeAnim }] },
        ]}
      >
        <Text style={[styles.qNum, { color: colors.mutedForeground }]}>
          Question {currentIdx + 1} of {totalQ}
        </Text>
        <Text style={[styles.qPrompt, { color: colors.foreground }]}>{q.prompt}</Text>

        {q.promptArabic && (
          <View style={[styles.arabicBox, { backgroundColor: unit.color }]}>
            <Text style={styles.arabicText}>{q.promptArabic}</Text>
          </View>
        )}
      </Animated.View>

      {/* Options */}
      <View style={[styles.optionsArea, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 16 }]}>
        {q.options.map((opt, idx) => {
          let bg = colors.card;
          let border = colors.border;
          let textColor = colors.foreground;
          let iconName: 'check' | 'x' | undefined;

          if (selected !== null) {
            if (idx === q.correctIndex) {
              bg = colors.successLight;
              border = colors.success;
              textColor = colors.success;
              iconName = 'check';
            } else if (idx === selected) {
              bg = colors.errorLight;
              border = colors.error;
              textColor = colors.error;
              iconName = 'x';
            }
          }

          const isArabicOption = /[\u0600-\u06FF]/.test(opt);

          return (
            <Pressable
              key={idx}
              onPress={() => handleAnswer(idx)}
              disabled={selected !== null}
              style={({ pressed }) => [
                styles.option,
                { backgroundColor: bg, borderColor: border, opacity: selected === null && pressed ? 0.75 : 1 },
              ]}
            >
              <Text style={[
                styles.optionText,
                { color: textColor },
                isArabicOption && styles.arabicOptionText,
              ]}>
                {opt}
              </Text>
              {iconName && (
                <Feather
                  name={iconName}
                  size={20}
                  color={iconName === 'check' ? colors.success : colors.error}
                />
              )}
            </Pressable>
          );
        })}

        {/* Explanation */}
        {selected !== null && q.explanation && (
          <Animated.View style={[styles.explanation, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.explanationText, { color: colors.primary }]}>{q.explanation}</Text>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function DoneStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={doneStatStyles.container}>
      <Text style={[doneStatStyles.value, { color }]}>{value}</Text>
      <Text style={doneStatStyles.label}>{label}</Text>
    </View>
  );
}

const doneStatStyles = StyleSheet.create({
  container: { alignItems: 'center', gap: 2 },
  value: { fontSize: 22, fontWeight: '700' },
  label: { fontSize: 11, color: '#8E8E93' },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  closeBtn: { padding: 4 },
  progressTrack: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  livesRow: { flexDirection: 'row', gap: 4 },
  questionArea: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  qNum: { fontSize: 12, fontWeight: '500' },
  qPrompt: { fontSize: 20, fontWeight: '700', textAlign: 'center', lineHeight: 28 },
  arabicBox: { borderRadius: 20, paddingHorizontal: 32, paddingVertical: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  arabicText: { color: '#FFFFFF', fontSize: 64, fontWeight: '700' },
  optionsArea: { padding: 16, gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, borderWidth: 2, padding: 16 },
  optionText: { fontSize: 16, fontWeight: '500', flex: 1 },
  arabicOptionText: { fontSize: 22, textAlign: 'center' },
  explanation: { borderRadius: 10, padding: 14, marginTop: 4 },
  explanationText: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  doneCard: { borderRadius: 24, borderWidth: 2, padding: 32, alignItems: 'center', gap: 12, width: '100%', maxWidth: 380 },
  doneEmoji: { fontSize: 60 },
  doneTitle: { fontSize: 28, fontWeight: '700' },
  doneSubtitle: { fontSize: 14 },
  doneStats: { flexDirection: 'row', gap: 24, marginVertical: 8 },
  reviewNote: { fontSize: 12, textAlign: 'center' },
  doneBtn: { width: '100%', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 4 },
  doneBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  retryBtn: { padding: 10 },
  retryText: { fontSize: 14 },
});
