import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Car2Outlined, Search1Outlined, MapMarker1Outlined } from '@lineiconshq/free-icons';
import { useAuth } from '../../../src/contexts/AuthContext';
import { MetricsBanner } from '../../../src/components/MetricsBanner';
import { TripCard } from '../../../src/components/TripCard';
import { Card } from '../../../src/components/ui/Card';
import { Badge, statusToBadgeVariant } from '../../../src/components/ui/Badge';
import { getUserMetrics } from '../../../src/api/ratings';
import { getMyTrips } from '../../../src/api/carpool';
import { getActiveReservation } from '../../../src/api/parking';
import { UserMetrics, CarpoolTrip, ParkingReservation } from '../../../src/types';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { formatDateRange } from '../../../src/utils/formatting';

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<UserMetrics | null>(null);
  const [todayTrip, setTodayTrip] = useState<CarpoolTrip | null>(null);
  const [activeReservation, setActiveReservation] = useState<ParkingReservation | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    if (!user) return;
    const [m, trips, reservation] = await Promise.allSettled([
      getUserMetrics(user.id),
      getMyTrips(user.id),
      getActiveReservation(user.id),
    ]);
    if (m.status === 'fulfilled') setMetrics(m.value);
    if (trips.status === 'fulfilled') {
      const now = new Date();
      const upcoming = [...trips.value.driving, ...trips.value.riding]
        .filter((t) => new Date(t.departure_time) > now && t.status !== 'cancelled')
        .sort((a, b) => new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime());
      setTodayTrip(upcoming[0] ?? null);
    }
    if (reservation.status === 'fulfilled') setActiveReservation(reservation.value);
  }

  useEffect(() => { load(); }, [user]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (!user) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        <MetricsBanner user={user} metrics={metrics} />

        <Text style={styles.sectionTitle}>Today's Carpool</Text>
        {todayTrip ? (
          <TripCard trip={todayTrip} />
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>No upcoming carpool trips</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/carpool/index')}>
              <Text style={styles.emptyAction}>Browse rides →</Text>
            </TouchableOpacity>
          </Card>
        )}

        <Text style={styles.sectionTitle}>Active Parking</Text>
        {activeReservation ? (
          <Card style={styles.reservationCard}>
            <View style={styles.reservationRow}>
              <View>
                <Text style={styles.spaceNumber}>
                  {(activeReservation.space as any)?.space_number ?? 'Space'}
                </Text>
                <Text style={styles.zoneName}>
                  {(activeReservation.space as any)?.zone?.zone_name ?? ''}
                </Text>
                <Text style={styles.reservationTime}>
                  {formatDateRange(activeReservation.reserved_from, activeReservation.reserved_until)}
                </Text>
              </View>
              <Badge label={activeReservation.status} variant={statusToBadgeVariant(activeReservation.status)} />
            </View>
            {activeReservation.qr_code && (
              <Text style={styles.qrHint}>QR: {activeReservation.qr_code}</Text>
            )}
          </Card>
        ) : (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>No active parking reservation</Text>
            <TouchableOpacity onPress={() => router.push('/(app)/parking/index')}>
              <Text style={styles.emptyAction}>Reserve a space →</Text>
            </TouchableOpacity>
          </Card>
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/(app)/carpool/create')}>
            <Lineicons icon={Car2Outlined} size={32} color={COLORS.primary} />
            <Text style={styles.quickLabel}>Offer a Ride</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/(app)/carpool/index')}>
            <Lineicons icon={Search1Outlined} size={32} color={COLORS.primary} />
            <Text style={styles.quickLabel}>Find a Ride</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickBtn} onPress={() => router.push('/(app)/parking/index')}>
            <Lineicons icon={MapMarker1Outlined} size={32} color={COLORS.primary} />
            <Text style={styles.quickLabel}>Park</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  scroll: { flex: 1 },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.black, marginBottom: SPACING.sm, marginTop: SPACING.xs },
  emptyCard: { alignItems: 'center', gap: SPACING.xs, paddingVertical: SPACING.lg },
  emptyText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  emptyAction: { fontSize: FONT_SIZE.sm, color: COLORS.primary, fontWeight: '600' },
  reservationCard: { gap: SPACING.xs },
  reservationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  spaceNumber: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.primary },
  zoneName: { fontSize: FONT_SIZE.sm, color: COLORS.gray[600] },
  reservationTime: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500], marginTop: 2 },
  qrHint: { fontSize: FONT_SIZE.xs, color: COLORS.gray[400], fontFamily: 'monospace' },
  quickActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg },
  quickBtn: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 12,
    padding: SPACING.md, alignItems: 'center', gap: SPACING.xs,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  quickLabel: { fontSize: FONT_SIZE.xs, fontWeight: '600', color: COLORS.gray[700], textAlign: 'center' },
});
