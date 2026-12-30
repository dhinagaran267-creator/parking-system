-- ============================================================================
-- ParkingSystem — Complete Supabase PostgreSQL Schema, RLS, Functions & Triggers
-- ============================================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- 1.1 Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Parking Areas
CREATE TABLE IF NOT EXISTS public.parking_areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Metro City',
  description TEXT,
  image_url TEXT,
  total_capacity INTEGER NOT NULL CHECK (total_capacity > 0),
  hourly_price NUMERIC(10, 2) NOT NULL CHECK (hourly_price >= 0),
  operating_hours TEXT NOT NULL DEFAULT '24/7',
  vehicle_types TEXT[] NOT NULL DEFAULT ARRAY['Car', 'SUV', 'EV', 'Motorcycle'],
  facilities TEXT[] NOT NULL DEFAULT ARRAY['24/7 CCTV', 'EV Charging', 'Covered Parking', 'Security Guard'],
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 Parking Slots
CREATE TABLE IF NOT EXISTS public.parking_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parking_area_id UUID NOT NULL REFERENCES public.parking_areas(id) ON DELETE CASCADE,
  slot_number TEXT NOT NULL,
  floor TEXT NOT NULL DEFAULT 'Level 1',
  vehicle_type TEXT NOT NULL DEFAULT 'Car' CHECK (vehicle_type IN ('Two-wheeler', 'Motorcycle', 'Car', 'SUV', 'EV', 'Accessible', 'Other')),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'occupied', 'maintenance')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_slot_per_area UNIQUE (parking_area_id, slot_number)
);

-- 1.4 Vehicles
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vehicle_type TEXT NOT NULL DEFAULT 'Car' CHECK (vehicle_type IN ('Two-wheeler', 'Motorcycle', 'Car', 'SUV', 'EV', 'Accessible', 'Other')),
  registration_number TEXT NOT NULL,
  make_model TEXT,
  color TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_vehicle_per_user UNIQUE (user_id, registration_number)
);

-- 1.5 Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parking_area_id UUID NOT NULL REFERENCES public.parking_areas(id) ON DELETE RESTRICT,
  parking_slot_id UUID NOT NULL REFERENCES public.parking_slots(id) ON DELETE RESTRICT,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  vehicle_type TEXT NOT NULL,
  vehicle_number TEXT NOT NULL,
  booking_date DATE NOT NULL,
  entry_time TIME NOT NULL,
  exit_time TIME NOT NULL,
  start_timestamp TIMESTAMPTZ NOT NULL,
  end_timestamp TIMESTAMPTZ NOT NULL,
  total_hours NUMERIC(6, 2) NOT NULL CHECK (total_hours > 0),
  hourly_rate NUMERIC(10, 2) NOT NULL CHECK (hourly_rate >= 0),
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'active', 'completed', 'cancelled')),
  qr_token TEXT NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  notes TEXT,
  entered_at TIMESTAMPTZ,
  exited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_booking_window CHECK (end_timestamp > start_timestamp)
);

-- 1.6 Payments (never stores raw card details)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_method TEXT NOT NULL DEFAULT 'Online Checkout',
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('pending', 'paid', 'refunded', 'failed')),
  transaction_ref TEXT NOT NULL UNIQUE,
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system' CHECK (type IN ('booking', 'cancellation', 'reminder', 'status', 'system')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  related_booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.8 Admin Activity Logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.9 Platform Settings (single-row global configuration)
CREATE TABLE IF NOT EXISTS public.platform_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  website_name TEXT NOT NULL DEFAULT 'ParkingSystem',
  logo_url TEXT,
  contact_email TEXT NOT NULL DEFAULT 'support@parkingsystem.io',
  contact_phone TEXT NOT NULL DEFAULT '+1 (800) 555-PARK',
  contact_address TEXT NOT NULL DEFAULT '250 Market Street, Suite 400, Metro City',
  default_hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 5.00,
  currency TEXT NOT NULL DEFAULT 'USD',
  max_booking_hours INTEGER NOT NULL DEFAULT 24,
  auto_approve_bookings BOOLEAN NOT NULL DEFAULT TRUE,
  email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  availability_alerts BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.platform_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_parking_areas_active ON public.parking_areas(is_active);
CREATE INDEX IF NOT EXISTS idx_parking_slots_area ON public.parking_slots(parking_area_id);
CREATE INDEX IF NOT EXISTS idx_parking_slots_status ON public.parking_slots(status);
CREATE INDEX IF NOT EXISTS idx_vehicles_user ON public.vehicles(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_area ON public.bookings(parking_area_id);
CREATE INDEX IF NOT EXISTS idx_bookings_slot_time ON public.bookings(parking_slot_id, start_timestamp, end_timestamp);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON public.bookings(booking_date);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_admin_logs_admin ON public.admin_activity_logs(admin_id);

-- ============================================================================
-- 3. TRIGGERS FOR updated_at & SECURITY
-- ============================================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'profiles',
    'parking_areas',
    'parking_slots',
    'vehicles',
    'bookings',
    'payments',
    'notifications',
    'admin_activity_logs',
    'platform_settings'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', t, t);
  END LOOP;
END $$;

-- Automatically create a customer profile on auth.users signup.
-- Role is ALWAYS forced to 'customer' regardless of user_metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Prevent non-admin users from escalating their own role or changing is_active
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_is_admin BOOLEAN;
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role OR NEW.is_active IS DISTINCT FROM OLD.is_active THEN
    SELECT EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin' AND is_active = TRUE
    ) INTO caller_is_admin;

    -- Allow direct SQL superuser / service_role migrations (when auth.uid() IS NULL)
    IF auth.uid() IS NOT NULL AND NOT caller_is_admin THEN
      RAISE EXCEPTION 'Only authorized administrators can modify role or account status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_role ON public.profiles;
CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- Prevent overlapping active/confirmed/pending bookings for the same slot
CREATE OR REPLACE FUNCTION public.prevent_overlapping_slot_booking()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.status IN ('pending', 'confirmed', 'active') THEN
    IF EXISTS (
      SELECT 1
      FROM public.bookings b
      WHERE b.parking_slot_id = NEW.parking_slot_id
        AND b.id <> NEW.id
        AND b.status IN ('pending', 'confirmed', 'active')
        AND tstzrange(b.start_timestamp, b.end_timestamp, '[)') &&
            tstzrange(NEW.start_timestamp, NEW.end_timestamp, '[)')
    ) THEN
      RAISE EXCEPTION 'Slot is already reserved for the selected time window.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_overlapping_slot_booking ON public.bookings;
CREATE TRIGGER trg_prevent_overlapping_slot_booking
  BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.prevent_overlapping_slot_booking();

-- ============================================================================
-- 4. HELPER & TRANSACTIONAL RPC FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active = TRUE
  );
$$;

-- Safe, atomic booking creation with slot locking & server-side fee calculation
CREATE OR REPLACE FUNCTION public.create_safe_booking(
  p_parking_area_id UUID,
  p_parking_slot_id UUID,
  p_vehicle_type TEXT,
  p_vehicle_number TEXT,
  p_booking_date DATE,
  p_entry_time TIME,
  p_exit_time TIME,
  p_start_timestamp TIMESTAMPTZ,
  p_end_timestamp TIMESTAMPTZ,
  p_payment_method TEXT DEFAULT 'Online Checkout',
  p_notes TEXT DEFAULT NULL
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_area RECORD;
  v_slot RECORD;
  v_vehicle_id UUID;
  v_hours NUMERIC(6, 2);
  v_total_price NUMERIC(10, 2);
  v_booking_code TEXT;
  v_booking public.bookings;
  v_tx_ref TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to create a booking.';
  END IF;

  IF p_end_timestamp <= p_start_timestamp THEN
    RAISE EXCEPTION 'Exit time must be after entry time.';
  END IF;

  -- Lock the parking slot row to serialize concurrent reservations for this slot
  SELECT * INTO v_slot
  FROM public.parking_slots
  WHERE id = p_parking_slot_id AND parking_area_id = p_parking_area_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected parking slot does not exist in this parking area.';
  END IF;

  IF v_slot.status = 'maintenance' THEN
    RAISE EXCEPTION 'Selected parking slot is currently under maintenance.';
  END IF;

  SELECT * INTO v_area
  FROM public.parking_areas
  WHERE id = p_parking_area_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected parking area is currently unavailable.';
  END IF;

  -- Check overlapping reservations
  IF EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.parking_slot_id = p_parking_slot_id
      AND b.status IN ('pending', 'confirmed', 'active')
      AND tstzrange(b.start_timestamp, b.end_timestamp, '[)') &&
          tstzrange(p_start_timestamp, p_end_timestamp, '[)')
  ) THEN
    RAISE EXCEPTION 'This parking slot is already booked for the selected time period.';
  END IF;

  -- Calculate duration in hours (minimum 1 hour, rounded to 2 decimals)
  v_hours := GREATEST(1.0, ROUND(EXTRACT(EPOCH FROM (p_end_timestamp - p_start_timestamp)) / 3600.0, 2));
  v_total_price := ROUND(v_hours * v_area.hourly_price, 2);

  -- Upsert customer's vehicle for convenience
  INSERT INTO public.vehicles (user_id, vehicle_type, registration_number)
  VALUES (v_user_id, p_vehicle_type, UPPER(TRIM(p_vehicle_number)))
  ON CONFLICT (user_id, registration_number)
  DO UPDATE SET vehicle_type = EXCLUDED.vehicle_type
  RETURNING id INTO v_vehicle_id;

  v_booking_code := 'PK-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 6));
  v_tx_ref := 'TXN-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', ''), 1, 10));

  INSERT INTO public.bookings (
    booking_code,
    user_id,
    parking_area_id,
    parking_slot_id,
    vehicle_id,
    vehicle_type,
    vehicle_number,
    booking_date,
    entry_time,
    exit_time,
    start_timestamp,
    end_timestamp,
    total_hours,
    hourly_rate,
    total_price,
    status,
    notes
  )
  VALUES (
    v_booking_code,
    v_user_id,
    p_parking_area_id,
    p_parking_slot_id,
    v_vehicle_id,
    p_vehicle_type,
    UPPER(TRIM(p_vehicle_number)),
    p_booking_date,
    p_entry_time,
    p_exit_time,
    p_start_timestamp,
    p_end_timestamp,
    v_hours,
    v_area.hourly_price,
    v_total_price,
    'confirmed',
    p_notes
  )
  RETURNING * INTO v_booking;

  -- Mark slot reserved if it is currently available
  IF v_slot.status = 'available' THEN
    UPDATE public.parking_slots
    SET status = 'reserved'
    WHERE id = p_parking_slot_id;
  END IF;

  -- Record payment transaction
  INSERT INTO public.payments (
    booking_id,
    user_id,
    amount,
    currency,
    payment_method,
    status,
    transaction_ref,
    paid_at
  )
  VALUES (
    v_booking.id,
    v_user_id,
    v_total_price,
    'USD',
    COALESCE(p_payment_method, 'Online Checkout'),
    'paid',
    v_tx_ref,
    NOW()
  );

  -- Send confirmation notification
  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    type,
    related_booking_id
  )
  VALUES (
    v_user_id,
    'Booking Confirmed: ' || v_booking_code,
    'Your spot ' || v_slot.slot_number || ' at ' || v_area.name || ' is reserved for ' || p_booking_date || '.',
    'booking',
    v_booking.id
  );

  RETURN v_booking;
END;
$$;

-- Safe customer cancellation RPC
CREATE OR REPLACE FUNCTION public.cancel_customer_booking(p_booking_id UUID)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_booking public.bookings;
  v_has_other_bookings BOOLEAN;
BEGIN
  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id AND user_id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found or access denied.';
  END IF;

  IF v_booking.status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'Only pending or confirmed bookings can be cancelled.';
  END IF;

  UPDATE public.bookings
  SET status = 'cancelled'
  WHERE id = p_booking_id
  RETURNING * INTO v_booking;

  -- Refund payment if paid
  UPDATE public.payments
  SET status = 'refunded'
  WHERE booking_id = p_booking_id AND status = 'paid';

  -- Release slot if no other active/confirmed bookings exist on it
  SELECT EXISTS (
    SELECT 1 FROM public.bookings
    WHERE parking_slot_id = v_booking.parking_slot_id
      AND id <> p_booking_id
      AND status IN ('confirmed', 'active')
  ) INTO v_has_other_bookings;

  IF NOT v_has_other_bookings THEN
    UPDATE public.parking_slots
    SET status = 'available'
    WHERE id = v_booking.parking_slot_id AND status = 'reserved';
  END IF;

  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    type,
    related_booking_id
  )
  VALUES (
    v_user_id,
    'Booking Cancelled: ' || v_booking.booking_code,
    'Your reservation ' || v_booking.booking_code || ' has been cancelled and any eligible payment has been refunded.',
    'cancellation',
    v_booking.id
  );

  RETURN v_booking;
END;
$$;

-- Admin booking status transition RPC (handles slot sync + notifications + audit log)
CREATE OR REPLACE FUNCTION public.admin_update_booking_status(
  p_booking_id UUID,
  p_new_status TEXT
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_admin_id UUID := auth.uid();
  v_booking public.bookings;
  v_has_other_bookings BOOLEAN;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Admin privileges required.';
  END IF;

  IF p_new_status NOT IN ('pending', 'confirmed', 'active', 'completed', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid booking status: %', p_new_status;
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking not found.';
  END IF;

  UPDATE public.bookings
  SET
    status = p_new_status,
    entered_at = CASE WHEN p_new_status = 'active' AND entered_at IS NULL THEN NOW() ELSE entered_at END,
    exited_at = CASE WHEN p_new_status = 'completed' AND exited_at IS NULL THEN NOW() ELSE exited_at END
  WHERE id = p_booking_id
  RETURNING * INTO v_booking;

  -- Sync parking_slot status
  IF p_new_status = 'active' THEN
    UPDATE public.parking_slots SET status = 'occupied' WHERE id = v_booking.parking_slot_id;
  ELSIF p_new_status = 'confirmed' THEN
    UPDATE public.parking_slots SET status = 'reserved' WHERE id = v_booking.parking_slot_id AND status = 'available';
  ELSIF p_new_status IN ('completed', 'cancelled') THEN
    IF p_new_status = 'cancelled' THEN
      UPDATE public.payments SET status = 'refunded' WHERE booking_id = p_booking_id AND status = 'paid';
    END IF;
    SELECT EXISTS (
      SELECT 1 FROM public.bookings
      WHERE parking_slot_id = v_booking.parking_slot_id
        AND id <> p_booking_id
        AND status IN ('confirmed', 'active')
    ) INTO v_has_other_bookings;

    IF NOT v_has_other_bookings THEN
      UPDATE public.parking_slots
      SET status = 'available'
      WHERE id = v_booking.parking_slot_id AND status IN ('reserved', 'occupied');
    END IF;
  END IF;

  -- Notify customer
  INSERT INTO public.notifications (user_id, title, message, type, related_booking_id)
  VALUES (
    v_booking.user_id,
    'Booking ' || INITCAP(p_new_status) || ': ' || v_booking.booking_code,
    'Your booking ' || v_booking.booking_code || ' status has been updated to ' || p_new_status || '.',
    'status',
    v_booking.id
  );

  -- Log admin action
  INSERT INTO public.admin_activity_logs (admin_id, action, entity_type, entity_id, details)
  VALUES (
    v_admin_id,
    'update_booking_status',
    'booking',
    p_booking_id,
    jsonb_build_object('new_status', p_new_status, 'booking_code', v_booking.booking_code)
  );

  RETURN v_booking;
END;
$$;

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());

-- Parking Areas
DROP POLICY IF EXISTS "Public can view active parking areas" ON public.parking_areas;
CREATE POLICY "Public can view active parking areas" ON public.parking_areas
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert parking areas" ON public.parking_areas;
CREATE POLICY "Admins can insert parking areas" ON public.parking_areas
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update parking areas" ON public.parking_areas;
CREATE POLICY "Admins can update parking areas" ON public.parking_areas
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete parking areas" ON public.parking_areas;
CREATE POLICY "Admins can delete parking areas" ON public.parking_areas
  FOR DELETE USING (public.is_admin());

-- Parking Slots
DROP POLICY IF EXISTS "Public can view slots of active areas" ON public.parking_slots;
CREATE POLICY "Public can view slots of active areas" ON public.parking_slots
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.parking_areas a WHERE a.id = public.parking_slots.parking_area_id AND a.is_active = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage parking slots" ON public.parking_slots;
CREATE POLICY "Admins can manage parking slots" ON public.parking_slots
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Vehicles
DROP POLICY IF EXISTS "Users can manage own vehicles" ON public.vehicles;
CREATE POLICY "Users can manage own vehicles" ON public.vehicles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Bookings
DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can create own bookings" ON public.bookings;
CREATE POLICY "Users can create own bookings" ON public.bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can update own bookings or admin" ON public.bookings;
CREATE POLICY "Users can update own bookings or admin" ON public.bookings
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can delete bookings" ON public.bookings;
CREATE POLICY "Admins can delete bookings" ON public.bookings
  FOR DELETE USING (public.is_admin());

-- Payments
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;
CREATE POLICY "Users can view own payments" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage payments" ON public.payments;
CREATE POLICY "Admins can manage payments" ON public.payments
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Users can mark own notifications read" ON public.notifications;
CREATE POLICY "Users can mark own notifications read" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin())
  WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert notifications" ON public.notifications;
CREATE POLICY "Admins can insert notifications" ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete notifications" ON public.notifications;
CREATE POLICY "Admins can delete notifications" ON public.notifications
  FOR DELETE USING (public.is_admin());

-- Platform Settings
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read platform settings" ON public.platform_settings;
CREATE POLICY "Anyone can read platform settings" ON public.platform_settings
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admins can update platform settings" ON public.platform_settings;
CREATE POLICY "Admins can update platform settings" ON public.platform_settings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Admin Activity Logs
DROP POLICY IF EXISTS "Admins can view and insert activity logs" ON public.admin_activity_logs;
CREATE POLICY "Admins can view and insert activity logs" ON public.admin_activity_logs
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ============================================================================
-- 6. SUPABASE STORAGE BUCKETS (Parking Images & Avatars)
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('parking-images', 'parking-images', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read parking images" ON storage.objects;
CREATE POLICY "Public read parking images" ON storage.objects
  FOR SELECT USING (bucket_id IN ('parking-images', 'avatars'));

DROP POLICY IF EXISTS "Admins can upload parking images" ON storage.objects;
CREATE POLICY "Admins can upload parking images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'parking-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete parking images" ON storage.objects;
CREATE POLICY "Admins can delete parking images" ON storage.objects
  FOR DELETE USING (bucket_id = 'parking-images' AND public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can upload own avatar" ON storage.objects;
CREATE POLICY "Authenticated users can upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

-- ============================================================================
-- 7. SCHEMA & TABLE GRANTS (Required for PostgREST / Supabase API access)
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.parking_areas, public.parking_slots, public.platform_settings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
