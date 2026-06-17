import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { CheckCircle1Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { reserveSpace } from '../../../src/api/parking';
import { useRealtimeZoneSpaces } from '../../../src/hooks/useRealtimeSpaces';
import { ParkingSpace, ParkingReservation } from '../../../src/types';
import { SpaceGrid } from '../../../src/components/SpaceGrid';
import { Button } from '../../../src/components/ui/Button';
import { Input } from '../../../src/components/ui/Input';
import { Card } from '../../../src/components/ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../../src/utils/constants';
import { formatDateRange } from '../../../src/utils/formatting';

export default function ZoneSpacesScreen() {
  const { zoneId } = useLocalSearchParams<{ zoneId: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const { zone, spaces, loading } = useRealtimeZoneSpaces(zoneId);

  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [reserveFrom, setReserveFrom] = useState('');
  const [reserveUntil, setReserveUntil] = useState('');
  const [reserving, setReserving] = useState(false);
  const [confirmation, setConfirmation] = useState<ParkingReservation | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const available = spaces.filter((s) => s.status === 'available').length;
  const reserved = spaces.filter((s) => s.status === 'reserved').length;
  const occupied = spaces.filter((s) => s.status === 'occupied').length;

  function handleSpaceSelect(space: ParkingSpace) {
    setSelectedSpace(space);
    setModalVisible(true);
  }

  async function handleReserve() {
    if (!selectedSpace || !user) return;
    if (!reserveFrom || !reserveUntil) { Alert.alert('Error', 'Enter both from and until times'); return; }

    setReserving(true);
    try {
      const res = await reserveSpace(
        user.id,
        selectedSpace.id,
        new Date(reserveFrom).toISOString(),
        new Date(reserveUntil).toISOString(),
      );
      setModalVisible(false);
      setSelectedSpace(null);
      setConfirmation(res);
    } catch (e: any) {
      Alert.alert('Could not reserve', e.message);
    } finally {
      setReserving(false);
    }
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={COLORS.primary} size="large" />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{zone?.zone_name ?? 'Parking Zone'}</Text>
        {zone?.description && <Text style={styles.desc}>{zone.description}</Text>}

        <View style={styles.statsRow}>
          <StatChip label="Available" count={available} color={COLORS.spaceAvailable} />
          <StatChip label="Reserved" count={reserved} color={COLORS.spaceReserved} />
          <StatChip label="Occupied" count={occupied} color={COLORS.spaceOccupied} />
        </View>

        <Text style={styles.hint}>Tap a green space to reserve it</Text>
        <SpaceGrid spaces={spaces} onSpacePress={handleSpaceSelect} selectedSpaceId={selectedSpace?.id} />

        {confirmation && (
          <Card style={styles.confirmCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Lineicons icon={CheckCircle1Outlined} size={22} color={COLORS.primary} />
              <Text style={styles.confirmTitle}>Reserved!</Text>
            </View>
            <Text style={styles.confirmSpace}>Space {(confirmation.space as any)?.space_number}</Text>
            <Text style={styles.confirmTime}>{formatDateRange(confirmation.reserved_from, confirmation.reserved_until)}</Text>
            <Text style={styles.qrCode}>QR: {confirmation.qr_code}</Text>
            <Button label="Done" onPress={() => { setConfirmation(null); router.back(); }} style={{ marginTop: SPACING.sm }} />
          </Card>
        )}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Reserve Space {selectedSpace?.space_number}</Text>
            <Text style={styles.modalSubtitle}>{zone?.zone_name}</Text>
            <Input
              label="From (YYYY-MM-DDTHH:MM)"
              value={reserveFrom}
              onChangeText={setReserveFrom}
              placeholder="2026-06-17T08:00"
              autoCapitalize="none"
            />
            <Input
              label="Until (YYYY-MM-DDTHH:MM)"
              value={reserveUntil}
              onChangeText={setReserveUntil}
              placeholder="2026-06-17T18:00"
              autoCapitalize="none"
            />
            <View style={styles.modalActions}>
              <Button label="Cancel" variant="ghost" onPress={() => setModalVisible(false)} style={styles.modalBtn} />
              <Button label="Confirm" onPress={handleReserve} loading={reserving} style={styles.modalBtn} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function StatChip({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <View style={[styles.statChip, { borderColor: color }]}>
      <Text style={[styles.statCount, { color }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { marginBottom: SPACING.sm },
  backText: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600' },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black, marginBottom: 4 },
  desc: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginBottom: SPACING.md },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statChip: { flex: 1, borderWidth: 1.5, borderRadius: BORDER_RADIUS.md, padding: SPACING.sm, alignItems: 'center' },
  statCount: { fontSize: FONT_SIZE.xl, fontWeight: '800' },
  statLabel: { fontSize: FONT_SIZE.xs, color: COLORS.gray[600] },
  hint: { fontSize: FONT_SIZE.xs, color: COLORS.gray[400], marginBottom: SPACING.sm },
  confirmCard: { marginTop: SPACING.xl, alignItems: 'center', backgroundColor: COLORS.primaryLight },
  confirmTitle: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.primaryDark },
  confirmSpace: { fontSize: FONT_SIZE.xxxl, fontWeight: '800', color: COLORS.primary },
  confirmTime: { fontSize: FONT_SIZE.sm, color: COLORS.gray[600] },
  qrCode: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500], fontFamily: 'monospace', marginTop: SPACING.xs },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl, borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl, gap: SPACING.xs,
  },
  modalTitle: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.black },
  modalSubtitle: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginBottom: SPACING.sm },
  modalActions: { flexDirection: 'row', gap: SPACING.md },
  modalBtn: { flex: 1 },
});
