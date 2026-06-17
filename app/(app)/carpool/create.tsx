import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform,
  TouchableOpacity, Alert, Modal, FlatList, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/contexts/AuthContext';
import { getUserCars } from '../../../src/api/cars';
import { createTrip } from '../../../src/api/carpool';
import { getCities, getAreasByCity, upsertArea } from '../../../src/api/locations';
import { Car, City, Area } from '../../../src/types';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { CarCard } from '../../../src/components/CarCard';
import { COLORS, SPACING, FONT_SIZE } from '../../../src/utils/constants';

type LocationField = 'departure' | 'destination';

export default function CreateTripScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [cars, setCars] = useState<Car[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  const [departureCityId, setDepartureCityId] = useState<string | null>(null);
  const [departureCityName, setDepartureCityName] = useState('');
  const [departureArea, setDepartureArea] = useState('');
  const [destinationCityId, setDestinationCityId] = useState<string | null>(null);
  const [destinationCityName, setDestinationCityName] = useState('HQ — New Campus');
  const [destinationArea, setDestinationArea] = useState('');

  const [departureTime, setDepartureTime] = useState('');
  const [estimatedArrival, setEstimatedArrival] = useState('');
  const [availableSeats, setAvailableSeats] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [cities, setCities] = useState<City[]>([]);
  const [cityPickerFor, setCityPickerFor] = useState<LocationField | null>(null);
  const [citySearch, setCitySearch] = useState('');

  const [departureSuggestions, setDepartureSuggestions] = useState<Area[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<Area[]>([]);

  useEffect(() => {
    if (user) getUserCars(user.id).then(setCars).catch(() => {});
    getCities().then(setCities).catch(() => {});
  }, [user]);

  const loadAreaSuggestions = useCallback(async (cityId: string | null, query: string, field: LocationField) => {
    if (!cityId || !query.trim()) {
      if (field === 'departure') setDepartureSuggestions([]);
      else setDestinationSuggestions([]);
      return;
    }
    try {
      const results = await getAreasByCity(cityId, query);
      if (field === 'departure') setDepartureSuggestions(results);
      else setDestinationSuggestions(results);
    } catch {
      // silently ignore
    }
  }, []);

  function handleDepartureAreaChange(text: string) {
    setDepartureArea(text);
    loadAreaSuggestions(departureCityId, text, 'departure');
  }

  function handleDestinationAreaChange(text: string) {
    setDestinationArea(text);
    loadAreaSuggestions(destinationCityId, text, 'destination');
  }

  function selectCity(city: City) {
    if (cityPickerFor === 'departure') {
      setDepartureCityId(city.id);
      setDepartureCityName(city.name);
      setDepartureArea('');
      setDepartureSuggestions([]);
    } else if (cityPickerFor === 'destination') {
      setDestinationCityId(city.id);
      setDestinationCityName(city.name);
      setDestinationArea('');
      setDestinationSuggestions([]);
    }
    setCityPickerFor(null);
    setCitySearch('');
  }

  const filteredCities = citySearch.trim()
    ? cities.filter((c) => c.name.toLowerCase().includes(citySearch.toLowerCase()))
    : cities;

  async function handleCreate() {
    if (!selectedCar) { setError('Select a car'); return; }
    if (!departureCityName.trim()) { setError('Select a departure city'); return; }
    if (!departureTime.trim()) { setError('Enter departure time (e.g. 2026-06-17T08:00)'); return; }
    if (!estimatedArrival.trim()) { setError('Enter estimated arrival time'); return; }
    const seats = parseInt(availableSeats, 10);
    if (!seats || seats < 1) { setError('Enter available seats (1 or more)'); return; }
    if (!user) return;

    setError('');
    setLoading(true);
    try {
      // Upsert areas if provided
      let depArea = departureArea.trim() || null;
      let destArea = destinationArea.trim() || null;

      if (depArea && departureCityId) {
        const area = await upsertArea(departureCityId, depArea, user.id);
        depArea = area.name;
      }
      if (destArea && destinationCityId) {
        const area = await upsertArea(destinationCityId, destArea, user.id);
        destArea = area.name;
      }

      await createTrip({
        driver_id: user.id,
        car_id: selectedCar.id,
        departure_city: departureCityName.trim(),
        destination_city: destinationCityName.trim(),
        departure_city_id: departureCityId,
        destination_city_id: destinationCityId,
        departure_area: depArea,
        destination_area: destArea,
        departure_time: new Date(departureTime).toISOString(),
        estimated_arrival: new Date(estimatedArrival).toISOString(),
        available_seats: seats,
        notes: notes.trim() || null,
      });

      Alert.alert('Trip created!', 'Your carpool offer is now visible to colleagues.', [
        { text: 'OK', onPress: () => router.replace('/(app)/carpool/index') },
      ]);
    } catch (e: any) {
      setError(e.message ?? 'Failed to create trip');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Offer a Ride</Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.sectionLabel}>Select your car</Text>
          {cars.length === 0 ? (
            <View style={styles.noCars}>
              <Text style={styles.noCarsText}>No cars registered yet.</Text>
              <Button label="Add a Car" variant="outline" size="sm" onPress={() => router.push('/(app)/profile/cars')} />
            </View>
          ) : (
            cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                selectable
                selected={selectedCar?.id === car.id}
                onSelect={setSelectedCar}
              />
            ))
          )}

          {/* Departure city */}
          <Text style={styles.fieldLabel}>Departure city *</Text>
          <TouchableOpacity style={styles.cityButton} onPress={() => { setCityPickerFor('departure'); setCitySearch(''); }}>
            <Text style={departureCityName ? styles.cityButtonText : styles.cityButtonPlaceholder}>
              {departureCityName || 'Select city…'}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {/* Departure area */}
          {departureCityId && (
            <View style={styles.areaContainer}>
              <Text style={styles.fieldLabelSub}>Area / locality (optional)</Text>
              <TextInput
                style={styles.areaInput}
                placeholder={`e.g. Sector 15`}
                placeholderTextColor={COLORS.gray[400]}
                value={departureArea}
                onChangeText={handleDepartureAreaChange}
              />
              {departureSuggestions.length > 0 && (
                <View style={styles.suggestions}>
                  {departureSuggestions.map((a) => (
                    <TouchableOpacity key={a.id} style={styles.suggestionItem} onPress={() => { setDepartureArea(a.name); setDepartureSuggestions([]); }}>
                      <Text style={styles.suggestionText}>{a.name}</Text>
                      {a.is_verified && <Text style={styles.verifiedBadge}>Verified</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Destination city */}
          <Text style={styles.fieldLabel}>Destination *</Text>
          <TouchableOpacity style={styles.cityButton} onPress={() => { setCityPickerFor('destination'); setCitySearch(''); }}>
            <Text style={destinationCityName ? styles.cityButtonText : styles.cityButtonPlaceholder}>
              {destinationCityName || 'Select city…'}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          {/* Destination area */}
          {destinationCityId && (
            <View style={styles.areaContainer}>
              <Text style={styles.fieldLabelSub}>Area / locality (optional)</Text>
              <TextInput
                style={styles.areaInput}
                placeholder="e.g. Cyber Hub"
                placeholderTextColor={COLORS.gray[400]}
                value={destinationArea}
                onChangeText={handleDestinationAreaChange}
              />
              {destinationSuggestions.length > 0 && (
                <View style={styles.suggestions}>
                  {destinationSuggestions.map((a) => (
                    <TouchableOpacity key={a.id} style={styles.suggestionItem} onPress={() => { setDestinationArea(a.name); setDestinationSuggestions([]); }}>
                      <Text style={styles.suggestionText}>{a.name}</Text>
                      {a.is_verified && <Text style={styles.verifiedBadge}>Verified</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          <Input
            label="Departure time (YYYY-MM-DDTHH:MM)"
            value={departureTime}
            onChangeText={setDepartureTime}
            placeholder="2026-06-17T08:00"
            autoCapitalize="none"
          />
          <Input
            label="Estimated arrival (YYYY-MM-DDTHH:MM)"
            value={estimatedArrival}
            onChangeText={setEstimatedArrival}
            placeholder="2026-06-17T09:00"
            autoCapitalize="none"
          />
          <Input
            label="Available seats"
            value={availableSeats}
            onChangeText={setAvailableSeats}
            keyboardType="number-pad"
            placeholder="3"
          />
          <Input label="Notes (optional)" value={notes} onChangeText={setNotes} placeholder="Pickup at main square" multiline />

          <Button label="Create Trip" onPress={handleCreate} loading={loading} fullWidth size="lg" style={{ marginTop: SPACING.md }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* City picker modal */}
      <Modal visible={cityPickerFor !== null} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {cityPickerFor === 'departure' ? 'Departure city' : 'Destination city'}
            </Text>
            <TouchableOpacity onPress={() => { setCityPickerFor(null); setCitySearch(''); }}>
              <Text style={styles.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalSearch}>
            <TextInput
              style={styles.modalSearchInput}
              placeholder="Search cities…"
              placeholderTextColor={COLORS.gray[400]}
              value={citySearch}
              onChangeText={setCitySearch}
              autoFocus
            />
          </View>
          <FlatList
            data={filteredCities}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.cityRow} onPress={() => selectCity(item)}>
                <View>
                  <Text style={styles.cityRowName}>{item.name}</Text>
                  {item.state && <Text style={styles.cityRowState}>{item.state}</Text>}
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyList}>No cities found</Text>
            }
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  back: { marginBottom: SPACING.md },
  backText: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600' },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black, marginBottom: SPACING.xl },
  error: { color: COLORS.danger, fontSize: FONT_SIZE.sm, marginBottom: SPACING.md, backgroundColor: '#FEE2E2', padding: SPACING.sm, borderRadius: 8 },
  sectionLabel: { fontSize: FONT_SIZE.sm, fontWeight: '700', color: COLORS.gray[700], marginBottom: SPACING.sm },
  noCars: { alignItems: 'center', gap: SPACING.sm, padding: SPACING.lg, marginBottom: SPACING.md, backgroundColor: COLORS.gray[50], borderRadius: 12 },
  noCarsText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500] },
  fieldLabel: { fontSize: FONT_SIZE.sm, fontWeight: '700', color: COLORS.gray[700], marginTop: SPACING.md, marginBottom: 6 },
  fieldLabelSub: { fontSize: FONT_SIZE.xs, fontWeight: '600', color: COLORS.gray[500], marginBottom: 4 },
  cityButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1.5, borderColor: COLORS.gray[200], borderRadius: 10,
    padding: SPACING.md, backgroundColor: COLORS.white,
  },
  cityButtonText: { fontSize: FONT_SIZE.md, color: COLORS.black, fontWeight: '500' },
  cityButtonPlaceholder: { fontSize: FONT_SIZE.md, color: COLORS.gray[400] },
  chevron: { fontSize: 20, color: COLORS.gray[400], fontWeight: '300' },
  areaContainer: { marginTop: SPACING.sm },
  areaInput: {
    borderWidth: 1.5, borderColor: COLORS.gray[200], borderRadius: 10,
    padding: SPACING.md, fontSize: FONT_SIZE.md, color: COLORS.black, backgroundColor: COLORS.white,
  },
  suggestions: {
    borderWidth: 1, borderColor: COLORS.gray[200], borderRadius: 8, marginTop: 2,
    backgroundColor: COLORS.white, maxHeight: 180,
  },
  suggestionItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100],
  },
  suggestionText: { fontSize: FONT_SIZE.sm, color: COLORS.black },
  verifiedBadge: {
    fontSize: 10, fontWeight: '700', color: '#166534',
    backgroundColor: '#DCFCE7', borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2,
  },
  modalSafe: { flex: 1, backgroundColor: COLORS.white },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100],
  },
  modalTitle: { fontSize: FONT_SIZE.lg, fontWeight: '700', color: COLORS.black },
  modalClose: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600' },
  modalSearch: { padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100] },
  modalSearchInput: {
    backgroundColor: COLORS.gray[50], borderRadius: 10, padding: 12,
    fontSize: FONT_SIZE.md, color: COLORS.black,
  },
  cityRow: {
    padding: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.gray[100],
  },
  cityRowName: { fontSize: FONT_SIZE.md, fontWeight: '600', color: COLORS.black },
  cityRowState: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginTop: 2 },
  emptyList: { textAlign: 'center', padding: 40, color: COLORS.gray[400] },
});
