import { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { ParkingSpace, CarpoolTrip } from '../types';

export function subscribeToZoneSpaces(
  zoneId: string,
  onUpdate: (space: ParkingSpace) => void
): RealtimeChannel {
  return supabase
    .channel(`zone-spaces-${zoneId}`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'parking_spaces',
        filter: `zone_id=eq.${zoneId}`,
      },
      (payload) => onUpdate(payload.new as ParkingSpace)
    )
    .subscribe();
}

export function subscribeToAllSpaces(
  onUpdate: (space: ParkingSpace) => void
): RealtimeChannel {
  return supabase
    .channel('all-parking-spaces')
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'parking_spaces',
      },
      (payload) => onUpdate(payload.new as ParkingSpace)
    )
    .subscribe();
}

export function subscribeToOpenTrips(
  onInsert: (trip: CarpoolTrip) => void,
  onUpdate: (trip: CarpoolTrip) => void
): RealtimeChannel {
  return supabase
    .channel('open-trips')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'carpool_trips' },
      (payload) => onInsert(payload.new as CarpoolTrip)
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'carpool_trips' },
      (payload) => onUpdate(payload.new as CarpoolTrip)
    )
    .subscribe();
}

export function subscribeToTripPassengers(
  tripId: string,
  onUpdate: (payload: any) => void
): RealtimeChannel {
  return supabase
    .channel(`trip-passengers-${tripId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'carpool_passengers',
        filter: `trip_id=eq.${tripId}`,
      },
      onUpdate
    )
    .subscribe();
}

export function unsubscribe(channel: RealtimeChannel): void {
  supabase.removeChannel(channel);
}
