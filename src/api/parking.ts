import { supabase } from './supabase';
import { ParkingZone, ParkingSpace, ParkingReservation } from '../types';

export async function getZones(): Promise<ParkingZone[]> {
  const { data, error } = await supabase
    .from('parking_zones')
    .select('*')
    .order('zone_code', { ascending: true });
  if (error) throw error;
  return data as ParkingZone[];
}

export async function getZoneWithSpaces(zoneId: string): Promise<ParkingZone> {
  const { data, error } = await supabase
    .from('parking_zones')
    .select('*, spaces:parking_spaces(*)')
    .eq('id', zoneId)
    .single();
  if (error) throw error;
  return data as unknown as ParkingZone;
}

export async function getAllSpaces(): Promise<ParkingSpace[]> {
  const { data, error } = await supabase
    .from('parking_spaces')
    .select('*, zone:parking_zones(zone_name, zone_code)')
    .order('space_number', { ascending: true });
  if (error) throw error;
  return data as unknown as ParkingSpace[];
}

export async function reserveSpace(
  userId: string,
  spaceId: string,
  reservedFrom: string,
  reservedUntil: string,
  tripId?: string
): Promise<ParkingReservation> {
  // Mark space as reserved first
  const { error: spaceError } = await supabase
    .from('parking_spaces')
    .update({ status: 'reserved' })
    .eq('id', spaceId)
    .eq('status', 'available'); // optimistic lock

  if (spaceError) throw new Error('Space is no longer available');

  const qrCode = `SPK-${spaceId.slice(0, 8).toUpperCase()}-${userId.slice(0, 8).toUpperCase()}`;

  const { data, error } = await supabase
    .from('parking_reservations')
    .insert({
      user_id: userId,
      space_id: spaceId,
      trip_id: tripId ?? null,
      reserved_from: reservedFrom,
      reserved_until: reservedUntil,
      status: 'active',
      qr_code: qrCode,
    })
    .select('*, space:parking_spaces(*, zone:parking_zones(zone_name, zone_code))')
    .single();

  if (error) {
    // Rollback space status if reservation insert fails
    await supabase.from('parking_spaces').update({ status: 'available' }).eq('id', spaceId);
    throw error;
  }

  return data as unknown as ParkingReservation;
}

export async function cancelReservation(reservationId: string): Promise<void> {
  const { error } = await supabase
    .from('parking_reservations')
    .update({ status: 'cancelled' })
    .eq('id', reservationId);
  if (error) throw error;
}

export async function getMyReservations(userId: string): Promise<ParkingReservation[]> {
  const { data, error } = await supabase
    .from('parking_reservations')
    .select('*, space:parking_spaces(space_number, is_disabled_access, zone:parking_zones(zone_name, zone_code))')
    .eq('user_id', userId)
    .order('reserved_from', { ascending: false });
  if (error) throw error;
  return data as unknown as ParkingReservation[];
}

export async function getActiveReservation(userId: string): Promise<ParkingReservation | null> {
  const { data, error } = await supabase
    .from('parking_reservations')
    .select('*, space:parking_spaces(space_number, zone:parking_zones(zone_name, zone_code))')
    .eq('user_id', userId)
    .eq('status', 'active')
    .gte('reserved_until', new Date().toISOString())
    .order('reserved_from', { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as ParkingReservation | null;
}
