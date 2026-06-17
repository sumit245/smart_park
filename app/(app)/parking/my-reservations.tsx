import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { MapMarker1Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../src/contexts/AuthContext';
import { getMyReservations, cancelReservation } from '../../../src/api/parking';
import { ParkingReservation } from '../../../src/types';
import { Card } from '../../../src/components/ui/Card';
import { Badge, statusToBadgeVariant } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { formatDateRange } from '../../../src/utils/formatting';

export default function MyReservationsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: reservations, isLoading } = useQuery({
    queryKey: ['my-reservations', user?.id],
    queryFn: () => getMyReservations(user!.id),
    enabled: !!user,
  });

  async function handleCancel(reservation: ParkingReservation) {
    Alert.alert('Cancel Reservation', 'Cancel this parking reservation?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          await cancelReservation(reservation.id);
          queryClient.invalidateQueries({ queryKey: ['my-reservations'] });
        },
      },
    ]);
  }

  function renderReservation({ item }: { item: ParkingReservation }) {
    const space = item.space as any;
    return (
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.spaceLabel}>
            <Text style={styles.spaceCode}>{space?.space_number ?? '–'}</Text>
          </View>
          <View style={styles.info}>
            <Text style={styles.zoneName}>{space?.zone?.zone_name ?? ''}</Text>
            <Text style={styles.time}>{formatDateRange(item.reserved_from, item.reserved_until)}</Text>
            {item.qr_code && <Text style={styles.qr}>{item.qr_code}</Text>}
          </View>
          <Badge label={item.status} variant={statusToBadgeVariant(item.status)} />
        </View>
        {item.status === 'active' && (
          <Button label="Cancel" variant="danger" size="sm" onPress={() => handleCancel(item)} style={styles.cancelBtn} />
        )}
      </Card>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Reservations</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 60 }} color={COLORS.primary} size="large" />
      ) : (
        <FlatList
          data={reservations ?? []}
          keyExtractor={(item) => item.id}
          renderItem={renderReservation}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Lineicons icon={MapMarker1Outlined} size={56} color={COLORS.gray[300]} />
              <Text style={styles.emptyText}>No reservations yet</Text>
              <Button label="Reserve a Space" onPress={() => router.push('/(app)/parking/index')} style={{ marginTop: SPACING.md }} />
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  header: { padding: SPACING.lg, paddingBottom: SPACING.md },
  back: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600', marginBottom: SPACING.sm },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black },
  list: { padding: SPACING.lg },
  card: { marginBottom: SPACING.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  spaceLabel: {
    width: 48, height: 48, borderRadius: 10,
    backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  spaceCode: { fontSize: FONT_SIZE.md, fontWeight: '800', color: COLORS.primary },
  info: { flex: 1 },
  zoneName: { fontSize: FONT_SIZE.sm, fontWeight: '700', color: COLORS.black },
  time: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500], marginTop: 2 },
  qr: { fontSize: 10, color: COLORS.gray[400], fontFamily: 'monospace', marginTop: 2 },
  cancelBtn: { marginTop: SPACING.sm, alignSelf: 'flex-end' },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.xs },
  emptyText: { fontSize: FONT_SIZE.md, color: COLORS.gray[500] },
});
