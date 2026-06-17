import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { XmarkOutlined, CheckOutlined } from '@lineiconshq/free-icons';
import { Car } from '../types';
import { Card } from './ui/Card';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../utils/constants';

interface CarCardProps {
  car: Car;
  onDelete?: (car: Car) => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (car: Car) => void;
}

export function CarCard({ car, onDelete, selectable, selected, onSelect }: CarCardProps) {
  function handleDelete() {
    Alert.alert('Remove Car', `Remove ${car.make} ${car.model}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onDelete?.(car) },
    ]);
  }

  return (
    <TouchableOpacity
      onPress={() => selectable && onSelect?.(car)}
      disabled={!selectable}
      activeOpacity={selectable ? 0.75 : 1}
    >
      <Card style={[styles.card, selected && styles.selectedCard]}>
        <View style={styles.row}>
          <View style={[styles.colorDot, { backgroundColor: getColorHex(car.color) }]} />
          <View style={styles.info}>
            <Text style={styles.name}>{car.year} {car.make} {car.model}</Text>
            <Text style={styles.plate}>{car.license_plate}</Text>
            <Text style={styles.detail}>{car.color} · {car.seats} seats</Text>
          </View>
          {onDelete && (
            <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
              <Lineicons icon={XmarkOutlined} size={18} color={COLORS.danger} />
            </TouchableOpacity>
          )}
          {selected && <Lineicons icon={CheckOutlined} size={22} color={COLORS.primary} />}
        </View>
      </Card>
    </TouchableOpacity>
  );
}

function getColorHex(colorName: string): string {
  const map: Record<string, string> = {
    white: '#FFFFFF', black: '#1a1a1a', gray: '#9CA3AF', silver: '#C0C0C0',
    red: '#EF4444', blue: '#3B82F6', green: '#22C55E', yellow: '#EAB308',
    orange: '#F97316', purple: '#A855F7', brown: '#92400E', beige: '#F5F0E8',
  };
  return map[colorName.toLowerCase()] ?? COLORS.gray[300];
}

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.sm },
  selectedCard: { borderWidth: 2, borderColor: COLORS.primary },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  colorDot: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: COLORS.gray[200] },
  info: { flex: 1 },
  name: { fontSize: FONT_SIZE.md, fontWeight: '700', color: COLORS.black },
  plate: { fontSize: FONT_SIZE.sm, color: COLORS.primary, fontWeight: '600', letterSpacing: 1 },
  detail: { fontSize: FONT_SIZE.xs, color: COLORS.gray[500], marginTop: 2 },
  deleteBtn: { padding: SPACING.xs },
});
