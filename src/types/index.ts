export type UserRole = 'employee' | 'admin';

export interface City {
  id: string;
  name: string;
  state?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Area {
  id: string;
  city_id: string;
  name: string;
  created_by?: string | null;
  is_verified: boolean;
  created_at: string;
  city?: City;
}

export interface User {
  id: string;
  email: string;
  phone?: string | null;
  full_name: string;
  profile_image_url?: string | null;
  role: UserRole;
  avg_rating: number;
  created_at: string;
  updated_at: string;
}

export interface Car {
  id: string;
  user_id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  seats: number;
  created_at: string;
}

export type TripStatus = 'open' | 'full' | 'in_progress' | 'completed' | 'cancelled';
export type PassengerStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type SpaceStatus = 'available' | 'reserved' | 'occupied' | 'inactive';
export type ReservationStatus = 'active' | 'completed' | 'cancelled';

export interface CarpoolTrip {
  id: string;
  driver_id: string;
  car_id: string;
  departure_city: string;
  destination_city: string;
  departure_city_id?: string | null;
  destination_city_id?: string | null;
  departure_area?: string | null;
  destination_area?: string | null;
  departure_time: string;
  estimated_arrival: string;
  available_seats: number;
  status: TripStatus;
  notes?: string | null;
  created_at: string;
  updated_at: string;
  driver?: User;
  car?: Car;
  passengers?: CarpoolPassenger[];
}

export interface CarpoolPassenger {
  id: string;
  trip_id: string;
  passenger_id: string;
  status: PassengerStatus;
  pickup_location?: string | null;
  created_at: string;
  updated_at: string;
  passenger?: User;
  trip?: CarpoolTrip;
}

export interface ParkingZone {
  id: string;
  zone_name: string;
  zone_code: string;
  description?: string | null;
  total_spaces: number;
  created_at: string;
  spaces?: ParkingSpace[];
}

export interface ParkingSpace {
  id: string;
  zone_id: string;
  space_number: string;
  is_disabled_access: boolean;
  status: SpaceStatus;
  created_at: string;
  updated_at: string;
  zone?: ParkingZone;
}

export interface ParkingReservation {
  id: string;
  user_id: string;
  space_id: string;
  trip_id?: string | null;
  reserved_from: string;
  reserved_until: string;
  status: ReservationStatus;
  qr_code?: string | null;
  created_at: string;
  updated_at: string;
  space?: ParkingSpace;
  user?: User;
}

export interface Rating {
  id: string;
  rater_id: string;
  ratee_id: string;
  trip_id?: string | null;
  score: number;
  review_text?: string | null;
  created_at: string;
  rater?: User;
  ratee?: User;
}

export interface UserMetrics {
  user_id: string;
  total_trips_as_driver: number;
  total_trips_as_passenger: number;
  total_parkings: number;
  co2_saved_kg: number;
  last_updated: string;
}

export interface ApiError {
  message: string;
  code?: string;
}
