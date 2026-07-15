import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/lib/auth';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { login, isLoading } = useAuth();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: Platform.OS === 'web' ? 60 : insets.top + 20,
          paddingBottom: Platform.OS === 'web' ? 40 : insets.bottom + 20,
        },
      ]}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <View style={[styles.beeBubble, { backgroundColor: colors.accent + '25' }]}>
          <Text style={styles.beeEmoji}>🐝</Text>
        </View>
        <Text style={[styles.appName, { color: colors.foreground }]}>Arabee</Text>
        <Text style={[styles.tagline, { color: colors.primary }]}>Arabic + Bee = Arabee</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Learn Arabic the fun way — bite-sized lessons,{'\n'}streaks, and a friendly bee to guide you.
        </Text>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <FeatureRow emoji="🔤" label="All 28 Arabic letters" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="📖" label="100+ vocabulary words" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="🔥" label="Daily streaks & XP rewards" bg={colors.secondary} fg={colors.foreground} />
        <FeatureRow emoji="🏆" label="Achievements & unit milestones" bg={colors.secondary} fg={colors.foreground} />
      </View>

      {/* CTA */}
      <View style={styles.ctaSection}>
        <Pressable
          onPress={login}
          disabled={isLoading}
          style={({ pressed }) => [
            styles.signInBtn,
            { backgroundColor: colors.primary, opacity: pressed || isLoading ? 0.8 : 1 },
          ]}
        >
          <Text style={styles.signInBeeEmoji}>🐝</Text>
          <Text style={styles.signInText}>
            {isLoading ? 'Signing in...' : 'Sign In to Continue'}
          </Text>
        </Pressable>
        <Text style={[styles.footerNote, { color: colors.mutedForeground }]}>
          Your streak and progress are saved to your account
        </Text>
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
  beeBubble: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  beeEmoji: { fontSize: 62 },
  appName: { fontSize: 44, fontWeight: '800', letterSpacing: -1 },
  tagline: { fontSize: 14, fontWeight: '600', letterSpacing: 0.3 },
  subtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 6 },
  features: { gap: 10 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 14,
  },
  featureEmoji: { fontSize: 22 },
  featureLabel: { fontSize: 15, fontWeight: '500', flex: 1 },
  ctaSection: { gap: 12, alignItems: 'center' },
  signInBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 18,
    borderRadius: 16,
  },
  signInBeeEmoji: { fontSize: 22 },
  signInText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  footerNote: { fontSize: 12, textAlign: 'center' },
});
