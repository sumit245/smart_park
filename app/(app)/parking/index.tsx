import React, { useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { MapMarker1Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getZones } from '../../../src/api/parking';
import { ParkingZone } from '../../../src/types';
import { Card } from '../../../src/components/ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../../src/utils/constants';

export default function ParkingZonesScreen() {
  const router = useRouter();

  const { data: zones, isLoading } = useQuery({
    queryKey: ['parking-zones'],
    queryFn: getZones,
  });

  function renderZone({ item }: { item: ParkingZone }) {
    return (
      <TouchableOpacity onPress={() => router.push(`/(app)/parking/${item.id}` as any)} activeOpacity={0.85}>
        <Card style={styles.zoneCard}>
          <View style={styles.zoneCode}>
            <Text style={styles.zoneCodeText}>{item.zone_code}</Text>
          </View>
          <View style={styles.zoneInfo}>
            <Text style={styles.zoneName}>{item.zone_name}</Text>
            {item.description && <Text style={styles.zoneDesc}>{item.description}</Text>}
            <Text style={styles.zoneSpaces}>{item.total_spaces} total spaces</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Card>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Parking</Text>
          <Text style={styles.subtitle}>Select a zone to reserve</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/(app)/parking/my-reservations')} style={styles.myResBtn}>
          <Text style={styles.myResBtnText}>My Reservations</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 60 }} color={COLORS.primary} size="large" />
      ) : (
        <FlatList
          data={zones ?? []}
          keyExtractor={(item) => item.id}
          renderItem={renderZone}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Lineicons icon={MapMarker1Outlined} size={56} color={COLORS.gray[300]} />
              <Text style={styles.emptyText}>No parking zones configured yet</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: SPACING.lg, paddingBottom: SPACING.md,
  },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black },
  subtitle: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginTop: 2 },
  myResBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary, borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.sm, paddingVertical: 6,
  },
  myResBtnText: { fontSize: FONT_SIZE.xs, color: COLORS.primary, fontWeight: '700' },
  list: { padding: SPACING.lg },
  zoneCard: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  zoneCode: {
    width: 52, height: 52, borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  zoneCodeText: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.white },
  zoneInfo: { flex: 1 },
  zoneName: { fontSize: FONT_SIZE.md, fontWeight: '700', color: COLORS.black },
  zoneDesc: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500], marginTop: 2 },
  zoneSpaces: { fontSize: FONT_SIZE.xs, color: COLORS.primary, fontWeight: '600', marginTop: 4 },
  arrow: { fontSize: 22, color: COLORS.gray[300] },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyText: { fontSize: FONT_SIZE.md, color: COLORS.gray[500] },
});
