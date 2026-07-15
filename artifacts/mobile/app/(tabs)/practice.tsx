import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { ALPHABET } from '@/data/alphabet';
import { VOCABULARY } from '@/data/vocabulary';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

type QuizMode = 'alphabet' | 'vocab' | 'writing' | null;

interface QuizQuestion {
  prompt: string;
  promptArabic?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface WritingQuestion {
  letterName: string;
  transliteration: string;
  correctArabic: string;
  options: string[];  // 8 Arabic characters to choose from
  explanation: string;
}

function buildAlphabetQuiz(): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const shuffled = [...ALPHABET].sort(() => Math.random() - 0.5).slice(0, 5);
  shuffled.forEach((letter) => {
    const others = ALPHABET.filter((l) => l.id !== letter.id).sort(() => Math.random() - 0.5).slice(0, 3).map((l) => l.name);
    const options = [letter.name, ...others].sort(() => Math.random() - 0.5);
    questions.push({
      prompt: 'What is the name of this letter?',
      promptArabic: letter.arabic,
      options,
      correctIndex: options.indexOf(letter.name),
      explanation: `${letter.arabic} is "${letter.name}" (${letter.transliteration})`,
    });
  });
  return questions;
}

function buildVocabQuiz(): QuizQuestion[] {
  const words = [...VOCABULARY].sort(() => Math.random() - 0.5).slice(0, 5);
  return words.map((word) => {
    const others = VOCABULARY.filter((w) => w.id !== word.id).sort(() => Math.random() - 0.5).slice(0, 3).map((w) => w.english);
    const options = [word.english, ...others].sort(() => Math.random() - 0.5);
    return {
      prompt: 'What does this mean?',
      promptArabic: word.arabic,
      options,
      correctIndex: options.indexOf(word.english),
      explanation: `${word.arabic} means "${word.english}" (${word.transliteration})`,
    };
  });
}

function buildWritingQuiz(): WritingQuestion[] {
  const shuffled = [...ALPHABET].sort(() => Math.random() - 0.5).slice(0, 5);
  return shuffled.map((letter) => {
    const distractors = ALPHABET
      .filter((l) => l.id !== letter.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 7)
      .map((l) => l.arabic);
    const options = [letter.arabic, ...distractors].sort(() => Math.random() - 0.5);
    return {
      letterName: letter.name,
      transliteration: letter.transliteration,
      correctArabic: letter.arabic,
      options,
      explanation: `"${letter.name}" (/${letter.transliteration}/) is written as ${letter.arabic}`,
    };
  });
}

export default function PracticeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completedLessons } = useLearning();
  const [mode, setMode] = useState<QuizMode>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [writingQuestions, setWritingQuestions] = useState<WritingQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedArabic, setSelectedArabic] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const startQuiz = (m: QuizMode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (m === 'writing') {
      setWritingQuestions(buildWritingQuiz());
    } else {
      const qs = m === 'alphabet' ? buildAlphabetQuiz() : buildVocabQuiz();
      setQuestions(qs);
    }
    setMode(m);
    setCurrentIdx(0);
    setSelected(null);
    setSelectedArabic(null);
    setScore(0);
    setDone(false);
  };

  const handleAnswer = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const correct = idx === questions[currentIdx].correctIndex;
    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore((s) => s + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setTimeout(() => {
      if (currentIdx + 1 >= questions.length) {
        setDone(true);
      } else {
        setCurrentIdx((i) => i + 1);
        setSelected(null);
      }
    }, 1200);
  };

  const handleWritingAnswer = (arabic: string) => {
    if (selectedArabic !== null) return;
    const wq = writingQuestions[currentIdx];
    setSelectedArabic(arabic);
    const correct = arabic === wq.correctArabic;
    // Speak the letter
    Speech.speak(arabic, { language: 'ar-SA', rate: 0.8 });
    if (correct) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore((s) => s + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    const total = writingQuestions.length;
    setTimeout(() => {
      if (currentIdx + 1 >= total) {
        setDone(true);
      } else {
        setCurrentIdx((i) => i + 1);
        setSelectedArabic(null);
      }
    }, 1400);
  };

  const reset = () => {
    setMode(null);
    setDone(false);
  };

  // ─── Mode picker ───────────────────────────────────────────────────────────
  if (!mode) {
    return (
      <ScrollView
        style={[styles.screen, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.centerContent, { paddingBottom: Platform.OS === 'web' ? 100 : insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pickHeader}>
          <Text style={[styles.title, { color: colors.foreground }]}>Quick Practice</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            5-question mini quizzes to keep skills sharp
          </Text>
        </View>

        <PracticeOption title="Alphabet Quiz" description="Identify Arabic letters by name" icon="type" color={colors.primary} onPress={() => startQuiz('alphabet')} />
        <PracticeOption title="Vocabulary Quiz" description="Translate Arabic words to English" icon="book" color="#7D3C98" onPress={() => startQuiz('vocab')} />
        <PracticeOption title="✍️ Writing Quiz" description="Tap the correct Arabic letter shape" icon="edit-2" color="#1A8A6F" onPress={() => startQuiz('writing')} />

        {completedLessons.length === 0 && (
          <View style={[styles.tipBox, { backgroundColor: colors.accentLight, borderRadius: 12 }]}>
            <Feather name="info" size={16} color={colors.accent} />
            <Text style={[styles.tipText, { color: colors.accent }]}>
              Complete some lessons in the Learn tab to unlock more practice content!
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => router.push('/(tabs)/learn')}
          style={({ pressed }) => [styles.learnBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
        >
          <Text style={styles.learnBtnText}>Go to Lessons</Text>
          <Feather name="arrow-right" size={16} color="#FFFFFF" />
        </Pressable>
      </ScrollView>
    );
  }

  // ─── Results ───────────────────────────────────────────────────────────────
  if (done) {
    const total = mode === 'writing' ? writingQuestions.length : questions.length;
    const percent = Math.round((score / total) * 100);
    return (
      <View style={[styles.screen, styles.centerFlex, { backgroundColor: colors.background }]}>
        <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={styles.resultEmoji}>{percent >= 80 ? '🏆' : percent >= 60 ? '✨' : '💪'}</Text>
          <Text style={[styles.resultTitle, { color: colors.foreground }]}>
            {percent >= 80 ? 'Excellent!' : percent >= 60 ? 'Good job!' : 'Keep practicing!'}
          </Text>
          <Text style={[styles.resultScore, { color: colors.primary }]}>{score}/{total}</Text>
          <Text style={[styles.resultPct, { color: colors.mutedForeground }]}>{percent}% correct</Text>
          <Pressable
            onPress={() => startQuiz(mode)}
            style={({ pressed }) => [styles.tryAgainBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={styles.tryAgainText}>Try Again</Text>
          </Pressable>
          <Pressable onPress={reset} style={styles.homeBtn}>
            <Text style={[styles.homeBtnText, { color: colors.mutedForeground }]}>Choose Different Quiz</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ─── Writing quiz ──────────────────────────────────────────────────────────
  if (mode === 'writing') {
    const wq = writingQuestions[currentIdx];
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <View style={[styles.progressBar, { backgroundColor: colors.muted, marginTop: Platform.OS === 'web' ? 8 : 0 }]}>
          <View style={[styles.progressFill, { backgroundColor: '#1A8A6F', width: `${(currentIdx / writingQuestions.length) * 100}%` }]} />
        </View>
        <ScrollView contentContainerStyle={[styles.writingContainer, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 16 }]}>
          <Text style={[styles.qCount, { color: colors.mutedForeground }]}>{currentIdx + 1} / {writingQuestions.length}</Text>
          <View style={[styles.writingPromptBox, { backgroundColor: '#E8F8F5', borderColor: '#1A8A6F' }]}>
            <Text style={[styles.writingLabel, { color: '#1A8A6F' }]}>✍️ Tap the Arabic letter for:</Text>
            <Text style={[styles.writingLetterName, { color: colors.foreground }]}>{wq.letterName}</Text>
            <Text style={[styles.writingTranslit, { color: '#1A8A6F' }]}>/{wq.transliteration}/</Text>
          </View>

          <View style={styles.arabicGrid}>
            {wq.options.map((arabic, idx) => {
              const isSelected = selectedArabic === arabic;
              const isCorrect = arabic === wq.correctArabic;
              let bg = colors.card;
              let border = colors.border;
              let textColor = colors.foreground;
              if (selectedArabic !== null) {
                if (isCorrect) { bg = colors.successLight; border = colors.success; textColor = colors.success; }
                else if (isSelected) { bg = colors.errorLight; border = colors.error; textColor = colors.error; }
              }
              return (
                <Pressable
                  key={idx}
                  onPress={() => handleWritingAnswer(arabic)}
                  style={({ pressed }) => [
                    styles.arabicTile,
                    { backgroundColor: bg, borderColor: border, opacity: pressed && selectedArabic === null ? 0.7 : 1 },
                  ]}
                >
                  <Text style={[styles.arabicTileText, { color: textColor }]}>{arabic}</Text>
                  {selectedArabic !== null && isCorrect && (
                    <View style={styles.tileCheck}>
                      <Feather name="check" size={13} color={colors.success} />
                    </View>
                  )}
                  {selectedArabic !== null && isSelected && !isCorrect && (
                    <View style={styles.tileCheck}>
                      <Feather name="x" size={13} color={colors.error} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          {selectedArabic !== null && (
            <View style={[styles.explanation, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.explanationText, { color: colors.primary }]}>{wq.explanation}</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  // ─── Standard quiz (alphabet / vocab) ─────────────────────────────────────
  const q = questions[currentIdx];
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.progressBar, { backgroundColor: colors.muted, marginTop: Platform.OS === 'web' ? 8 : 0 }]}>
        <View style={[styles.progressFill, { backgroundColor: colors.primary, width: `${(currentIdx / questions.length) * 100}%` }]} />
      </View>
      <View style={[styles.quizContainer, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 16 }]}>
        <Text style={[styles.qCount, { color: colors.mutedForeground }]}>{currentIdx + 1} / {questions.length}</Text>
        <Text style={[styles.qPrompt, { color: colors.foreground }]}>{q.prompt}</Text>
        {q.promptArabic && (
          <Text style={[styles.qArabic, { color: colors.primary }]}>{q.promptArabic}</Text>
        )}
        <View style={styles.optionsList}>
          {q.options.map((opt, idx) => {
            let bg = colors.card;
            let border = colors.border;
            let textColor = colors.foreground;
            if (selected !== null) {
              if (idx === q.correctIndex) { bg = colors.successLight; border = colors.success; textColor = colors.success; }
              else if (idx === selected) { bg = colors.errorLight; border = colors.error; textColor = colors.error; }
            }
            return (
              <Pressable
                key={idx}
                onPress={() => handleAnswer(idx)}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: bg, borderColor: border, opacity: pressed && selected === null ? 0.8 : 1 },
                ]}
              >
                <Text style={[styles.optionText, { color: textColor }]}>{opt}</Text>
                {selected !== null && idx === q.correctIndex && <Feather name="check" size={18} color={colors.success} />}
                {selected !== null && idx === selected && idx !== q.correctIndex && <Feather name="x" size={18} color={colors.error} />}
              </Pressable>
            );
          })}
        </View>
        {selected !== null && (
          <View style={[styles.explanation, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.explanationText, { color: colors.primary }]}>{q.explanation}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function PracticeOption({ title, description, icon, color, onPress }: any) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        poStyles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[poStyles.iconBox, { backgroundColor: color + '18' }]}>
        <Feather name={icon} size={24} color={color} />
      </View>
      <View style={poStyles.text}>
        <Text style={[poStyles.title, { color: colors.foreground }]}>{title}</Text>
        <Text style={[poStyles.desc, { color: colors.mutedForeground }]}>{description}</Text>
      </View>
      <Feather name="arrow-right" size={18} color={color} />
    </Pressable>
  );
}

const poStyles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1, gap: 14 },
  iconBox: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
  desc: { fontSize: 13 },
});

const styles = StyleSheet.create({
  screen: { flex: 1 },
  centerContent: { padding: 20, gap: 14, flexGrow: 1 },
  centerFlex: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  pickHeader: { gap: 4, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { fontSize: 14 },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', padding: 14, gap: 10 },
  tipText: { fontSize: 13, flex: 1 },
  learnBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 14, gap: 8, marginTop: 8 },
  learnBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  progressBar: { height: 4, margin: 16, marginBottom: 0, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  quizContainer: { flex: 1, padding: 16, gap: 16 },
  qCount: { fontSize: 13, fontWeight: '500', textAlign: 'center' },
  qPrompt: { fontSize: 18, fontWeight: '600', textAlign: 'center' },
  qArabic: { fontSize: 52, fontWeight: '700', textAlign: 'center' },
  optionsList: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 12, borderWidth: 1.5 },
  optionText: { fontSize: 16, fontWeight: '500', flex: 1 },
  explanation: { padding: 14, borderRadius: 10 },
  explanationText: { fontSize: 14, fontWeight: '500' },
  // Writing quiz
  writingContainer: { padding: 16, gap: 20 },
  writingPromptBox: { borderRadius: 16, borderWidth: 1.5, padding: 20, alignItems: 'center', gap: 6 },
  writingLabel: { fontSize: 13, fontWeight: '600' },
  writingLetterName: { fontSize: 36, fontWeight: '800' },
  writingTranslit: { fontSize: 15, fontWeight: '500' },
  arabicGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  arabicTile: { width: '22%', aspectRatio: 1, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  arabicTileText: { fontSize: 36, fontWeight: '700' },
  tileCheck: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.9)' },
  // Results
  resultCard: { borderRadius: 20, borderWidth: 1, padding: 32, alignItems: 'center', gap: 10, width: '100%' },
  resultEmoji: { fontSize: 52 },
  resultTitle: { fontSize: 24, fontWeight: '700' },
  resultScore: { fontSize: 40, fontWeight: '700' },
  resultPct: { fontSize: 14 },
  tryAgainBtn: { width: '100%', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  tryAgainText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  homeBtn: { padding: 10 },
  homeBtnText: { fontSize: 14 },
});
