-- ============================================================================
-- ParkingSystem — Clean Reset Script
-- WARNING: This permanently deletes existing ParkingSystem tables and data.
-- Run this ONLY if you have conflicting/older tables in Supabase before
-- running supabase/schema.sql and supabase/seed.sql.
-- ============================================================================

DROP TABLE IF EXISTS public.platform_settings CASCADE;
DROP TABLE IF EXISTS public.admin_activity_logs CASCADE;
DROP TABLE IF EXISTS public.entry_exit_logs CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.parking_sessions CASCADE;
DROP TABLE IF EXISTS public.reservations CASCADE;
DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.vehicles CASCADE;
DROP TABLE IF EXISTS public.parking_slots CASCADE;
DROP TABLE IF EXISTS public.parking_floors CASCADE;
DROP TABLE IF EXISTS public.parking_areas CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
