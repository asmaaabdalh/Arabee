import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { VocabWord } from '@/data/vocabulary';

interface Props {
  word: VocabWord;
  accentColor?: string;
}

export function WordCard({ word, accentColor }: Props) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(20);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [word.id]);

  const cardColor = accentColor ?? colors.primary;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={[styles.arabicSection, { backgroundColor: cardColor }]}>
        <Text style={styles.arabicText}>{word.arabic}</Text>
        <Text style={styles.translitText}>{word.transliteration}</Text>
      </View>
      <View style={[styles.infoSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.englishText, { color: colors.foreground }]}>{word.english}</Text>
        <View style={[styles.categoryBadge, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.categoryText, { color: colors.primary }]}>{word.category}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 0, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 5 },
  arabicSection: { width: '100%', padding: 32, alignItems: 'center', gap: 8 },
  arabicText: { color: '#FFFFFF', fontSize: 56, fontWeight: '700', textAlign: 'center' },
  translitText: { color: 'rgba(255,255,255,0.8)', fontSize: 18, fontWeight: '500' },
  infoSection: { width: '100%', padding: 20, alignItems: 'center', gap: 10, borderWidth: 1, borderTopWidth: 0 },
  englishText: { fontSize: 24, fontWeight: '600', textAlign: 'center' },
  categoryBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  categoryText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
});
