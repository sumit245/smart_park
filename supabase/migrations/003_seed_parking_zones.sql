-- Seed HQ parking zones and spaces
INSERT INTO public.parking_zones (id, zone_name, zone_code, description, total_spaces) VALUES
  ('a1b2c3d4-0001-0000-0000-000000000001', 'Zone A - Ground Floor', 'A', 'Main entrance level parking', 20),
  ('a1b2c3d4-0002-0000-0000-000000000002', 'Zone B - Level 1', 'B', 'First floor covered parking', 20),
  ('a1b2c3d4-0003-0000-0000-000000000003', 'Zone C - Outdoor', 'C', 'Open air parking area', 20);

-- Zone A spaces (A01-A20, A01-A04 are disabled-access)
INSERT INTO public.parking_spaces (zone_id, space_number, is_disabled_access, status)
SELECT
  'a1b2c3d4-0001-0000-0000-000000000001',
  'A' || LPAD(n::text, 2, '0'),
  n <= 4,
  'available'
FROM generate_series(1, 20) AS n;

-- Zone B spaces (B01-B20)
INSERT INTO public.parking_spaces (zone_id, space_number, is_disabled_access, status)
SELECT
  'a1b2c3d4-0002-0000-0000-000000000002',
  'B' || LPAD(n::text, 2, '0'),
  FALSE,
  'available'
FROM generate_series(1, 20) AS n;

-- Zone C spaces (C01-C20)
INSERT INTO public.parking_spaces (zone_id, space_number, is_disabled_access, status)
SELECT
  'a1b2c3d4-0003-0000-0000-000000000003',
  'C' || LPAD(n::text, 2, '0'),
  FALSE,
  'available'
FROM generate_series(1, 20) AS n;
