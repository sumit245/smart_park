import { supabase } from './supabase';
import { Rating, UserMetrics } from '../types';

export async function submitRating(
  raterId: string,
  rateeId: string,
  tripId: string,
  score: number,
  reviewText?: string
): Promise<Rating> {
  const { data, error } = await supabase
    .from('ratings')
    .insert({ rater_id: raterId, ratee_id: rateeId, trip_id: tripId, score, review_text: reviewText ?? null })
    .select('*, rater:users!rater_id(full_name, profile_image_url), ratee:users!ratee_id(full_name)')
    .single();
  if (error) throw error;
  return data as unknown as Rating;
}

export async function getUserRatings(userId: string): Promise<Rating[]> {
  const { data, error } = await supabase
    .from('ratings')
    .select('*, rater:users!rater_id(full_name, profile_image_url)')
    .eq('ratee_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as unknown as Rating[];
}

export async function getUserMetrics(userId: string): Promise<UserMetrics | null> {
  const { data, error } = await supabase
    .from('user_metrics')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserMetrics | null;
}

export async function hasRatedTrip(raterId: string, tripId: string): Promise<boolean> {
  const { data } = await supabase
    .from('ratings')
    .select('id')
    .eq('rater_id', raterId)
    .eq('trip_id', tripId)
    .maybeSingle();
  return data !== null;
}
