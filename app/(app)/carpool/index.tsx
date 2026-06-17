import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Car2Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { getOpenTrips } from '../../../src/api/carpool';
import { getCities } from '../../../src/api/locations';
import { TripCard } from '../../../src/components/TripCard';
import { Button } from '../../../src/components/ui/Button';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { CarpoolTrip, City } from '../../../src/types';

export default function CarpoolBrowseScreen() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<City | null>(null);

  const { data: cities } = useQuery({
    queryKey: ['cities'],
    queryFn: getCities,
    staleTime: 5 * 60 * 1000,
  });

  const { data: trips, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['open-trips', selectedCity?.name],
    queryFn: () => getOpenTrips(selectedCity ? { departure_city: selectedCity.name } : undefined),
  });

  const renderTrip = useCallback(({ item }: { item: CarpoolTrip }) => <TripCard trip={item} />, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Find a Ride</Text>
          <Text style={styles.subtitle}>Available carpools for today</Text>
        </View>
        <Button label="My Trips" variant="outline" size="sm" onPress={() => router.push('/(app)/carpool/my-trips')} />
      </View>

      {/* City filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsContent}
      >
        <TouchableOpacity
          style={[styles.chip, !selectedCity && styles.chipActive]}
          onPress={() => setSelectedCity(null)}
        >
          <Text style={[styles.chipText, !selectedCity && styles.chipTextActive]}>All cities</Text>
        </TouchableOpacity>
        {(cities ?? []).map((city) => (
          <TouchableOpacity
            key={city.id}
            style={[styles.chip, selectedCity?.id === city.id && styles.chipActive]}
            onPress={() => setSelectedCity(selectedCity?.id === city.id ? null : city)}
          >
            <Text style={[styles.chipText, selectedCity?.id === city.id && styles.chipTextActive]}>
              {city.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.offerRow}>
        <TouchableOpacity style={styles.offerBtn} onPress={() => router.push('/(app)/carpool/create')}>
          <Text style={styles.offerBtnText}>+ Offer a Ride</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator style={styles.loader} color={COLORS.primary} size="large" />
      ) : (
        <FlatList
          data={trips ?? []}
          keyExtractor={(item) => item.id}
          renderItem={renderTrip}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Lineicons icon={Car2Outlined} size={56} color={COLORS.gray[300]} />
              <Text style={styles.emptyTitle}>No rides available</Text>
              <Text style={styles.emptyText}>
                {selectedCity ? `No open trips from ${selectedCity.name}` : 'Be the first to offer a carpool today!'}
              </Text>
              <Button label="Offer a Ride" onPress={() => router.push('/(app)/carpool/create')} style={styles.emptyBtn} />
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
    padding: SPACING.lg, paddingBottom: SPACING.sm,
  },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black },
  subtitle: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginTop: 2 },
  chipsScroll: { flexGrow: 0 },
  chipsContent: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999,
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.gray[200],
  },
  chipActive: { backgroundColor: '#E8F5EF', borderColor: COLORS.primary },
  chipText: { fontSize: FONT_SIZE.sm, fontWeight: '600', color: COLORS.gray[600] },
  chipTextActive: { color: COLORS.primary },
  offerRow: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md, alignItems: 'flex-end' },
  offerBtn: {
    backgroundColor: COLORS.primary, borderRadius: 10, height: 40,
    paddingHorizontal: SPACING.md, alignItems: 'center', justifyContent: 'center',
  },
  offerBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONT_SIZE.sm },
  list: { padding: SPACING.lg, paddingTop: 0 },
  loader: { marginTop: 60 },
  empty: { alignItems: 'center', paddingTop: 60, gap: SPACING.sm },
  emptyTitle: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.black },
  emptyText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], textAlign: 'center' },
  emptyBtn: { marginTop: SPACING.md },
});
