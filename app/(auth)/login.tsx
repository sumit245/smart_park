import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signIn } from '../../src/api/auth';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../src/utils/constants';
import { isValidEmail, isValidPassword } from '../../src/utils/validation';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!isValidEmail(email)) { setError('Enter a valid email address'); return; }
    if (!isValidPassword(password)) { setError('Password must be at least 8 characters'); return; }
    setError('');
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      router.replace('/(app)/dashboard');
    } catch (e: any) {
      setError(e.message ?? 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SP</Text>
          </View>
          <Text style={styles.appName}>Smart Park & Share</Text>
          <Text style={styles.tagline}>Smarter commutes. Smarter parking.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.heading}>Sign in</Text>
          {error ? <Text style={styles.errorBanner}>{error}</Text> : null}
          <Input
            label="Work email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="you@company.com"
          />
          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="••••••••"
            rightIcon={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            }
          />
          <Button label="Sign in" onPress={handleLogin} loading={loading} fullWidth size="lg" />
          <TouchableOpacity style={styles.link} onPress={() => router.push('/(auth)/signup')}>
            <Text style={styles.linkText}>No account? <Text style={styles.linkBold}>Create one →</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: COLORS.white, padding: SPACING.xl },
  hero: { alignItems: 'center', marginTop: SPACING.xxl, marginBottom: SPACING.xxl },
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  logoText: { fontSize: 32, fontWeight: '800', color: COLORS.white },
  appName: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black, marginBottom: 4 },
  tagline: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  form: { gap: SPACING.xs },
  heading: { fontSize: FONT_SIZE.xxl, fontWeight: '700', color: COLORS.black, marginBottom: SPACING.md },
  errorBanner: {
    backgroundColor: '#FEE2E2', color: COLORS.danger,
    borderRadius: BORDER_RADIUS.sm, padding: SPACING.sm,
    fontSize: FONT_SIZE.sm, marginBottom: SPACING.sm,
  },
  showHide: { fontSize: FONT_SIZE.sm, color: COLORS.primary, fontWeight: '600' },
  link: { alignItems: 'center', marginTop: SPACING.md },
  linkText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  linkBold: { color: COLORS.primary, fontWeight: '700' },
});
