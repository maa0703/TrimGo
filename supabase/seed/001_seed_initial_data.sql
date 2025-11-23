-- Seed Data: Initial Data for TrimGo
-- Description: Seeds categories, sample barbers, shops, services, and availability
-- Run this AFTER all migrations (001-018) are complete
-- Run this in your Supabase SQL Editor

-- ============================================================================
-- 1. CATEGORIES
-- ============================================================================
-- Insert service categories
INSERT INTO public.categories (name, slug, icon, display_order, is_active) VALUES
  ('Fades', 'fades', 'scissors', 1, true),
  ('Beard Trim', 'beard-trim', 'razor', 2, true),
  ('Classic Cuts', 'classic-cuts', 'comb', 3, true),
  ('Premium Cuts', 'premium-cuts', 'star', 4, true),
  ('Kids Cuts', 'kids-cuts', 'child', 5, true),
  ('Add-ons', 'add-ons', 'plus', 6, true)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 2. SAMPLE BARBERS
-- ============================================================================
-- Insert sample barbers (without user_id - they can be linked later)
INSERT INTO public.barbers (
  name,
  email,
  phone,
  bio,
  is_verified,
  is_active,
  rating_average,
  total_reviews,
  total_bookings,
  share_link,
  location_latitude,
  location_longitude,
  service_radius_km
) VALUES
  (
    'Marcus Johnson',
    'marcus.johnson@trimgo.com',
    '+33123456789',
    'Professional barber with 10+ years of experience. Specialized in fades and modern cuts. Available for at-home and in-shop services.',
    true,
    true,
    4.8,
    127,
    342,
    'trimgo.com/barber/marcus-johnson',
    48.8566, -- Paris coordinates (example)
    2.3522,
    15
  ),
  (
    'Ahmed Benali',
    'ahmed.benali@trimgo.com',
    '+33987654321',
    'Expert in classic and premium cuts. Known for attention to detail and customer satisfaction.',
    true,
    true,
    4.9,
    89,
    201,
    'trimgo.com/barber/ahmed-benali',
    48.8606,
    2.3376,
    12
  ),
  (
    'David Martinez',
    'david.martinez@trimgo.com',
    '+33555666777',
    'Specialized in beard trims and kids cuts. Friendly and patient with all ages.',
    true,
    true,
    4.7,
    156,
    289,
    'trimgo.com/barber/david-martinez',
    48.8516,
    2.3442,
    10
  ),
  (
    'James Wilson',
    'james.wilson@trimgo.com',
    '+33888999000',
    'Master barber offering premium cuts and styling. Available for special events and regular appointments.',
    false, -- Not verified yet (for testing)
    true,
    4.6,
    45,
    78,
    'trimgo.com/barber/james-wilson',
    48.8616,
    2.3522,
    8
  )
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- 3. SAMPLE SHOPS
-- ============================================================================
-- Insert sample barbershops
INSERT INTO public.shops (
  name,
  address,
  city,
  postal_code,
  country,
  latitude,
  longitude,
  phone,
  email,
  opening_hours,
  is_active
) VALUES
  (
    'TrimGo Central',
    '123 Champs-Élysées',
    'Paris',
    '75008',
    'France',
    48.8698,
    2.3081,
    '+33111111111',
    'central@trimgo.com',
    '{
      "monday": {"open": "09:00", "close": "19:00"},
      "tuesday": {"open": "09:00", "close": "19:00"},
      "wednesday": {"open": "09:00", "close": "19:00"},
      "thursday": {"open": "09:00", "close": "19:00"},
      "friday": {"open": "09:00", "close": "20:00"},
      "saturday": {"open": "10:00", "close": "18:00"},
      "sunday": {"open": "11:00", "close": "17:00"}
    }'::jsonb,
    true
  ),
  (
    'Elite Barbershop',
    '456 Rue de Rivoli',
    'Paris',
    '75001',
    'France',
    48.8606,
    2.3376,
    '+33222222222',
    'elite@trimgo.com',
    '{
      "monday": {"open": "08:00", "close": "20:00"},
      "tuesday": {"open": "08:00", "close": "20:00"},
      "wednesday": {"open": "08:00", "close": "20:00"},
      "thursday": {"open": "08:00", "close": "20:00"},
      "friday": {"open": "08:00", "close": "21:00"},
      "saturday": {"open": "09:00", "close": "19:00"},
      "sunday": {"open": "10:00", "close": "18:00"}
    }'::jsonb,
    true
  ),
  (
    'Classic Cuts Studio',
    '789 Boulevard Saint-Germain',
    'Paris',
    '75006',
    'France',
    48.8516,
    2.3442,
    '+33333333333',
    'classic@trimgo.com',
    '{
      "monday": {"open": "10:00", "close": "18:00"},
      "tuesday": {"open": "10:00", "close": "18:00"},
      "wednesday": {"open": "10:00", "close": "18:00"},
      "thursday": {"open": "10:00", "close": "18:00"},
      "friday": {"open": "10:00", "close": "19:00"},
      "saturday": {"open": "09:00", "close": "17:00"},
      "sunday": null
    }'::jsonb,
    true
  )
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 4. BARBER-SHOP RELATIONSHIPS
-- ============================================================================
-- Link barbers to shops
INSERT INTO public.barber_shops (barber_id, shop_id, is_primary)
SELECT 
  b.id,
  s.id,
  CASE WHEN s.name = 'TrimGo Central' THEN true ELSE false END
FROM public.barbers b
CROSS JOIN public.shops s
WHERE b.name IN ('Marcus Johnson', 'Ahmed Benali', 'David Martinez')
  AND s.name IN ('TrimGo Central', 'Elite Barbershop')
ON CONFLICT (barber_id, shop_id) DO NOTHING;

-- Add James Wilson to Classic Cuts Studio
INSERT INTO public.barber_shops (barber_id, shop_id, is_primary)
SELECT b.id, s.id, true
FROM public.barbers b, public.shops s
WHERE b.name = 'James Wilson' AND s.name = 'Classic Cuts Studio'
ON CONFLICT (barber_id, shop_id) DO NOTHING;

-- ============================================================================
-- 5. SERVICES
-- ============================================================================
-- Insert services for each barber
-- Note: We'll use subqueries to get category and barber IDs

-- Marcus Johnson Services
INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'High Fade',
  'Modern high fade with clean lines and precision cutting',
  45,
  35.00,
  25.00,
  true,
  true,
  true,
  1
FROM public.barbers b, public.categories c
WHERE b.name = 'Marcus Johnson' AND c.slug = 'fades'
ON CONFLICT DO NOTHING;

INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Low Fade',
  'Classic low fade with tapered sides',
  40,
  30.00,
  22.00,
  true,
  true,
  true,
  2
FROM public.barbers b, public.categories c
WHERE b.name = 'Marcus Johnson' AND c.slug = 'fades'
ON CONFLICT DO NOTHING;

INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Beard Trim & Shape',
  'Professional beard trimming and shaping',
  30,
  25.00,
  18.00,
  true,
  true,
  true,
  3
FROM public.barbers b, public.categories c
WHERE b.name = 'Marcus Johnson' AND c.slug = 'beard-trim'
ON CONFLICT DO NOTHING;

-- Ahmed Benali Services
INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Classic Gentleman Cut',
  'Traditional gentleman''s haircut with side part',
  50,
  40.00,
  30.00,
  true,
  true,
  true,
  1
FROM public.barbers b, public.categories c
WHERE b.name = 'Ahmed Benali' AND c.slug = 'classic-cuts'
ON CONFLICT DO NOTHING;

INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Premium Styling',
  'Premium cut with styling and product application',
  60,
  55.00,
  45.00,
  true,
  true,
  true,
  2
FROM public.barbers b, public.categories c
WHERE b.name = 'Ahmed Benali' AND c.slug = 'premium-cuts'
ON CONFLICT DO NOTHING;

-- David Martinez Services
INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Full Beard Grooming',
  'Complete beard grooming with trim, shape, and styling',
  35,
  28.00,
  20.00,
  true,
  true,
  true,
  1
FROM public.barbers b, public.categories c
WHERE b.name = 'David Martinez' AND c.slug = 'beard-trim'
ON CONFLICT DO NOTHING;

INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Kids Haircut',
  'Fun and friendly haircut for children (ages 3-12)',
  30,
  22.00,
  15.00,
  true,
  true,
  true,
  2
FROM public.barbers b, public.categories c
WHERE b.name = 'David Martinez' AND c.slug = 'kids-cuts'
ON CONFLICT DO NOTHING;

-- James Wilson Services
INSERT INTO public.services (
  barber_id,
  category_id,
  name,
  description,
  duration_minutes,
  price_at_home,
  price_in_shop,
  is_available_at_home,
  is_available_in_shop,
  is_active,
  display_order
)
SELECT 
  b.id,
  c.id,
  'Premium Signature Cut',
  'Exclusive premium cut with consultation and styling',
  75,
  65.00,
  55.00,
  true,
  true,
  true,
  1
FROM public.barbers b, public.categories c
WHERE b.name = 'James Wilson' AND c.slug = 'premium-cuts'
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 6. AVAILABILITY SLOTS
-- ============================================================================
-- Create availability for barbers (Monday-Friday, 9 AM - 6 PM)
-- Note: Using subqueries to get barber IDs

-- Marcus Johnson Availability (Monday-Friday)
INSERT INTO public.availability_slots (barber_id, day_of_week, start_time, end_time, is_available_at_home, is_available_in_shop)
SELECT 
  b.id,
  day,
  '09:00'::time,
  '18:00'::time,
  true,
  true
FROM public.barbers b
CROSS JOIN generate_series(1, 5) AS day -- Monday (1) to Friday (5)
WHERE b.name = 'Marcus Johnson'
ON CONFLICT (barber_id, day_of_week, start_time, end_time) DO NOTHING;

-- Saturday availability for Marcus
INSERT INTO public.availability_slots (barber_id, day_of_week, start_time, end_time, is_available_at_home, is_available_in_shop)
SELECT 
  b.id,
  6, -- Saturday
  '10:00'::time,
  '16:00'::time,
  true,
  true
FROM public.barbers b
WHERE b.name = 'Marcus Johnson'
ON CONFLICT (barber_id, day_of_week, start_time, end_time) DO NOTHING;

-- Ahmed Benali Availability (Monday-Friday)
INSERT INTO public.availability_slots (barber_id, day_of_week, start_time, end_time, is_available_at_home, is_available_in_shop)
SELECT 
  b.id,
  day,
  '09:00'::time,
  '18:00'::time,
  true,
  true
FROM public.barbers b
CROSS JOIN generate_series(1, 5) AS day
WHERE b.name = 'Ahmed Benali'
ON CONFLICT (barber_id, day_of_week, start_time, end_time) DO NOTHING;

-- David Martinez Availability (Monday-Saturday)
INSERT INTO public.availability_slots (barber_id, day_of_week, start_time, end_time, is_available_at_home, is_available_in_shop)
SELECT 
  b.id,
  day,
  '09:00'::time,
  '17:00'::time,
  true,
  true
FROM public.barbers b
CROSS JOIN generate_series(1, 6) AS day -- Monday to Saturday
WHERE b.name = 'David Martinez'
ON CONFLICT (barber_id, day_of_week, start_time, end_time) DO NOTHING;

-- James Wilson Availability (Monday-Friday, in-shop only)
INSERT INTO public.availability_slots (barber_id, day_of_week, start_time, end_time, is_available_at_home, is_available_in_shop)
SELECT 
  b.id,
  day,
  '10:00'::time,
  '18:00'::time,
  false, -- Not available at home
  true  -- Only in shop
FROM public.barbers b
CROSS JOIN generate_series(1, 5) AS day
WHERE b.name = 'James Wilson'
ON CONFLICT (barber_id, day_of_week, start_time, end_time) DO NOTHING;

-- ============================================================================
-- VERIFICATION QUERIES (Optional - run these to verify seed data)
-- ============================================================================

-- Check categories
-- SELECT * FROM public.categories ORDER BY display_order;

-- Check barbers
-- SELECT name, email, is_verified, rating_average, total_reviews FROM public.barbers;

-- Check shops
-- SELECT name, city, phone FROM public.shops;

-- Check services count per barber
-- SELECT b.name, COUNT(s.id) as service_count
-- FROM public.barbers b
-- LEFT JOIN public.services s ON s.barber_id = b.id
-- GROUP BY b.name;

-- Check availability
-- SELECT b.name, COUNT(a.id) as availability_slots
-- FROM public.barbers b
-- LEFT JOIN public.availability_slots a ON a.barber_id = b.id
-- GROUP BY b.name;

