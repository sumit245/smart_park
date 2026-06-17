import React, { useState } from 'react';
import { View, Text, Modal, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Button } from './ui/Button';
import { StarRating } from './ui/StarRating';
import { Avatar } from './ui/Avatar';
import { COLORS, SPACING, FONT_SIZE, BORDER_RADIUS } from '../utils/constants';
import { User } from '../types';

interface RatingModalProps {
  visible: boolean;
  ratee: User;
  tripId: string;
  onSubmit: (score: number, reviewText: string) => Promise<void>;
  onDismiss: () => void;
}

export function RatingModal({ visible, ratee, tripId, onSubmit, onDismiss }: RatingModalProps) {
  const [score, setScore] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    try {
      await onSubmit(score, review);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Rate your trip</Text>
          <View style={styles.ratee}>
            <Avatar name={ratee.full_name} imageUrl={ratee.profile_image_url} size={52} />
            <Text style={styles.rateeName}>{ratee.full_name}</Text>
          </View>
          <StarRating value={score} onChange={setScore} size={40} />
          <TextInput
            style={styles.textarea}
            placeholder="Leave a comment (optional)..."
            placeholderTextColor={COLORS.gray[400]}
            value={review}
            onChangeText={setReview}
            multiline
            numberOfLines={3}
            maxLength={280}
          />
          <View style={styles.actions}>
            <Button label="Skip" variant="ghost" onPress={onDismiss} style={styles.actionBtn} />
            <Button label="Submit" onPress={handleSubmit} loading={loading} style={styles.actionBtn} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.md,
  },
  title: { fontSize: FONT_SIZE.xl, fontWeight: '700', color: COLORS.black },
  ratee: { alignItems: 'center', gap: SPACING.sm },
  rateeName: { fontSize: FONT_SIZE.lg, fontWeight: '600', color: COLORS.gray[800] },
  textarea: {
    width: '100%',
    borderWidth: 1.5,
    borderColor: COLORS.gray[200],
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: FONT_SIZE.md,
    color: COLORS.black,
    textAlignVertical: 'top',
    minHeight: 80,
  },
  actions: { flexDirection: 'row', gap: SPACING.md, width: '100%' },
  actionBtn: { flex: 1 },
});
