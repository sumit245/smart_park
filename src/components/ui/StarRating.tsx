import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Lineicons } from '@lineiconshq/react-native-lineicons';
import { StarFatOutlined } from '@lineiconshq/free-icons';
import { COLORS } from '../../utils/constants';

interface StarRatingProps {
  value: number;
  onChange?: (score: number) => void;
  size?: number;
  readonly?: boolean;
}

export function StarRating({ value, onChange, size = 28, readonly = false }: StarRatingProps) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity
          key={star}
          onPress={() => !readonly && onChange?.(star)}
          disabled={readonly}
          activeOpacity={0.7}
        >
          <Lineicons
            icon={StarFatOutlined}
            size={size}
            color={star <= value ? '#F59E0B' : COLORS.gray[300]}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
