-- ============================================================================
-- SMART PARKING 200 — Single-Level 200-Car Facility (Sections A–J, P001–P200)
-- Safe to run on top of existing schema or as a standalone upgrade.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. 10 Parking Sections (A–J), 20 spaces each = 200 total
CREATE TABLE IF NOT EXISTS public.parking_sections (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slot_range TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 20,
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.parking_sections (id, name, slot_range, capacity, hourly_rate)
SELECT
  chr(65 + n),
  'Section ' || chr(65 + n),
  'P' || lpad(((n * 20) + 1)::text, 3, '0') || '–P' || lpad(((n + 1) * 20)::text, 3, '0'),
  20,
  CASE
    WHEN n = 0 THEN 8.00 -- Section A (Closest to Main Entrance / VIP)
    WHEN n = 1 THEN 7.00 -- Section B (EV Fast Charging)
    ELSE 5.00            -- Sections C–J (Standard Covered)
  END
FROM generate_series(0, 9) AS n
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slot_range = EXCLUDED.slot_range,
  capacity = EXCLUDED.capacity,
  hourly_rate = EXCLUDED.hourly_rate;

-- 2. 200 Individually Numbered Parking Bays (P001–P200)
CREATE TABLE IF NOT EXISTS public.smart_parking_slots (
  id TEXT PRIMARY KEY,
  section_id TEXT NOT NULL REFERENCES public.parking_sections(id) ON DELETE CASCADE,
  slot_number TEXT NOT NULL UNIQUE,
  vehicle_type TEXT NOT NULL DEFAULT 'Car',
  status TEXT NOT NULL DEFAULT 'available'
    CHECK (status IN ('available', 'occupied', 'reserved', 'maintenance')),
  hourly_price NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.smart_parking_slots (id, section_id, slot_number, vehicle_type, status, hourly_price)
SELECT
  'P' || lpad(n::text, 3, '0'),
  chr(65 + ((n - 1) / 20)),
  'P' || lpad(n::text, 3, '0'),
  CASE
    WHEN n BETWEEN 21 AND 40 THEN 'Electric Vehicle'
    WHEN n BETWEEN 1 AND 20 THEN 'VIP / Sedan'
    ELSE 'Car'
  END,
  'available',
  CASE
    WHEN n BETWEEN 1 AND 20 THEN 8.00
    WHEN n BETWEEN 21 AND 40 THEN 7.00
    ELSE 5.00
  END
FROM generate_series(1, 200) AS n
ON CONFLICT (id) DO NOTHING;

-- 3. RLS Policies
ALTER TABLE public.parking_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.smart_parking_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read parking sections" ON public.parking_sections;
CREATE POLICY "Anyone can read parking sections"
  ON public.parking_sections FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Anyone can read smart parking slots" ON public.smart_parking_slots;
CREATE POLICY "Anyone can read smart parking slots"
  ON public.smart_parking_slots FOR SELECT USING (TRUE);

-- 4. Enable Realtime
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.smart_parking_slots;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
