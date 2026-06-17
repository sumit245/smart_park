import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { updateProfile } from '../../../src/api/auth';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { isValidPhone } from '../../../src/utils/validation';

export default function SettingsScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (phone && !isValidPhone(phone)) { Alert.alert('Invalid phone number'); return; }
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.id, { phone: phone.trim() || null });
      await refreshUser();
      Alert.alert('Saved', 'Profile updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>

        <Text style={styles.sectionLabel}>Contact</Text>
        <Input
          label="Phone number (optional)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+1 555 000 0000"
        />
        <Button label="Save Changes" onPress={handleSave} loading={saving} fullWidth />

        <Text style={[styles.sectionLabel, { marginTop: SPACING.xl }]}>Account</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Email</Text>
          <Text style={styles.infoValue}>{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Role</Text>
          <Text style={styles.infoValue}>{user?.role}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Member since</Text>
          <Text style={styles.infoValue}>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '–'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600', marginBottom: SPACING.lg },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black, marginBottom: SPACING.xl },
  sectionLabel: { fontSize: FONT_SIZE.sm, fontWeight: '700', color: COLORS.gray[500], textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: SPACING.md },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100] },
  infoLabel: { fontSize: FONT_SIZE.md, color: COLORS.gray[600] },
  infoValue: { fontSize: FONT_SIZE.md, color: COLORS.black, fontWeight: '600' },
});
