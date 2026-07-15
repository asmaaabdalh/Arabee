import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { ArabicLetter } from '@/data/alphabet';

interface Props {
  letter: ArabicLetter;
  size?: 'large' | 'small';
  accentColor?: string;
}

export function LetterCard({ letter, size = 'large', accentColor }: Props) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, [letter.id]);

  const cardColor = accentColor ?? colors.primary;
  const isLarge = size === 'large';

  return (
    <Animated.View style={[styles.wrapper, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      {/* Arabic letter display */}
      <View style={[styles.letterBox, isLarge ? styles.letterBoxLarge : styles.letterBoxSmall, { backgroundColor: cardColor }]}>
        <Text style={[styles.arabicText, isLarge ? styles.arabicLarge : styles.arabicSmall]}>
          {letter.arabic}
        </Text>
      </View>

      {isLarge && (
        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.nameRow}>
            <Text style={[styles.letterName, { color: colors.foreground }]}>{letter.name}</Text>
            <View style={[styles.difficultyBadge, {
              backgroundColor: letter.difficulty === 'easy' ? colors.successLight
                : letter.difficulty === 'medium' ? colors.accentLight
                : colors.errorLight
            }]}>
              <Text style={[styles.difficultyText, {
                color: letter.difficulty === 'easy' ? colors.success
                  : letter.difficulty === 'medium' ? colors.accent
                  : colors.error
              }]}>
                {letter.difficulty === 'easy' ? 'Easy' : letter.difficulty === 'medium' ? 'Medium' : 'Tricky'}
              </Text>
            </View>
          </View>

          <Text style={[styles.transliteration, { color: colors.primary }]}>/{letter.transliteration}/</Text>
          <Text style={[styles.pronunciation, { color: colors.mutedForeground }]}>{letter.pronunciation}</Text>

          {!letter.hasEnglishEquivalent && (
            <View style={[styles.noEquivBadge, { backgroundColor: colors.warningLight }]}>
              <Text style={[styles.noEquivText, { color: colors.warning }]}>
                No English equivalent — unique to Arabic!
              </Text>
            </View>
          )}

          <View style={[styles.exampleBox, { backgroundColor: colors.secondary }]}>
            <Text style={[styles.exampleLabel, { color: colors.mutedForeground }]}>Example word</Text>
            <Text style={[styles.exampleArabic, { color: colors.foreground }]}>{letter.example.arabic}</Text>
            <Text style={[styles.exampleTranslit, { color: colors.primary }]}>{letter.example.transliteration}</Text>
            <Text style={[styles.exampleEnglish, { color: colors.mutedForeground }]}>{letter.example.english}</Text>
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 16 },
  letterBox: { borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6 },
  letterBoxLarge: { width: 140, height: 140 },
  letterBoxSmall: { width: 60, height: 60, borderRadius: 14 },
  arabicText: { color: '#FFFFFF', fontWeight: '700' },
  arabicLarge: { fontSize: 72, lineHeight: 90 },
  arabicSmall: { fontSize: 30, lineHeight: 40 },
  infoBox: { width: '100%', borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  letterName: { fontSize: 22, fontWeight: '700' },
  difficultyBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  difficultyText: { fontSize: 11, fontWeight: '600' },
  transliteration: { fontSize: 16, fontWeight: '600' },
  pronunciation: { fontSize: 14, lineHeight: 20 },
  noEquivBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  noEquivText: { fontSize: 12, fontWeight: '500' },
  exampleBox: { borderRadius: 10, padding: 12, gap: 2, marginTop: 4 },
  exampleLabel: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  exampleArabic: { fontSize: 24, fontWeight: '600', textAlign: 'right' },
  exampleTranslit: { fontSize: 13, fontWeight: '500' },
  exampleEnglish: { fontSize: 13 },
});
