-- Enable Row-Level Security on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carpool_trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carpool_passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_metrics ENABLE ROW LEVEL SECURITY;

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- USERS policies
CREATE POLICY "users_select_own_or_shared" ON public.users
  FOR SELECT USING (
    id = auth.uid()
    OR public.is_admin()
    OR id IN (
      SELECT driver_id FROM public.carpool_trips
      WHERE id IN (SELECT trip_id FROM public.carpool_passengers WHERE passenger_id = auth.uid())
    )
    OR id IN (
      SELECT passenger_id FROM public.carpool_passengers
      WHERE trip_id IN (SELECT id FROM public.carpool_trips WHERE driver_id = auth.uid())
    )
  );

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT WITH CHECK (id = auth.uid());

-- CARS policies
CREATE POLICY "cars_select_own_or_on_shared_trip" ON public.cars
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_admin()
    OR id IN (
      SELECT car_id FROM public.carpool_trips
      WHERE status IN ('open', 'full', 'in_progress')
    )
  );

CREATE POLICY "cars_insert_own" ON public.cars
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "cars_update_own" ON public.cars
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "cars_delete_own" ON public.cars
  FOR DELETE USING (user_id = auth.uid());

-- CARPOOL_TRIPS policies
CREATE POLICY "trips_select_all_authenticated" ON public.carpool_trips
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "trips_insert_driver" ON public.carpool_trips
  FOR INSERT WITH CHECK (driver_id = auth.uid());

CREATE POLICY "trips_update_driver_or_admin" ON public.carpool_trips
  FOR UPDATE USING (driver_id = auth.uid() OR public.is_admin());

CREATE POLICY "trips_delete_driver_or_admin" ON public.carpool_trips
  FOR DELETE USING (driver_id = auth.uid() OR public.is_admin());

-- CARPOOL_PASSENGERS policies
CREATE POLICY "passengers_select_involved" ON public.carpool_passengers
  FOR SELECT USING (
    passenger_id = auth.uid()
    OR trip_id IN (SELECT id FROM public.carpool_trips WHERE driver_id = auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "passengers_insert_self" ON public.carpool_passengers
  FOR INSERT WITH CHECK (passenger_id = auth.uid());

CREATE POLICY "passengers_update_driver_or_passenger" ON public.carpool_passengers
  FOR UPDATE USING (
    passenger_id = auth.uid()
    OR trip_id IN (SELECT id FROM public.carpool_trips WHERE driver_id = auth.uid())
    OR public.is_admin()
  );

-- PARKING_ZONES policies (all authenticated can read; only admin can write)
CREATE POLICY "zones_select_authenticated" ON public.parking_zones
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "zones_all_admin" ON public.parking_zones
  FOR ALL USING (public.is_admin());

-- PARKING_SPACES policies
CREATE POLICY "spaces_select_authenticated" ON public.parking_spaces
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "spaces_update_admin" ON public.parking_spaces
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "spaces_insert_admin" ON public.parking_spaces
  FOR INSERT WITH CHECK (public.is_admin());

-- PARKING_RESERVATIONS policies
CREATE POLICY "reservations_select_own_or_admin" ON public.parking_reservations
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "reservations_insert_own" ON public.parking_reservations
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "reservations_update_own_or_admin" ON public.parking_reservations
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());

-- RATINGS policies
CREATE POLICY "ratings_select_own_or_ratee" ON public.ratings
  FOR SELECT USING (
    rater_id = auth.uid()
    OR ratee_id = auth.uid()
    OR public.is_admin()
  );

CREATE POLICY "ratings_insert_rater" ON public.ratings
  FOR INSERT WITH CHECK (rater_id = auth.uid());

-- USER_METRICS policies
CREATE POLICY "metrics_select_own_or_admin" ON public.user_metrics
  FOR SELECT USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "metrics_update_own_or_admin" ON public.user_metrics
  FOR UPDATE USING (user_id = auth.uid() OR public.is_admin());
