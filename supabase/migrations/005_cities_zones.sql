-- ============================================================
-- Cities + Areas (carpool geographic routing)
-- ============================================================

-- Cities table — admin managed master list
CREATE TABLE public.cities (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR NOT NULL UNIQUE,
  state       VARCHAR,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Areas table — user-created sub-locations within a city
-- (e.g. "Sector 15", "DLF Phase 2", "Cyber Hub")
CREATE TABLE public.areas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id     UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name        VARCHAR NOT NULL,
  created_by  UUID REFERENCES public.users(id) ON DELETE SET NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(city_id, name)
);

-- Extend carpool_trips with structured geographic columns
-- (departure_city / destination_city TEXT cols kept for backward compat)
ALTER TABLE public.carpool_trips
  ADD COLUMN IF NOT EXISTS departure_city_id   UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS destination_city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS departure_area      VARCHAR,
  ADD COLUMN IF NOT EXISTS destination_area    VARCHAR;

-- ── RLS ─────────────────────────────────────────────────────

ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
-- All authenticated users can read active cities
CREATE POLICY "cities_read_active" ON public.cities
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
-- Only admins can write cities
CREATE POLICY "cities_admin_write" ON public.cities
  FOR ALL USING (public.is_admin());

ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
-- Authenticated users can read all areas
CREATE POLICY "areas_read" ON public.areas
  FOR SELECT USING (auth.uid() IS NOT NULL);
-- Users can insert areas they create
CREATE POLICY "areas_insert_own" ON public.areas
  FOR INSERT WITH CHECK (created_by = auth.uid());
-- Admins can do everything (verify, delete)
CREATE POLICY "areas_admin_all" ON public.areas
  FOR ALL USING (public.is_admin());

-- ── Seed initial cities ──────────────────────────────────────

INSERT INTO public.cities (name, state) VALUES
  ('Noida',        'Uttar Pradesh'),
  ('Gurugram',     'Haryana'),
  ('Delhi',        'Delhi'),
  ('Faridabad',    'Haryana'),
  ('Ghaziabad',    'Uttar Pradesh'),
  ('Greater Noida','Uttar Pradesh'),
  ('Navi Mumbai',  'Maharashtra'),
  ('Pune',         'Maharashtra'),
  ('Hyderabad',    'Telangana'),
  ('Bengaluru',    'Karnataka')
ON CONFLICT (name) DO NOTHING;
