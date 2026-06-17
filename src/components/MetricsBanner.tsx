import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { UserMetrics, User } from '../types';
import { Card } from './ui/Card';
import { StarRating } from './ui/StarRating';
import { COLORS, SPACING, FONT_SIZE } from '../utils/constants';
import { formatCO2 } from '../utils/formatting';

interface MetricsBannerProps {
  user: User;
  metrics: UserMetrics | null;
}

export function MetricsBanner({ user, metrics }: MetricsBannerProps) {
  const totalTrips = (metrics?.total_trips_as_driver ?? 0) + (metrics?.total_trips_as_passenger ?? 0);

  return (
    <Card style={styles.card}>
      <Text style={styles.greeting}>Hello, {user.full_name.split(' ')[0]}</Text>
      <View style={styles.stats}>
        <MetricItem label="Trips" value={String(totalTrips)} />
        <MetricItem label="Parkings" value={String(metrics?.total_parkings ?? 0)} />
        <MetricItem label="CO₂ Saved" value={formatCO2(metrics?.co2_saved_kg ?? 0)} />
        <View style={styles.ratingItem}>
          <Text style={styles.metricValue}>{user.avg_rating.toFixed(1)}</Text>
          <StarRating value={Math.round(user.avg_rating)} size={14} readonly />
          <Text style={styles.metricLabel}>Rating</Text>
        </View>
      </View>
    </Card>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricItem}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.primary, marginBottom: SPACING.lg },
  greeting: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.white, marginBottom: SPACING.md },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  metricItem: { alignItems: 'center' },
  ratingItem: { alignItems: 'center' },
  metricValue: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.white },
  metricLabel: { fontSize: FONT_SIZE.xs, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
});
