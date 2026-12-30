# ParkingSystem — Smart Parking Management Platform

A modern, full-stack **Smart Parking Management Platform** built with **React.js**, **Tailwind CSS**, **Supabase** (PostgreSQL, Auth, Realtime, Storage), **Recharts**, **Lucide React**, and **QR Code** pass generation.

## Features

- **Minimalist Black-and-White Smart-City UI**: Responsive landing page, customer portal, and dedicated dark-sidebar admin console.
- **Supabase Authentication & Role Separation**: Email/password registration with email verification, password reset, persistent sessions, and strict `customer` vs `admin` route & RLS separation.
- **Concurrency-Safe Reservations**: Atomic `create_safe_booking` PostgreSQL RPC with `FOR UPDATE` row locking and overlap-prevention trigger so two customers cannot book the same slot for overlapping time windows.
- **Live Slot Grid & Real-Time Updates**: Interactive floor/bay layout with Supabase Realtime subscriptions.
- **QR Passes & Printable Receipts**: Every confirmed booking generates a scannable QR pass and printable receipt; admins can verify passes and check vehicles in/out.
- **Admin Analytics & CSV Export**: Revenue charts, booking statistics, occupancy breakdown, date-filtered reports, and one-click CSV export.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run:
   - `supabase/schema.sql` (creates all 8 tables, indexes, triggers, RPCs, RLS policies, and Storage buckets)
   - `supabase/seed.sql` (populates 6 realistic smart parking areas and 56 parking slots)
3. Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Security Note:** Never expose your Supabase `service_role` key in frontend code.

### 3. Secure Admin Setup

By default, all new registrations are assigned the `customer` role via the `handle_new_user()` trigger, and `trg_protect_profile_role` blocks any client-side attempt to escalate roles.

To promote an authorized user to `admin`, run the following in the **Supabase SQL Editor** (which runs with privileged database access):

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'admin@yourdomain.com';
```

### 4. Run Locally

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
```
