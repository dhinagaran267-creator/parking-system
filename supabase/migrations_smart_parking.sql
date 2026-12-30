-- ============================================================================
-- PARKING SYSTEM — Smart 3D Parking Upgrade Migration
-- Adds parking_zones, parking_sessions, manager role, and Realtime support
-- ============================================================================

-- 1. Allow 'manager' (Parking Manager) role in profiles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('customer', 'manager', 'admin'));

-- 2. Parking Zones (Zone A, Zone B, Zone C, Zone D, VIP Parking, Electric Vehicle Parking)
CREATE TABLE IF NOT EXISTS public.parking_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_name TEXT NOT NULL UNIQUE,
  description TEXT,
  total_slots INTEGER NOT NULL DEFAULT 0,
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default 6 smart zones
INSERT INTO public.parking_zones (zone_name, description, total_slots, hourly_rate)
VALUES
  ('Zone A', 'Main Express Entry Bays — Closest to North Lobby', 12, 5.00),
  ('Zone B', 'Standard Covered Deck — All Passenger Vehicles', 12, 4.50),
  ('Zone C', 'Compact & Two-Wheeler Smart Bays', 10, 3.50),
  ('Zone D', 'Long-Stay & Fleet Mezzanine', 10, 4.00),
  ('VIP Parking', 'Priority Valet & Wide-Bay Executive Slots', 6, 12.00),
  ('Electric Vehicle Parking', 'High-Speed 150kW DC & Level-2 EV Charging Bays', 8, 7.50)
ON CONFLICT (zone_name) DO NOTHING;

-- 3. Extend parking_slots with optional zone_id & hourly_price
ALTER TABLE public.parking_slots
  ADD COLUMN IF NOT EXISTS zone_id UUID REFERENCES public.parking_zones(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS hourly_price NUMERIC(10, 2);

-- Allow 'Scooter' in vehicle_type constraints
ALTER TABLE public.parking_slots DROP CONSTRAINT IF EXISTS parking_slots_vehicle_type_check;
ALTER TABLE public.parking_slots ADD CONSTRAINT parking_slots_vehicle_type_check
  CHECK (vehicle_type IN ('Two-wheeler', 'Motorcycle', 'Scooter', 'Car', 'SUV', 'EV', 'Electric Vehicle', 'Accessible', 'Other'));

ALTER TABLE public.vehicles DROP CONSTRAINT IF EXISTS vehicles_vehicle_type_check;
ALTER TABLE public.vehicles ADD CONSTRAINT vehicles_vehicle_type_check
  CHECK (vehicle_type IN ('Two-wheeler', 'Motorcycle', 'Scooter', 'Car', 'SUV', 'EV', 'Electric Vehicle', 'Accessible', 'Other'));

-- 4. Live Parking Sessions (Gate Entry & Exit Management)
CREATE TABLE IF NOT EXISTS public.parking_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  slot_id UUID REFERENCES public.parking_slots(id) ON DELETE SET NULL,
  vehicle_number TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'Car',
  customer_name TEXT,
  entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMPTZ,
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  total_amount NUMERIC(10, 2) DEFAULT 0,
  session_status TEXT NOT NULL DEFAULT 'active' CHECK (session_status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_parking_sessions_status ON public.parking_sessions(session_status);
CREATE INDEX IF NOT EXISTS idx_parking_sessions_vehicle ON public.parking_sessions(vehicle_number);

-- Enable RLS on new tables
ALTER TABLE public.parking_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view parking zones" ON public.parking_zones;
CREATE POLICY "Public can view parking zones"
  ON public.parking_zones FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins and managers manage parking zones" ON public.parking_zones;
CREATE POLICY "Admins and managers manage parking zones"
  ON public.parking_zones FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'manager')));

DROP POLICY IF EXISTS "Admins and managers manage parking sessions" ON public.parking_sessions;
CREATE POLICY "Admins and managers manage parking sessions"
  ON public.parking_sessions FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('admin', 'manager')));

-- 5. Enable Supabase Realtime on live tables
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.parking_slots;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.parking_sessions;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
