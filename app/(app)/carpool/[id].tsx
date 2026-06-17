import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { MapMarker1Outlined, HourglassOutlined, CheckOutlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { getTripById, requestSeat, updatePassengerStatus, cancelTrip } from '../../../src/api/carpool';
import { submitRating, hasRatedTrip } from '../../../src/api/ratings';
import { CarpoolTrip, CarpoolPassenger } from '../../../src/types';
import { Card } from '../../../src/components/ui/Card';
import { Avatar } from '../../../src/components/ui/Avatar';
import { Badge, statusToBadgeVariant } from '../../../src/components/ui/Badge';
import { Button } from '../../../src/components/ui/Button';
import { StarRating } from '../../../src/components/ui/StarRating';
import { RatingModal } from '../../../src/components/RatingModal';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { formatDate } from '../../../src/utils/formatting';
import { subscribeToTripPassengers, unsubscribe } from '../../../src/api/realtime';

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState<CarpoolTrip | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [ratingVisible, setRatingVisible] = useState(false);
  const [ratingTarget, setRatingTarget] = useState<any>(null);

  async function loadTrip() {
    try {
      const t = await getTripById(id);
      setTrip(t);
    } catch {
      Alert.alert('Error', 'Could not load trip');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTrip();
    const channel = subscribeToTripPassengers(id, () => loadTrip());
    return () => unsubscribe(channel);
  }, [id]);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={COLORS.primary} size="large" />;
  if (!trip) return null;

  const isDriver = user?.id === trip.driver_id;
  const myPassengerRecord = trip.passengers?.find((p) => p.passenger_id === user?.id);
  const isPassenger = !!myPassengerRecord;
  const isCompleted = trip.status === 'completed';

  async function handleRequestSeat() {
    if (!user) return;
    setActionLoading(true);
    try {
      await requestSeat(trip!.id, user.id);
      await loadTrip();
      Alert.alert('Request sent', 'The driver will confirm your seat.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleConfirmPassenger(passenger: CarpoolPassenger) {
    setActionLoading(true);
    try {
      await updatePassengerStatus(passenger.passenger_id, trip!.id, 'confirmed');
      await loadTrip();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleCancelTrip() {
    Alert.alert('Cancel Trip', 'Are you sure?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, cancel',
        style: 'destructive',
        onPress: async () => {
          await cancelTrip(trip!.id);
          router.back();
        },
      },
    ]);
  }

  async function handleRate(score: number, reviewText: string) {
    if (!user || !ratingTarget) return;
    await submitRating(user.id, ratingTarget.id, trip!.id, score, reviewText);
    setRatingVisible(false);
    Alert.alert('Thanks!', 'Your rating has been submitted.');
  }

  function openRatingFor(targetUser: any) {
    setRatingTarget(targetUser);
    setRatingVisible(true);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.routeHeader}>
          <Text style={styles.routeText}>{trip.departure_city} → {trip.destination_city}</Text>
          <Badge label={trip.status.replace('_', ' ')} variant={statusToBadgeVariant(trip.status)} />
        </View>
        <Text style={styles.departureTime}>{formatDate(trip.departure_time)}</Text>

        {trip.driver && (
          <Card style={styles.section}>
            <Text style={styles.sectionLabel}>Driver</Text>
            <View style={styles.personRow}>
              <Avatar name={trip.driver.full_name} imageUrl={trip.driver.profile_image_url} size={44} />
              <View style={styles.personInfo}>
                <Text style={styles.personName}>{trip.driver.full_name}</Text>
                <StarRating value={Math.round(trip.driver.avg_rating)} size={14} readonly />
                <Text style={styles.ratingNum}>{trip.driver.avg_rating.toFixed(1)} avg rating</Text>
              </View>
              {isCompleted && !isDriver && (
                <Button label="Rate" variant="outline" size="sm" onPress={() => openRatingFor(trip.driver)} />
              )}
            </View>
          </Card>
        )}

        {trip.car && (
          <Card style={styles.section}>
            <Text style={styles.sectionLabel}>Vehicle</Text>
            <Text style={styles.carName}>{trip.car.year} {trip.car.make} {trip.car.model}</Text>
            <Text style={styles.carDetail}>{trip.car.color} · {trip.car.seats} seats · {trip.car.license_plate}</Text>
          </Card>
        )}

        <Card style={styles.section}>
          <Text style={styles.sectionLabel}>Seats available: {trip.available_seats}</Text>
          {trip.notes ? <Text style={styles.notes}>{trip.notes}</Text> : null}
        </Card>

        {trip.passengers && trip.passengers.length > 0 && (
          <Card style={styles.section}>
            <Text style={styles.sectionLabel}>Passengers ({trip.passengers.length})</Text>
            {trip.passengers.map((p) => (
              <View key={p.id} style={styles.passengerRow}>
                <Avatar name={p.passenger?.full_name ?? '?'} imageUrl={p.passenger?.profile_image_url} size={36} />
                <View style={styles.passengerInfo}>
                  <Text style={styles.personName}>{p.passenger?.full_name}</Text>
                  {p.pickup_location ? (
                    <View style={styles.pickupRow}>
                      <Lineicons icon={MapMarker1Outlined} size={13} color={COLORS.gray[500]} />
                      <Text style={styles.pickup}>{p.pickup_location}</Text>
                    </View>
                  ) : null}
                </View>
                <Badge label={p.status} variant={statusToBadgeVariant(p.status)} />
                {isDriver && p.status === 'pending' && (
                  <Button label="OK" variant="primary" size="sm" onPress={() => handleConfirmPassenger(p)} loading={actionLoading} />
                )}
                {isCompleted && isDriver && p.passenger && (
                  <Button label="Rate" variant="outline" size="sm" onPress={() => openRatingFor(p.passenger)} />
                )}
              </View>
            ))}
          </Card>
        )}

        {!isDriver && !isPassenger && trip.status === 'open' && trip.available_seats > 0 && (
          <Button label="Request a Seat" onPress={handleRequestSeat} loading={actionLoading} fullWidth size="lg" style={{ marginTop: SPACING.md }} />
        )}
        {isDriver && trip.status !== 'cancelled' && trip.status !== 'completed' && (
          <Button label="Cancel Trip" variant="danger" onPress={handleCancelTrip} fullWidth style={{ marginTop: SPACING.md }} />
        )}
        {isPassenger && myPassengerRecord?.status === 'pending' && (
          <Card style={[styles.section, { backgroundColor: '#FEF9C3' }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Lineicons icon={HourglassOutlined} size={16} color="#854D0E" />
              <Text style={{ color: '#854D0E', fontSize: FONT_SIZE.sm }}>
                Waiting for driver confirmation
              </Text>
            </View>
          </Card>
        )}
      </ScrollView>

      {ratingTarget && (
        <RatingModal
          visible={ratingVisible}
          ratee={ratingTarget}
          tripId={trip.id}
          onSubmit={handleRate}
          onDismiss={() => setRatingVisible(false)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { marginBottom: SPACING.md },
  backText: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600' },
  routeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  routeText: { fontSize: FONT_SIZE.xl, fontWeight: '800', color: COLORS.black, flex: 1, marginRight: SPACING.sm },
  departureTime: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginBottom: SPACING.lg },
  section: { marginBottom: SPACING.sm },
  sectionLabel: { fontSize: FONT_SIZE.sm, fontWeight: '700', color: COLORS.gray[500], marginBottom: SPACING.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  personRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  personInfo: { flex: 1 },
  personName: { fontSize: FONT_SIZE.md, fontWeight: '700', color: COLORS.black },
  ratingNum: { fontSize: FONT_SIZE.xs, color: COLORS.gray[400], marginTop: 2 },
  carName: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.black },
  carDetail: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginTop: 2 },
  notes: { fontSize: FONT_SIZE.sm, color: COLORS.gray[600], fontStyle: 'italic' },
  passengerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  passengerInfo: { flex: 1 },
  pickupRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pickup: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500] },
});
