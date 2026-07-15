import React, { useRef, useState } from 'react';
import { Animated, Dimensions, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useLearning } from '@/context/LearningContext';
import { LetterCard } from '@/components/LetterCard';
import { WordCard } from '@/components/WordCard';
import { getLessonById, getUnitById } from '@/data/lessons';
import { getLetterById } from '@/data/alphabet';
import { VOCABULARY } from '@/data/vocabulary';
import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_W } = Dimensions.get('window');

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { isLessonCompleted } = useLearning();

  const lesson = getLessonById(id ?? '');
  const unit = lesson ? getUnitById(lesson.unitId) : null;

  const [cardIndex, setCardIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;

  if (!lesson || !unit) {
    return (
      <View style={[styles.screen, styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Lesson not found</Text>
      </View>
    );
  }

  const totalCards = lesson.content.length;
  const currentContent = lesson.content[cardIndex];
  const isCompleted = isLessonCompleted(lesson.id);

  const goNext = () => {
    Haptics.selectionAsync();
    if (cardIndex + 1 >= totalCards) {
      // Go to exercise
      router.push(`/exercise/${lesson.id}`);
    } else {
      Animated.sequence([
        Animated.timing(slideAnim, { toValue: -20, duration: 100, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
      setCardIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (cardIndex === 0) return;
    Haptics.selectionAsync();
    setCardIndex((i) => i - 1);
  };

  const getCard = () => {
    if (currentContent.type === 'letter' && currentContent.letterId) {
      const letter = getLetterById(currentContent.letterId);
      if (!letter) return null;
      return <LetterCard letter={letter} size="large" accentColor={unit.color} />;
    }
    if (currentContent.type === 'word' && currentContent.wordId) {
      const word = VOCABULARY.find((w) => w.id === currentContent.wordId);
      if (!word) return null;
      return <WordCard word={word} accentColor={unit.color} />;
    }
    return null;
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {/* Unit color header */}
      <View style={[styles.topBar, { backgroundColor: unit.color, paddingTop: Platform.OS === 'web' ? 8 : 0 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </Pressable>
        <View style={styles.topBarCenter}>
          <Text style={styles.topTitle}>{lesson.title}</Text>
          <Text style={styles.topSub}>{unit.title}</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {/* Progress dots */}
      <View style={[styles.dotsRow, { backgroundColor: unit.color + '18' }]}>
        {lesson.content.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i <= cardIndex ? unit.color : colors.muted },
            ]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === 'web' ? 120 : insets.bottom + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card counter */}
        <Text style={[styles.cardCounter, { color: colors.mutedForeground }]}>
          {cardIndex + 1} of {totalCards}
        </Text>

        {/* Content card */}
        <Animated.View style={[styles.cardArea, { transform: [{ translateX: slideAnim }] }]}>
          {getCard()}
        </Animated.View>

        {/* Type tag */}
        <View style={[styles.typeTag, { backgroundColor: unit.color + '18' }]}>
          <Feather name={lesson.type === 'alphabet' ? 'type' : lesson.type === 'vocabulary' ? 'book' : 'message-circle'} size={13} color={unit.color} />
          <Text style={[styles.typeTagText, { color: unit.color }]}>
            {lesson.type === 'alphabet' ? 'Alphabet' : lesson.type === 'vocabulary' ? 'Vocabulary' : 'Phrases'}
          </Text>
        </View>
      </ScrollView>

      {/* Navigation buttons */}
      <View style={[
        styles.navBar,
        { backgroundColor: colors.card, borderTopColor: colors.border, paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom + 8 }
      ]}>
        <Pressable
          onPress={goPrev}
          disabled={cardIndex === 0}
          style={({ pressed }) => [
            styles.prevBtn,
            { borderColor: colors.border, opacity: cardIndex === 0 ? 0.3 : pressed ? 0.7 : 1 },
          ]}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>

        <Pressable
          onPress={goNext}
          style={({ pressed }) => [
            styles.nextBtn,
            { backgroundColor: unit.color, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.nextBtnText}>
            {cardIndex + 1 >= totalCards
              ? (isCompleted ? 'Review Quiz →' : 'Start Quiz →')
              : 'Next →'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 14, gap: 8 },
  backBtn: { width: 40, alignItems: 'center' },
  topBarCenter: { flex: 1, alignItems: 'center', gap: 1 },
  topTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  topSub: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  dotsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, gap: 5, flexWrap: 'wrap', paddingHorizontal: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  scroll: { flex: 1 },
  scrollContent: { padding: 20, alignItems: 'center', gap: 16 },
  cardCounter: { fontSize: 12, fontWeight: '500' },
  cardArea: { width: '100%', alignItems: 'center' },
  typeTag: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  typeTagText: { fontSize: 12, fontWeight: '600' },
  navBar: { flexDirection: 'row', padding: 16, paddingTop: 12, gap: 12, borderTopWidth: 1 },
  prevBtn: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  nextBtn: { flex: 1, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  nextBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
