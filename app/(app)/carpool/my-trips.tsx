import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Car2Outlined, User4Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../../src/contexts/AuthContext';
import { getMyTrips } from '../../../src/api/carpool';
import { TripCard } from '../../../src/components/TripCard';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';
import { CarpoolTrip } from '../../../src/types';

type Tab = 'driving' | 'riding';

export default function MyTripsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('driving');

  const { data, isLoading } = useQuery({
    queryKey: ['my-trips', user?.id],
    queryFn: () => getMyTrips(user!.id),
    enabled: !!user,
  });

  const trips = activeTab === 'driving' ? (data?.driving ?? []) : (data?.riding ?? []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Trips</Text>
      </View>

      <View style={styles.tabs}>
        {(['driving', 'riding'] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <View style={styles.tabInner}>
              <Lineicons
                icon={tab === 'driving' ? Car2Outlined : User4Outlined}
                size={16}
                color={activeTab === tab ? COLORS.primary : COLORS.gray[400]}
              />
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab === 'driving' ? 'Driving' : 'Riding'} ({activeTab === tab ? trips.length : (tab === 'driving' ? data?.driving.length : data?.riding.length) ?? 0})
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 60 }} color={COLORS.primary} size="large" />
      ) : (
        <FlatList
          data={trips}
          keyExtractor={(item: CarpoolTrip) => item.id}
          renderItem={({ item }) => <TripCard trip={item} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No trips found</Text>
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
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: COLORS.gray[200] },
  tabInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tab: { flex: 1, padding: SPACING.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: FONT_SIZE.sm, fontWeight: '600', color: COLORS.gray[500] },
  tabTextActive: { color: COLORS.primary },
  list: { padding: SPACING.lg },
  empty: { alignItems: 'center', padding: SPACING.xxl },
  emptyText: { fontSize: FONT_SIZE.md, color: COLORS.gray[400] },
});
