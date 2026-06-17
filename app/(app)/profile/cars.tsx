import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Car2Outlined } from '@lineiconshq/free-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../src/contexts/AuthContext';
import { getUserCars, addCar, deleteCar } from '../../../src/api/cars';
import { CarCard } from '../../../src/components/CarCard';
import { Input } from '../../../src/components/ui/Input';
import { Button } from '../../../src/components/ui/Button';
import { Car } from '../../../src/types';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../../../src/utils/constants';
import { isValidLicensePlate, isValidYear, isValidSeats } from '../../../src/utils/validation';

export default function CarsScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [plate, setPlate] = useState('');
  const [color, setColor] = useState('');
  const [seats, setSeats] = useState('4');

  const { data: cars, isLoading } = useQuery({
    queryKey: ['cars', user?.id],
    queryFn: () => getUserCars(user!.id),
    enabled: !!user,
  });

  function resetForm() {
    setMake(''); setModel(''); setYear(''); setPlate(''); setColor(''); setSeats('4'); setError('');
  }

  async function handleAdd() {
    if (!make.trim()) { setError('Enter car make'); return; }
    if (!model.trim()) { setError('Enter car model'); return; }
    const yearNum = parseInt(year, 10);
    if (!isValidYear(yearNum)) { setError('Enter a valid year (1990–present)'); return; }
    if (!isValidLicensePlate(plate)) { setError('Enter a valid license plate'); return; }
    if (!color.trim()) { setError('Enter car color'); return; }
    const seatsNum = parseInt(seats, 10);
    if (!isValidSeats(seatsNum)) { setError('Seats must be 1–9'); return; }
    if (!user) return;

    setSaving(true);
    try {
      await addCar({ user_id: user.id, make: make.trim(), model: model.trim(), year: yearNum, license_plate: plate.trim().toUpperCase(), color: color.trim().toLowerCase(), seats: seatsNum });
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      setModalVisible(false);
      resetForm();
    } catch (e: any) {
      setError(e.message ?? 'Failed to add car');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(car: Car) {
    await deleteCar(car.id);
    queryClient.invalidateQueries({ queryKey: ['cars'] });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>My Cars</Text>
          <Text style={styles.subtitle}>Register vehicles for carpooling</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : (
          <>
            {(cars ?? []).map((car) => (
              <CarCard key={car.id} car={car} onDelete={handleDelete} />
            ))}
            {(cars ?? []).length === 0 && (
              <View style={styles.empty}>
                <Lineicons icon={Car2Outlined} size={56} color={COLORS.gray[300]} />
                <Text style={styles.emptyText}>No cars yet. Add one to offer carpooling.</Text>
              </View>
            )}
          </>
        )}

        <Button label="+ Add Car" onPress={() => setModalVisible(true)} fullWidth style={{ marginTop: SPACING.md }} />
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => { setModalVisible(false); resetForm(); }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalSheet} keyboardShouldPersistTaps="handled">
            <Text style={styles.modalTitle}>Add a Car</Text>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <Input label="Make" value={make} onChangeText={setMake} placeholder="Toyota" autoCapitalize="words" />
            <Input label="Model" value={model} onChangeText={setModel} placeholder="Corolla" autoCapitalize="words" />
            <Input label="Year" value={year} onChangeText={setYear} placeholder="2022" keyboardType="number-pad" />
            <Input label="License plate" value={plate} onChangeText={setPlate} placeholder="AB-1234" autoCapitalize="characters" />
            <Input label="Color" value={color} onChangeText={setColor} placeholder="Blue" autoCapitalize="words" />
            <Input label="Seats (including driver)" value={seats} onChangeText={setSeats} keyboardType="number-pad" placeholder="5" />
            <View style={styles.modalActions}>
              <Button label="Cancel" variant="ghost" onPress={() => { setModalVisible(false); resetForm(); }} style={styles.modalBtn} />
              <Button label="Save" onPress={handleAdd} loading={saving} style={styles.modalBtn} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.gray[50] },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header: { marginBottom: SPACING.lg },
  back: { fontSize: FONT_SIZE.md, color: COLORS.primary, fontWeight: '600', marginBottom: SPACING.sm },
  title: { fontSize: FONT_SIZE.xxl, fontWeight: '800', color: COLORS.black },
  subtitle: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], marginTop: 2 },
  empty: { alignItems: 'center', padding: SPACING.xxl, gap: SPACING.sm },
  emptyText: { fontSize: FONT_SIZE.sm, color: COLORS.gray[500], textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl, borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
  },
  modalTitle: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.black, marginBottom: SPACING.md },
  errorText: { color: COLORS.danger, fontSize: FONT_SIZE.sm, marginBottom: SPACING.sm },
  modalActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  modalBtn: { flex: 1 },
});
