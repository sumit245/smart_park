import { supabase } from './supabase';
import { CarpoolTrip, CarpoolPassenger, PassengerStatus, TripStatus } from '../types';

const TRIP_WITH_RELATIONS = `
  *,
  driver:users!driver_id(id, full_name, profile_image_url, avg_rating),
  car:cars!car_id(id, make, model, year, color, seats),
  passengers:carpool_passengers(
    id, passenger_id, status, pickup_location,
    passenger:users!passenger_id(id, full_name, profile_image_url, avg_rating)
  )
`;

export async function getOpenTrips(filters?: {
  departure_city?: string;
  date?: string;
}): Promise<CarpoolTrip[]> {
  let query = supabase
    .from('carpool_trips')
    .select(TRIP_WITH_RELATIONS)
    .eq('status', 'open')
    .gte('departure_time', new Date().toISOString())
    .order('departure_time', { ascending: true });

  if (filters?.departure_city) {
    query = query.ilike('departure_city', `%${filters.departure_city}%`);
  }
  if (filters?.date) {
    const start = new Date(filters.date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filters.date);
    end.setHours(23, 59, 59, 999);
    query = query.gte('departure_time', start.toISOString()).lte('departure_time', end.toISOString());
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as unknown as CarpoolTrip[];
}

export async function getTripById(tripId: string): Promise<CarpoolTrip> {
  const { data, error } = await supabase
    .from('carpool_trips')
    .select(TRIP_WITH_RELATIONS)
    .eq('id', tripId)
    .single();
  if (error) throw error;
  return data as unknown as CarpoolTrip;
}

export async function getMyTrips(userId: string): Promise<{ driving: CarpoolTrip[]; riding: CarpoolTrip[] }> {
  const [drivingRes, ridingRes] = await Promise.all([
    supabase
      .from('carpool_trips')
      .select(TRIP_WITH_RELATIONS)
      .eq('driver_id', userId)
      .order('departure_time', { ascending: false }),
    supabase
      .from('carpool_passengers')
      .select(`trip:carpool_trips(${TRIP_WITH_RELATIONS})`)
      .eq('passenger_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  if (drivingRes.error) throw drivingRes.error;
  if (ridingRes.error) throw ridingRes.error;

  const riding = (ridingRes.data ?? [])
    .map((r: any) => r.trip)
    .filter(Boolean) as CarpoolTrip[];

  return {
    driving: drivingRes.data as unknown as CarpoolTrip[],
    riding,
  };
}

export async function createTrip(
  trip: Omit<CarpoolTrip, 'id' | 'status' | 'created_at' | 'updated_at' | 'driver' | 'car' | 'passengers'>
): Promise<CarpoolTrip> {
  const { data, error } = await supabase
    .from('carpool_trips')
    .insert({ ...trip, status: 'open' })
    .select()
    .single();
  if (error) throw error;
  return data as CarpoolTrip;
}

export async function updateTripStatus(tripId: string, status: TripStatus): Promise<void> {
  const { error } = await supabase
    .from('carpool_trips')
    .update({ status })
    .eq('id', tripId);
  if (error) throw error;
}

export async function cancelTrip(tripId: string): Promise<void> {
  await updateTripStatus(tripId, 'cancelled');
}

export async function requestSeat(
  tripId: string,
  passengerId: string,
  pickupLocation?: string
): Promise<CarpoolPassenger> {
  const { data, error } = await supabase
    .from('carpool_passengers')
    .insert({ trip_id: tripId, passenger_id: passengerId, pickup_location: pickupLocation, status: 'pending' })
    .select()
    .single();
  if (error) throw error;
  return data as CarpoolPassenger;
}

export async function updatePassengerStatus(
  passengerId: string,
  tripId: string,
  status: PassengerStatus
): Promise<void> {
  const { error } = await supabase
    .from('carpool_passengers')
    .update({ status })
    .eq('trip_id', tripId)
    .eq('passenger_id', passengerId);
  if (error) throw error;

  if (status === 'confirmed') {
    // Decrement available seats
    const { data: trip } = await supabase
      .from('carpool_trips')
      .select('available_seats')
      .eq('id', tripId)
      .single();
    if (trip && trip.available_seats > 0) {
      const newSeats = trip.available_seats - 1;
      await supabase
        .from('carpool_trips')
        .update({ available_seats: newSeats, status: newSeats === 0 ? 'full' : 'open' })
        .eq('id', tripId);
    }
  }
}
