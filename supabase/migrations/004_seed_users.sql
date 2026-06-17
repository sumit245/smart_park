-- ============================================================
-- SEED: Test users, cars, trips, reservations
-- Run AFTER 001, 002, 003 migrations
-- All users have password: Password123!
-- ============================================================

-- 1. Insert auth users (bypasses email confirmation)
-- Token columns must be '' not NULL — GoTrue scans them as Go string (not *string)
-- Password uses bcrypt cost 10 to match GoTrue's expected format
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password,
  email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data,
  is_super_admin, aud, role,
  confirmation_token, recovery_token, email_change_token_new,
  email_change, phone_change, phone_change_token, reauthentication_token
)
VALUES
  (
    '11111111-1111-1111-1111-111111111111',
    '00000000-0000-0000-0000-000000000000',
    'admin@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Sarah Admin"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '22222222-2222-2222-2222-222222222222',
    '00000000-0000-0000-0000-000000000000',
    'alice.martin@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Alice Martin"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '33333333-3333-3333-3333-333333333333',
    '00000000-0000-0000-0000-000000000000',
    'bob.chen@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Bob Chen"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '44444444-4444-4444-4444-444444444444',
    '00000000-0000-0000-0000-000000000000',
    'carla.diaz@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Carla Diaz"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '55555555-5555-5555-5555-555555555555',
    '00000000-0000-0000-0000-000000000000',
    'david.kim@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"David Kim"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '66666666-6666-6666-6666-666666666666',
    '00000000-0000-0000-0000-000000000000',
    'emma.wilson@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Emma Wilson"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  ),
  (
    '77777777-7777-7777-7777-777777777777',
    '00000000-0000-0000-0000-000000000000',
    'frank.jones@company.com',
    crypt('Password123!', gen_salt('bf', 10)),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Frank Jones"}',
    false, 'authenticated', 'authenticated',
    '', '', '', '', '', '', ''
  )
ON CONFLICT (id) DO NOTHING;

-- 2. Also add identities so login works
INSERT INTO auth.identities (
  id, user_id, identity_data, provider, provider_id,
  last_sign_in_at, created_at, updated_at
)
VALUES
  ('11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111',
   '{"sub":"11111111-1111-1111-1111-111111111111","email":"admin@company.com"}',
   'email', '11111111-1111-1111-1111-111111111111', NOW(), NOW(), NOW()),
  ('22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222',
   '{"sub":"22222222-2222-2222-2222-222222222222","email":"alice.martin@company.com"}',
   'email', '22222222-2222-2222-2222-222222222222', NOW(), NOW(), NOW()),
  ('33333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333',
   '{"sub":"33333333-3333-3333-3333-333333333333","email":"bob.chen@company.com"}',
   'email', '33333333-3333-3333-3333-333333333333', NOW(), NOW(), NOW()),
  ('44444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444',
   '{"sub":"44444444-4444-4444-4444-444444444444","email":"carla.diaz@company.com"}',
   'email', '44444444-4444-4444-4444-444444444444', NOW(), NOW(), NOW()),
  ('55555555-5555-5555-5555-555555555555', '55555555-5555-5555-5555-555555555555',
   '{"sub":"55555555-5555-5555-5555-555555555555","email":"david.kim@company.com"}',
   'email', '55555555-5555-5555-5555-555555555555', NOW(), NOW(), NOW()),
  ('66666666-6666-6666-6666-666666666666', '66666666-6666-6666-6666-666666666666',
   '{"sub":"66666666-6666-6666-6666-666666666666","email":"emma.wilson@company.com"}',
   'email', '66666666-6666-6666-6666-666666666666', NOW(), NOW(), NOW()),
  ('77777777-7777-7777-7777-777777777777', '77777777-7777-7777-7777-777777777777',
   '{"sub":"77777777-7777-7777-7777-777777777777","email":"frank.jones@company.com"}',
   'email', '77777777-7777-7777-7777-777777777777', NOW(), NOW(), NOW())
ON CONFLICT (provider, provider_id) DO NOTHING;

-- 3. Insert public user profiles
INSERT INTO public.users (id, email, full_name, phone, role, avg_rating, created_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'admin@company.com',    'Sarah Admin',   '+351 910 000 001', 'admin',    5.0, NOW() - INTERVAL '90 days'),
  ('22222222-2222-2222-2222-222222222222', 'alice.martin@company.com', 'Alice Martin', '+351 910 000 002', 'employee', 4.8, NOW() - INTERVAL '80 days'),
  ('33333333-3333-3333-3333-333333333333', 'bob.chen@company.com',    'Bob Chen',      '+351 910 000 003', 'employee', 4.5, NOW() - INTERVAL '75 days'),
  ('44444444-4444-4444-4444-444444444444', 'carla.diaz@company.com',  'Carla Diaz',   '+351 910 000 004', 'employee', 4.9, NOW() - INTERVAL '60 days'),
  ('55555555-5555-5555-5555-555555555555', 'david.kim@company.com',   'David Kim',     '+351 910 000 005', 'employee', 4.2, NOW() - INTERVAL '45 days'),
  ('66666666-6666-6666-6666-666666666666', 'emma.wilson@company.com', 'Emma Wilson',  '+351 910 000 006', 'employee', 4.7, NOW() - INTERVAL '30 days'),
  ('77777777-7777-7777-7777-777777777777', 'frank.jones@company.com', 'Frank Jones',  '+351 910 000 007', 'employee', 3.9, NOW() - INTERVAL '20 days')
ON CONFLICT (id) DO NOTHING;

-- 4. Insert user metrics
INSERT INTO public.user_metrics (user_id, total_trips, total_carpools, avg_rating, co2_saved_kg)
VALUES
  ('11111111-1111-1111-1111-111111111111', 0,  0,  5.0, 0.0),
  ('22222222-2222-2222-2222-222222222222', 42, 38, 4.8, 318.6),
  ('33333333-3333-3333-3333-333333333333', 31, 25, 4.5, 236.3),
  ('44444444-4444-4444-4444-444444444444', 58, 52, 4.9, 441.7),
  ('55555555-5555-5555-5555-555555555555', 18, 12, 4.2, 136.8),
  ('66666666-6666-6666-6666-666666666666', 27, 20, 4.7, 205.2),
  ('77777777-7777-7777-7777-777777777777', 9,  5,  3.9,  68.4)
ON CONFLICT (user_id) DO NOTHING;

-- 5. Insert cars
INSERT INTO public.cars (id, user_id, make, model, year, license_plate, color, seats)
VALUES
  (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'Volkswagen', 'Golf',    2021, '55-AB-12', 'White',  5),
  (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', 'Renault',   'Clio',    2020, '78-CD-34', 'Blue',   5),
  (gen_random_uuid(), '44444444-4444-4444-4444-444444444444', 'Tesla',     'Model 3', 2023, '12-EF-56', 'Black',  5),
  (gen_random_uuid(), '55555555-5555-5555-5555-555555555555', 'Ford',      'Focus',   2019, '99-GH-78', 'Silver', 5),
  (gen_random_uuid(), '77777777-7777-7777-7777-777777777777', 'BMW',       '3 Series',2022, '34-IJ-90', 'Grey',   5);

-- 6. Insert some open carpool trips (next 5 days)
WITH alice_car AS (SELECT id FROM public.cars WHERE user_id='22222222-2222-2222-2222-222222222222' LIMIT 1),
     carla_car AS (SELECT id FROM public.cars WHERE user_id='44444444-4444-4444-4444-444444444444' LIMIT 1)
INSERT INTO public.carpool_trips (id, driver_id, car_id, departure_city, destination_city, departure_time, available_seats, status)
SELECT
  gen_random_uuid(),
  driver_id,
  car_id,
  departure_city,
  'HQ City',
  departure_time,
  3,
  'open'
FROM (VALUES
  ('22222222-2222-2222-2222-222222222222'::uuid, (SELECT id FROM alice_car), 'Old City', NOW() + INTERVAL '1 day 08:00'),
  ('22222222-2222-2222-2222-222222222222'::uuid, (SELECT id FROM alice_car), 'Old City', NOW() + INTERVAL '2 days 08:00'),
  ('44444444-4444-4444-4444-444444444444'::uuid, (SELECT id FROM carla_car), 'Old City', NOW() + INTERVAL '1 day 07:30'),
  ('44444444-4444-4444-4444-444444444444'::uuid, (SELECT id FROM carla_car), 'Old City', NOW() + INTERVAL '3 days 08:00')
) AS t(driver_id, car_id, departure_city, departure_time);

-- 7. Reserve some parking spaces
UPDATE public.parking_spaces
SET status = 'reserved'
WHERE space_number IN ('A01', 'A03', 'A07', 'B02', 'B05', 'B11', 'C04', 'C09');

UPDATE public.parking_spaces
SET status = 'occupied'
WHERE space_number IN ('A02', 'A05', 'A09', 'B01', 'B08', 'C02', 'C06', 'C15');

-- 8. Insert parking reservations for today
INSERT INTO public.parking_reservations (user_id, space_id, reserved_from, reserved_until, status)
SELECT
  u.user_id,
  ps.id,
  NOW(),
  NOW() + INTERVAL '8 hours',
  'active'
FROM (VALUES
  ('22222222-2222-2222-2222-222222222222'::uuid, 'A01'),
  ('33333333-3333-3333-3333-333333333333'::uuid, 'A03'),
  ('44444444-4444-4444-4444-444444444444'::uuid, 'B02'),
  ('55555555-5555-5555-5555-555555555555'::uuid, 'B05')
) AS u(user_id, space_number)
JOIN public.parking_spaces ps ON ps.space_number = u.space_number
ON CONFLICT DO NOTHING;

-- 9. Insert some ratings
INSERT INTO public.ratings (rater_id, ratee_id, score, review_text)
VALUES
  ('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 5, 'Great driver, very punctual!'),
  ('55555555-5555-5555-5555-555555555555', '44444444-4444-4444-4444-444444444444', 5, 'Smooth ride in the Tesla, highly recommend.'),
  ('22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 4, 'Nice passenger, always on time.'),
  ('44444444-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555', 4, 'Good conversation, friendly.')
ON CONFLICT DO NOTHING;
