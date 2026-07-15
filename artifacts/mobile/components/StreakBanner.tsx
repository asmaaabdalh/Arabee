import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View, Platform } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  streak: number;
  xp: number;
  dailyProgress: number;
  dailyGoal: number;
  dailyXP: number;
  userName?: string | null;
}

export function StreakBanner({ streak, xp, dailyProgress, dailyGoal, dailyXP, userName }: Props) {
  const colors = useColors();
  const progressAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: dailyProgress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [dailyProgress]);

  return (
    <View style={[styles.container, {
      backgroundColor: colors.primary,
      paddingTop: Platform.OS === 'web' ? 67 : insets.top + 8,
    }]}>
      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>streak</Text>
        </View>

        {/* Bee logo center */}
        <View style={styles.logoCenter}>
          <View style={styles.beeCircle}>
            <Text style={styles.beeEmoji}>🐝</Text>
          </View>
          <Text style={styles.appName}>Arabee</Text>
          {userName && (
            <Text style={styles.greetingText}>Hi, {userName}!</Text>
          )}
        </View>

        <View style={styles.statItem}>
          <Text style={styles.statEmoji}>⚡</Text>
          <Text style={styles.statValue}>{xp.toLocaleString()}</Text>
          <Text style={styles.statLabel}>total XP</Text>
        </View>
      </View>

      {/* Daily XP goal */}
      <View style={styles.goalSection}>
        <View style={styles.goalRow}>
          <Text style={styles.goalLabel}>🍯 Daily goal</Text>
          <Text style={styles.goalValue}>{dailyXP}/{dailyGoal} XP</Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                backgroundColor: '#FFD700',
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statItem: { alignItems: 'center', gap: 2, minWidth: 60 },
  statEmoji: { fontSize: 22 },
  statValue: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  statLabel: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  logoCenter: { alignItems: 'center', gap: 4 },
  beeCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  beeEmoji: { fontSize: 30 },
  appName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  greetingText: { color: 'rgba(255,255,255,0.75)', fontSize: 11 },
  goalSection: { gap: 6 },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  goalLabel: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '500' },
  goalValue: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
});
