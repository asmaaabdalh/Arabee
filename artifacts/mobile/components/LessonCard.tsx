import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { Lesson } from '@/data/lessons';

interface Props {
  lesson: Lesson;
  isCompleted: boolean;
  isLocked: boolean;
  unitColor: string;
  onPress: () => void;
}

export function LessonCard({ lesson, isCompleted, isLocked, unitColor, onPress }: Props) {
  const colors = useColors();

  const handlePress = () => {
    if (isLocked) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  const bg = isLocked ? colors.muted : colors.card;
  const borderColor = isCompleted ? unitColor : isLocked ? colors.border : colors.border;

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: bg, borderColor, opacity: isLocked ? 0.6 : pressed ? 0.85 : 1 },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: isLocked ? colors.muted : unitColor + '20' }]}>
        {isCompleted ? (
          <Feather name="check-circle" size={22} color={unitColor} />
        ) : isLocked ? (
          <Feather name="lock" size={22} color={colors.mutedForeground} />
        ) : (
          <Feather name="play-circle" size={22} color={unitColor} />
        )}
      </View>

      <View style={styles.textArea}>
        <Text style={[styles.title, { color: isLocked ? colors.mutedForeground : colors.foreground }]}>
          {lesson.title}
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{lesson.subtitle}</Text>
      </View>

      <View style={styles.rightSide}>
        <View style={[styles.xpBadge, { backgroundColor: unitColor + '18' }]}>
          <Text style={[styles.xpText, { color: unitColor }]}>+{lesson.xpReward} XP</Text>
        </View>
        {!isLocked && (
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={styles.chevron} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1.5, padding: 14, gap: 12, marginBottom: 10 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  textArea: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 13 },
  rightSide: { alignItems: 'flex-end', gap: 4 },
  xpBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  xpText: { fontSize: 11, fontWeight: '700' },
  chevron: { marginTop: 2 },
});
