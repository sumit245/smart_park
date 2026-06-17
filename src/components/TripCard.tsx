import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { CarpoolTrip } from '../types';
import { Card } from './ui/Card';
import { Avatar } from './ui/Avatar';
import { Badge, statusToBadgeVariant } from './ui/Badge';
import { StarRating } from './ui/StarRating';
import { COLORS, SPACING, FONT_SIZE } from '../utils/constants';
import { formatDate, formatTime } from '../utils/formatting';

interface TripCardProps {
  trip: CarpoolTrip;
  onPress?: () => void;
}

export function TripCard({ trip, onPress }: TripCardProps) {
  const router = useRouter();

  function handlePress() {
    if (onPress) {
      onPress();
    } else {
      router.push(`/(app)/carpool/${trip.id}` as any);
    }
  }

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.85}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.route}>
            <Text style={styles.city}>{trip.departure_city}</Text>
            <Text style={styles.arrow}>→</Text>
            <Text style={styles.city}>{trip.destination_city}</Text>
          </View>
          <Badge label={trip.status.replace('_', ' ')} variant={statusToBadgeVariant(trip.status)} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.time}>{formatDate(trip.departure_time)}</Text>
          <Text style={styles.duration}>
            ~{formatTime(trip.estimated_arrival)}
          </Text>
        </View>

        <View style={styles.footer}>
          {trip.driver && (
            <View style={styles.driver}>
              <Avatar name={trip.driver.full_name} imageUrl={trip.driver.profile_image_url} size={32} />
              <View style={styles.driverInfo}>
                <Text style={styles.driverName}>{trip.driver.full_name}</Text>
                <StarRating value={trip.driver.avg_rating} size={12} readonly />
              </View>
            </View>
          )}
          <View style={styles.seats}>
            <Text style={styles.seatsCount}>{trip.available_seats}</Text>
            <Text style={styles.seatsLabel}>seats left</Text>
          </View>
        </View>

        {trip.car && (
          <Text style={styles.car}>
            {trip.car.color} {trip.car.year} {trip.car.make} {trip.car.model}
          </Text>
        )}
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  route: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs },
  city: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.black },
  arrow: { fontSize: FONT_SIZE.md, color: COLORS.gray[400] },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.md },
  time: { fontSize: FONT_SIZE.sm, color: COLORS.gray[600] },
  duration: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  driver: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  driverInfo: { gap: 2 },
  driverName: { fontSize: FONT_SIZE.sm, fontWeight: '600', color: COLORS.gray[800] },
  seats: { alignItems: 'center' },
  seatsCount: { fontSize: FONT_SIZE.xl, fontWeight: '800', color: COLORS.primary },
  seatsLabel: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500] },
  car: { fontSize: FONT_SIZE.xs, color: COLORS.gray[400], marginTop: SPACING.xs },
});
