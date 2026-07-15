import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { ArabicLetter } from '@/data/alphabet';
import * as Speech from 'expo-speech';

interface Props {
  letter: ArabicLetter;
  size?: 'large' | 'small';
  accentColor?: string;
}

export function LetterCard({ letter, size = 'large', accentColor }: Props) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 80, friction: 8, useNativeDriver: true }),
    ]).start();
  }, [letter.id]);

  const cardColor = accentColor ?? colors.primary;
  const isLarge = size === 'large';

  const speakLetter = async () => {
    if (speaking) return;
    setSpeaking(true);
    try {
      // Speak the Arabic letter first
      await Speech.speak(letter.arabic, { language: 'ar-SA', rate: 0.8 });
      // Then speak the English name
      setTimeout(() => {
        Speech.speak(letter.name, { language: 'en-US', rate: 0.9 });
        setTimeout(() => setSpeaking(false), 1000);
      }, 900);
    } catch {
      setSpeaking(false);
    }
  };

  return (
    <Animated.View style={[styles.wrapper, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
      {/* Arabic letter display */}
      <Pressable
        onPress={isLarge ? speakLetter : undefined}
        style={[styles.letterBox, isLarge ? styles.letterBoxLarge : styles.letterBoxSmall, { backgroundColor: cardColor }]}
      >
        <Text style={[styles.arabicText, isLarge ? styles.arabicLarge : styles.arabicSmall]}>
          {letter.arabic}
        </Text>
        {isLarge && (
          <View style={[styles.speakBadge, { backgroundColor: speaking ? '#FFD700' : 'rgba(255,255,255,0.25)' }]}>
            <Text style={styles.speakIcon}>{speaking ? '🔊' : '🔈'}</Text>
          </View>
        )}
      </Pressable>

      {isLarge && (
        <View style={[styles.infoBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.nameRow}>
            <Text style={[styles.letterName, { color: colors.foreground }]}>{letter.name}</Text>
            <View style={styles.nameRight}>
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
              <Pressable
                onPress={speakLetter}
                style={[styles.soundBtn, { backgroundColor: speaking ? colors.accent + '30' : colors.secondary }]}
              >
                <Text style={styles.soundIcon}>{speaking ? '🔊' : '🔈'}</Text>
              </Pressable>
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

          <Pressable
            onPress={speakLetter}
            style={[styles.listenBtn, { backgroundColor: speaking ? colors.primary : colors.secondary }]}
          >
            <Text style={styles.listenIcon}>{speaking ? '🔊' : '🔈'}</Text>
            <Text style={[styles.listenText, { color: speaking ? '#FFFFFF' : colors.primary }]}>
              {speaking ? 'Playing…' : 'Hear this letter'}
            </Text>
          </Pressable>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 16 },
  letterBox: { borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6, position: 'relative' },
  letterBoxLarge: { width: 140, height: 140 },
  letterBoxSmall: { width: 60, height: 60, borderRadius: 14 },
  arabicText: { color: '#FFFFFF', fontWeight: '700' },
  arabicLarge: { fontSize: 72, lineHeight: 90 },
  arabicSmall: { fontSize: 30, lineHeight: 40 },
  speakBadge: { position: 'absolute', bottom: 8, right: 8, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  speakIcon: { fontSize: 14 },
  infoBox: { width: '100%', borderRadius: 16, borderWidth: 1, padding: 16, gap: 8 },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nameRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  letterName: { fontSize: 22, fontWeight: '700' },
  difficultyBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  difficultyText: { fontSize: 11, fontWeight: '600' },
  soundBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  soundIcon: { fontSize: 16 },
  transliteration: { fontSize: 16, fontWeight: '600' },
  pronunciation: { fontSize: 14, lineHeight: 20 },
  noEquivBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  noEquivText: { fontSize: 12, fontWeight: '500' },
  exampleBox: { borderRadius: 10, padding: 12, gap: 2, marginTop: 4 },
  exampleLabel: { fontSize: 11, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.5 },
  exampleArabic: { fontSize: 24, fontWeight: '600', textAlign: 'right' },
  exampleTranslit: { fontSize: 13, fontWeight: '500' },
  exampleEnglish: { fontSize: 13 },
  listenBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 12, marginTop: 4 },
  listenIcon: { fontSize: 18 },
  listenText: { fontSize: 14, fontWeight: '600' },
});
