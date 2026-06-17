import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import {
  Pencil1Outlined, Car2Outlined, Route1Outlined,
  MapMarker1Outlined, Gear1Outlined,
} from '@lineiconshq/free-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../../src/contexts/AuthContext';
import { uploadAvatar, updateProfile } from '../../../src/api/auth';
import { getUserRatings } from '../../../src/api/ratings';
import { Rating } from '../../../src/types';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Card } from '../../../src/components/ui/Card';
import { StarRating } from '../../../src/components/ui/StarRating';
import { Button } from '../../../src/components/ui/Button';
import { signOut } from '../../../src/api/auth';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { useQuery } from '@tanstack/react-query';
import { formatRelative } from '../../../src/utils/formatting';

export default function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { data: ratings } = useQuery({
    queryKey: ['ratings', user?.id],
    queryFn: () => getUserRatings(user!.id),
    enabled: !!user,
  });

  async function handleAvatarPick() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0] || !user) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadAvatar(user.id, result.assets[0].uri);
      await updateProfile(user.id, { profile_image_url: url });
      await refreshUser();
    } catch (e: any) {
      Alert.alert('Upload failed', e.message);
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSignOut() {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => { await signOut(); router.replace('/(auth)/login'); } },
    ]);
  }

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <Card style={styles.profileCard}>
          <TouchableOpacity onPress={handleAvatarPick} style={styles.avatarWrapper}>
            {uploadingAvatar ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : (
              <Avatar name={user.full_name} imageUrl={user.profile_image_url} size={80} />
            )}
            <View style={styles.editBadge}><Lineicons icon={Pencil1Outlined} size={12} color="#fff" /></View>
          </TouchableOpacity>
          <Text style={styles.userName}>{user.full_name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
          <View style={styles.ratingRow}>
            <StarRating value={Math.round(user.avg_rating)} size={18} readonly />
            <Text style={styles.ratingNum}>{user.avg_rating.toFixed(1)}</Text>
          </View>
        </Card>

        <View style={styles.menu}>
          <MenuRow icon={<Lineicons icon={Car2Outlined} size={22} color={COLORS.primary} />} label="My Cars" onPress={() => router.push('/(app)/profile/cars')} />
          <MenuRow icon={<Lineicons icon={Route1Outlined} size={22} color={COLORS.primary} />} label="My Trips" onPress={() => router.push('/(app)/carpool/my-trips')} />
          <MenuRow icon={<Lineicons icon={MapMarker1Outlined} size={22} color={COLORS.primary} />} label="My Reservations" onPress={() => router.push('/(app)/parking/my-reservations')} />
          <MenuRow icon={<Lineicons icon={Gear1Outlined} size={22} color={COLORS.primary} />} label="Settings" onPress={() => router.push('/(app)/profile/settings')} />
        </View>

        {ratings && ratings.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Recent Ratings</Text>
            {ratings.slice(0, 5).map((r: Rating) => (
              <Card key={r.id} style={styles.ratingCard}>
                <View style={styles.ratingCardRow}>
                  <Avatar name={(r.rater as any)?.full_name ?? '?'} imageUrl={(r.rater as any)?.profile_image_url} size={36} />
                  <View style={styles.ratingCardInfo}>
                    <Text style={styles.raterName}>{(r.rater as any)?.full_name ?? 'Anonymous'}</Text>
                    <Text style={styles.ratingTime}>{formatRelative(r.created_at)}</Text>
                  </View>
                  <StarRating value={r.score} size={14} readonly />
                </View>
                {r.review_text && <Text style={styles.reviewText}>{r.review_text}</Text>}
              </Card>
            ))}
          </View>
        )}

        <Button label="Sign out" variant="outline" onPress={handleSignOut} fullWidth style={styles.signOutBtn} textStyle={{ color: COLORS.danger }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuRow({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.menuRow}>
        <View style={styles.menuIcon}>{icon}</View>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuArrow}>›</Text>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black, marginBottom: SPACING.lg },
  profileCard: { alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.lg, padding: SPACING.xl },
  avatarWrapper: { position: 'relative', marginBottom: SPACING.xs },
  editBadge: {
    position: 'absolute', bottom: 0, right: -4,
    backgroundColor: COLORS.primary, width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  userName: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.black },
  userEmail: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  ratingNum: { fontSize: FONT_SIZE.md, fontWeight: '700', color: COLORS.gray[700] },
  menu: { gap: SPACING.xs, marginBottom: SPACING.lg },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.md },
  menuIcon: { width: 28, alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.black },
  menuArrow: { fontSize: 20, color: COLORS.gray[300] },
  sectionTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.black, marginBottom: SPACING.sm },
  ratingCard: { marginBottom: SPACING.xs },
  ratingCardRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  ratingCardInfo: { flex: 1 },
  raterName: { fontSize: FONT_SIZE.sm, fontWeight: '600', color: COLORS.black },
  ratingTime: { fontSize: FONT_SIZE.xs, color: COLORS.gray[400] },
  reviewText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[600], marginTop: SPACING.xs, fontStyle: 'italic' },
  signOutBtn: { marginTop: SPACING.xl, borderColor: COLORS.danger },
});
