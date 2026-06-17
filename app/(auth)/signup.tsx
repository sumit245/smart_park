import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Envelope1Outlined } from '@lineiconshq/free-icons';
import { useRouter } from 'expo-router';
import { signUp } from '../../src/api/auth';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../src/utils/constants';
import { isValidEmail, isValidPassword } from '../../src/utils/validation';

export default function SignUpScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  async function handleSignUp() {
    if (fullName.trim().length < 2) { setError('Enter your full name'); return; }
    if (!isValidEmail(email)) { setError('Enter a valid email address'); return; }
    if (!isValidPassword(password)) { setError('Password must be at least 8 characters'); return; }
    setError('');
    setLoading(true);
    try {
      await signUp(email.trim().toLowerCase(), password, fullName.trim());
      setSuccess(true);
    } catch (e: any) {
      setError(e.message ?? 'Sign-up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <View style={styles.successContainer}>
        <Lineicons icon={Envelope1Outlined} size={64} color={COLORS.primary} />
        <Text style={styles.successTitle}>Check your email</Text>
        <Text style={styles.successText}>
          We sent a confirmation link to {email}. Click it to activate your account.
        </Text>
        <Button label="Back to Sign in" onPress={() => router.replace('/(auth)/login')} fullWidth />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>Create account</Text>
        <Text style={styles.subheading}>Join your colleagues on Smart Park & Share</Text>

        {error ? <Text style={styles.errorBanner}>{error}</Text> : null}

        <Input
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
          placeholder="Jane Smith"
        />
        <Input
          label="Work email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@company.com"
        />
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          placeholder="At least 8 characters"
          rightIcon={
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text style={styles.showHide}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          }
        />
        <Button label="Create account" onPress={handleSignUp} loading={loading} fullWidth size="lg" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: COLORS.white, padding: SPACING.xl },
  back: { marginBottom: SPACING.xl },
  backText: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600' },
  heading: { fontSize: FONT_SIZE.xxxl, fontWeight: '800', color: COLORS.black, marginBottom: SPACING.xs },
  subheading: { fontSize: FONT_SIZE.md, color: COLORS.gray[500], marginBottom: SPACING.xl },
  errorBanner: {
    backgroundColor: '#FEE2E2', color: COLORS.danger,
    borderRadius: BORDER_RADIUS.sm, padding: SPACING.sm,
    fontSize: FONT_SIZE.sm, marginBottom: SPACING.sm,
  },
  showHide: { fontSize: FONT_SIZE.sm, color: COLORS.primary, fontWeight: '600' },
  successContainer: {
    flex: 1, backgroundColor: COLORS.white, alignItems: 'center',
    justifyContent: 'center', padding: SPACING.xl, gap: SPACING.md,
  },
  successTitle: { fontSize: FONT_SIZE.xxl, fontWeight: '700', color: COLORS.black },
  successText: { fontSize: FONT_SIZE.md, color: COLORS.gray[600], textAlign: 'center' },
});
