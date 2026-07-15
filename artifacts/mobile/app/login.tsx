import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Image } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, {
      backgroundColor: colors.background,
      paddingTop: Platform.OS === 'web' ? 60 : insets.top + 20,
      paddingBottom: Platform.OS === 'web' ? 40 : insets.bottom + 20,
    }]}>
      {/* Hero */}
      <View style={styles.hero}>
        <View style={[styles.beeBubble, { backgroundColor: colors.accent + '25' }]}>
          <Text style={styles.beeEmoji}>🐝</Text>
        </View>
        <Text style={[styles.appName, { color: colors.foreground }]}>Arabee</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Learn Arabic the fun way — bite-sized lessons,{'\n'}streaks, and a friendly bee to guide you.
        </Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <FeatureRow emoji="🔤" label="All 28 Arabic letters" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="📖" label="100+ vocabulary words" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="🔥" label="Daily streaks & XP rewards" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="✍️" label="Writing & quiz practice" bg={colors.secondary} fg={colors.foreground} />
      </View>

      {/* Buttons */}
      <View style={styles.ctaSection}>
        <Pressable
          onPress={() => router.push('/signup')}
          style={({ pressed }) => [
            styles.signUpBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.signUpBeeEmoji}>🐝</Text>
          <Text style={styles.signUpText}>Create Account</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push('/signin')}
          style={({ pressed }) => [
            styles.signInBtn,
            { borderColor: colors.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.signInText, { color: colors.primary }]}>Sign In</Text>
        </Pressable>
      </View>
    </View>
  );
}

function FeatureRow({ emoji, label, bg, fg }: { emoji: string; label: string; bg: string; fg: string }) {
  return (
    <View style={[styles.featureRow, { backgroundColor: bg }]}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={[styles.featureLabel, { color: fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' },
  hero: { alignItems: 'center', gap: 10, marginTop: 20 },
  beeBubble: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  beeEmoji: { fontSize: 62 },
  appName: { fontSize: 44, fontWeight: '800', letterSpacing: -1 },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 6 },
  features: { gap: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 14 },
  featureEmoji: { fontSize: 22 },
  featureLabel: { fontSize: 15, fontWeight: '500', flex: 1 },
  ctaSection: { gap: 12 },
  signUpBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 16 },
  signUpBeeEmoji: { fontSize: 22 },
  signUpText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  signInBtn: { alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 16, borderWidth: 2 },
  signInText: { fontSize: 17, fontWeight: '600' },
});
