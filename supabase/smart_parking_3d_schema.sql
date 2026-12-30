-- ============================================================================
-- SMART PARKING — Complete PostgreSQL Schema (200 Spaces, 2 VIP Floors)
-- NOTE: If you have an older conflicting `parking_slots` table (ERROR 42703:
--       column "floor_id" does not exist), run `supabase/reset.sql` first.
-- Tables: profiles, parking_floors, parking_slots, vehicles, reservations,
--         parking_sessions, payments, entry_exit_logs
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'manager')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Parking Floors (2 floors × 100 VIP spaces = 200 total)
CREATE TABLE IF NOT EXISTS public.parking_floors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  level_order INTEGER NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 100,
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 80.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.parking_floors (id, name, level_order, capacity, hourly_rate)
VALUES
  ('G',   'Ground VIP Floor', 0, 100, 80.00),
  ('VIP', 'VIP Upper Deck',   1, 100, 120.00)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  capacity = EXCLUDED.capacity,
  hourly_rate = EXCLUDED.hourly_rate;

-- 3. Parking Slots (200 unique spaces: G-001..G-100, VIP-101..VIP-200)
CREATE TABLE IF NOT EXISTS public.parking_slots (
  id TEXT PRIMARY KEY,
  floor_id TEXT NOT NULL REFERENCES public.parking_floors(id) ON DELETE CASCADE,
  slot_number TEXT NOT NULL UNIQUE,
  vehicle_type TEXT NOT NULL DEFAULT 'VIP Car' CHECK (vehicle_type IN ('Car', 'SUV', 'EV', 'Motorcycle', 'VIP Car', 'VIP EV', 'VIP Luxury')),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'reserved', 'maintenance')),
  hourly_price NUMERIC(10, 2) NOT NULL DEFAULT 80.00,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.parking_slots (id, floor_id, slot_number, vehicle_type, status, hourly_price)
SELECT
  'P' || lpad(n::text, 3, '0'),
  CASE WHEN n <= 100 THEN 'G' ELSE 'VIP' END,
  CASE
    WHEN n <= 100 THEN 'G-'   || lpad(n::text, 3, '0')
    ELSE               'VIP-' || lpad(n::text, 3, '0')
  END,
  CASE
    WHEN n > 100 THEN 'VIP Luxury'
    WHEN n % 4 = 0 THEN 'VIP EV'
    ELSE 'VIP Car'
  END,
  'available',
  CASE WHEN n <= 100 THEN 80.00 ELSE 120.00 END
FROM generate_series(1, 200) AS n
ON CONFLICT (id) DO NOTHING;

-- 4. Vehicles
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  plate_number TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  color TEXT DEFAULT 'Black',
  vehicle_type TEXT NOT NULL DEFAULT 'Car' CHECK (vehicle_type IN ('Car', 'SUV', 'EV', 'Motorcycle')),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, plate_number)
);

-- 5. Reservations
CREATE TABLE IF NOT EXISTS public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slot_id TEXT NOT NULL REFERENCES public.parking_slots(id) ON DELETE RESTRICT,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_plate TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_time > start_time)
);

-- 6. Parking Sessions
CREATE TABLE IF NOT EXISTS public.parking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_id TEXT REFERENCES public.parking_slots(id) ON DELETE SET NULL,
  vehicle_plate TEXT NOT NULL,
  entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMPTZ,
  total_fee NUMERIC(10, 2) DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed'))
);

-- 7. Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  method TEXT NOT NULL DEFAULT 'Card',
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('pending', 'paid', 'refunded', 'failed')),
  transaction_ref TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Entry & Exit Logs
CREATE TABLE IF NOT EXISTS public.entry_exit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_plate TEXT NOT NULL,
  slot_id TEXT REFERENCES public.parking_slots(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('entry', 'exit')),
  gate_name TEXT NOT NULL DEFAULT 'Main Gate',
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_slots_floor ON public.parking_slots(floor_id);
CREATE INDEX IF NOT EXISTS idx_slots_status ON public.parking_slots(status);
CREATE INDEX IF NOT EXISTS idx_res_slot_time ON public.reservations(slot_id, start_time, end_time);
CREATE INDEX IF NOT EXISTS idx_res_user ON public.reservations(user_id);

-- Atomic Reservation Function (prevents double bookings under concurrency)
CREATE OR REPLACE FUNCTION public.create_reservation_safe(
  p_slot_id TEXT,
  p_vehicle_plate TEXT,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ,
  p_amount NUMERIC
) RETURNS public.reservations
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_conflict BOOLEAN;
  v_slot_status TEXT;
  v_code TEXT;
  v_res public.reservations;
BEGIN
  SELECT status INTO v_slot_status FROM public.parking_slots WHERE id = p_slot_id FOR UPDATE;
  IF v_slot_status IS NULL THEN
    RAISE EXCEPTION 'Parking slot % not found', p_slot_id;
  END IF;
  IF v_slot_status = 'maintenance' THEN
    RAISE EXCEPTION 'Slot % is under maintenance', p_slot_id;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.reservations
    WHERE slot_id = p_slot_id
      AND status IN ('pending', 'confirmed', 'active')
      AND start_time < p_end_time
      AND end_time > p_start_time
  ) INTO v_conflict;

  IF v_conflict THEN
    RAISE EXCEPTION 'Slot % is already reserved for that time window', p_slot_id;
  END IF;

  v_code := 'SP3D-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));

  INSERT INTO public.reservations (
    booking_code, user_id, slot_id, vehicle_plate, start_time, end_time, total_amount, status
  ) VALUES (
    v_code, auth.uid(), p_slot_id, upper(p_vehicle_plate), p_start_time, p_end_time, p_amount, 'confirmed'
  ) RETURNING * INTO v_res;

  UPDATE public.parking_slots SET status = 'reserved', updated_at = NOW() WHERE id = p_slot_id;
  RETURN v_res;
END;
$$;

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_floors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entry_exit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read floors" ON public.parking_floors;
CREATE POLICY "Public read floors" ON public.parking_floors FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read slots" ON public.parking_slots;
CREATE POLICY "Public read slots" ON public.parking_slots FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins manage slots" ON public.parking_slots;
CREATE POLICY "Admins manage slots" ON public.parking_slots FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'manager')));

DROP POLICY IF EXISTS "Own profile read" ON public.profiles;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "Own profile update" ON public.profiles;
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE USING (id = auth.uid());

DROP POLICY IF EXISTS "Own vehicles all" ON public.vehicles;
CREATE POLICY "Own vehicles all" ON public.vehicles FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Own reservations read" ON public.reservations;
CREATE POLICY "Own reservations read" ON public.reservations FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Own reservations insert" ON public.reservations;
CREATE POLICY "Own reservations insert" ON public.reservations FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Own payments read" ON public.payments;
CREATE POLICY "Own payments read" ON public.payments FOR SELECT USING (user_id = auth.uid());

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)), NEW.email, 'customer')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Realtime on live tables
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.parking_slots;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.reservations;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
