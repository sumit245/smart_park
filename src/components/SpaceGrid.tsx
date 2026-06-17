import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { Wheelchair1Outlined } from '@lineiconshq/free-icons';
import { ParkingSpace, SpaceStatus } from '../types';
import { COLORS, FONT_SIZE, BORDER_RADIUS, SPACING } from '../utils/constants';

const STATUS_COLORS: Record<SpaceStatus, string> = {
  available: COLORS.spaceAvailable,
  reserved: COLORS.spaceReserved,
  occupied: COLORS.spaceOccupied,
  inactive: COLORS.spaceInactive,
};

interface SpaceGridProps {
  spaces: ParkingSpace[];
  onSpacePress?: (space: ParkingSpace) => void;
  selectedSpaceId?: string | null;
}

export function SpaceGrid({ spaces, onSpacePress, selectedSpaceId }: SpaceGridProps) {
  function renderSpace({ item }: { item: ParkingSpace }) {
    const color = STATUS_COLORS[item.status];
    const isSelectable = item.status === 'available' && !!onSpacePress;
    const isSelected = selectedSpaceId === item.id;

    return (
      <TouchableOpacity
        onPress={() => isSelectable && onSpacePress?.(item)}
        disabled={!isSelectable}
        activeOpacity={0.75}
        style={[
          styles.space,
          { borderColor: color },
          isSelected && styles.selected,
          item.status !== 'available' && styles.unavailable,
        ]}
      >
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.number}>{item.space_number}</Text>
        {item.is_disabled_access && <Lineicons icon={Wheelchair1Outlined} size={10} color={COLORS.gray[500]} />}
      </TouchableOpacity>
    );
  }

  return (
    <View>
      <View style={styles.legend}>
        {(['available', 'reserved', 'occupied'] as SpaceStatus[]).map((s) => (
          <View key={s} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: STATUS_COLORS[s] }]} />
            <Text style={styles.legendLabel}>{s}</Text>
          </View>
        ))}
      </View>
      <FlatList
        data={spaces}
        keyExtractor={(item) => item.id}
        renderItem={renderSpace}
        numColumns={5}
        scrollEnabled={false}
        contentContainerStyle={styles.grid}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: SPACING.xs },
  space: {
    flex: 1,
    margin: 3,
    aspectRatio: 1,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    maxWidth: 58,
  },
  selected: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2.5,
  },
  unavailable: { opacity: 0.6 },
  dot: { width: 8, height: 8, borderRadius: 4, marginBottom: 2 },
  number: { fontSize: 10, fontWeight: '700', color: COLORS.gray[700] },
  legend: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: FONT_SIZE.xs, color: COLORS.gray[600], textTransform: 'capitalize' },
});
