-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users profile table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR NOT NULL,
  phone VARCHAR,
  full_name VARCHAR NOT NULL,
  profile_image_url VARCHAR,
  role VARCHAR NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
  avg_rating DECIMAL(3,2) DEFAULT 5.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cars table
CREATE TABLE public.cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  make VARCHAR NOT NULL,
  model VARCHAR NOT NULL,
  year INT NOT NULL,
  license_plate VARCHAR NOT NULL,
  color VARCHAR NOT NULL,
  seats INT NOT NULL DEFAULT 4 CHECK (seats >= 1 AND seats <= 9),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(license_plate)
);

-- Carpool trips table
CREATE TABLE public.carpool_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  driver_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  car_id UUID NOT NULL REFERENCES public.cars(id) ON DELETE CASCADE,
  departure_city VARCHAR NOT NULL,
  destination_city VARCHAR NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  estimated_arrival TIMESTAMPTZ NOT NULL,
  available_seats INT NOT NULL CHECK (available_seats >= 0),
  status VARCHAR NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'in_progress', 'completed', 'cancelled')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Carpool passengers join table
CREATE TABLE public.carpool_passengers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID NOT NULL REFERENCES public.carpool_trips(id) ON DELETE CASCADE,
  passenger_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status VARCHAR NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  pickup_location VARCHAR,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(trip_id, passenger_id)
);

-- Parking zones at HQ
CREATE TABLE public.parking_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_name VARCHAR NOT NULL,
  zone_code VARCHAR NOT NULL UNIQUE,
  description TEXT,
  total_spaces INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Individual parking spaces
CREATE TABLE public.parking_spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.parking_zones(id) ON DELETE CASCADE,
  space_number VARCHAR NOT NULL,
  is_disabled_access BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'occupied', 'inactive')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(zone_id, space_number)
);

-- Parking reservations
CREATE TABLE public.parking_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  space_id UUID NOT NULL REFERENCES public.parking_spaces(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.carpool_trips(id) ON DELETE SET NULL,
  reserved_from TIMESTAMPTZ NOT NULL,
  reserved_until TIMESTAMPTZ NOT NULL,
  status VARCHAR NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  qr_code VARCHAR,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CHECK (reserved_until > reserved_from)
);

-- Ratings table
CREATE TABLE public.ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rater_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  ratee_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  trip_id UUID REFERENCES public.carpool_trips(id) ON DELETE SET NULL,
  score INT NOT NULL CHECK (score >= 1 AND score <= 5),
  review_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(rater_id, trip_id)
);

-- User metrics (denormalized for fast dashboard reads)
CREATE TABLE public.user_metrics (
  user_id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  total_trips_as_driver INT NOT NULL DEFAULT 0,
  total_trips_as_passenger INT NOT NULL DEFAULT 0,
  total_parkings INT NOT NULL DEFAULT 0,
  co2_saved_kg DECIMAL(10,2) NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX idx_carpool_trips_driver ON public.carpool_trips(driver_id);
CREATE INDEX idx_carpool_trips_status ON public.carpool_trips(status);
CREATE INDEX idx_carpool_trips_departure ON public.carpool_trips(departure_time);
CREATE INDEX idx_carpool_passengers_trip ON public.carpool_passengers(trip_id);
CREATE INDEX idx_carpool_passengers_passenger ON public.carpool_passengers(passenger_id);
CREATE INDEX idx_parking_spaces_zone_status ON public.parking_spaces(zone_id, status);
CREATE INDEX idx_parking_reservations_user ON public.parking_reservations(user_id);
CREATE INDEX idx_parking_reservations_space ON public.parking_reservations(space_id);
CREATE INDEX idx_ratings_ratee ON public.ratings(ratee_id);
CREATE INDEX idx_ratings_trip ON public.ratings(trip_id);

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER trg_carpool_trips_updated_at BEFORE UPDATE ON public.carpool_trips FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER trg_carpool_passengers_updated_at BEFORE UPDATE ON public.carpool_passengers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER trg_parking_spaces_updated_at BEFORE UPDATE ON public.parking_spaces FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
CREATE TRIGGER trg_parking_reservations_updated_at BEFORE UPDATE ON public.parking_reservations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Trigger: auto-create user profile + metrics on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
  );
  INSERT INTO public.user_metrics (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Trigger: update avg_rating when a new rating is inserted
CREATE OR REPLACE FUNCTION public.update_avg_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.users
  SET avg_rating = (
    SELECT ROUND(AVG(score)::numeric, 2)
    FROM public.ratings
    WHERE ratee_id = NEW.ratee_id
  )
  WHERE id = NEW.ratee_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_avg_rating
  AFTER INSERT ON public.ratings
  FOR EACH ROW EXECUTE FUNCTION public.update_avg_rating();

-- Trigger: free parking space when reservation is cancelled/completed
CREATE OR REPLACE FUNCTION public.sync_space_on_reservation_change()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('cancelled', 'completed') THEN
    UPDATE public.parking_spaces
    SET status = 'available'
    WHERE id = NEW.space_id;
  ELSIF NEW.status = 'active' AND OLD.status != 'active' THEN
    UPDATE public.parking_spaces
    SET status = 'reserved'
    WHERE id = NEW.space_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_space_on_reservation
  AFTER UPDATE ON public.parking_reservations
  FOR EACH ROW EXECUTE FUNCTION public.sync_space_on_reservation_change();
