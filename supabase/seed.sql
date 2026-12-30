-- ============================================================================
-- ParkingSystem — Realistic Sample Parking Data (Run after schema.sql)
-- ============================================================================

-- Insert sample parking areas
INSERT INTO public.parking_areas (
  id, name, address, city, description, image_url, total_capacity, hourly_price, operating_hours, vehicle_types, facilities, is_active
) VALUES
(
  '11111111-1111-1111-1111-111111111101',
  'Downtown Central Plaza Garage',
  '250 Market Street, Financial District',
  'Metro City',
  'Flagship multi-level smart parking hub in the heart of Downtown with license plate recognition, high-speed EV chargers, and 24/7 security.',
  'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1200&q=80',
  12,
  6.50,
  '24/7',
  ARRAY['Car', 'SUV', 'EV', 'Motorcycle'],
  ARRAY['24/7 CCTV', 'EV Fast Charging', 'Covered Parking', 'ANPR Entry', 'Elevator Access'],
  TRUE
),
(
  '11111111-1111-1111-1111-111111111102',
  'Airport Terminal A Express',
  '1000 Skyway Boulevard, Terminal A',
  'Metro City',
  'Direct-access covered parking connected to Terminal A departures via climate-controlled skybridge.',
  'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=1200&q=80',
  10,
  8.00,
  '24/7',
  ARRAY['Car', 'SUV', 'EV', 'Accessible'],
  ARRAY['Skybridge Access', '24/7 Security Patrol', 'EV Charging', 'Luggage Carts', 'Valet Ready'],
  TRUE
),
(
  '11111111-1111-1111-1111-111111111103',
  'Tech District Innovation Deck',
  '420 Silicon Way, North Innovation Park',
  'Metro City',
  'Modern solar-roofed smart deck serving corporate campuses, co-working hubs, and transit stations.',
  'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1200&q=80',
  10,
  5.00,
  '05:00 AM - 12:00 AM',
  ARRAY['Car', 'EV', 'Motorcycle'],
  ARRAY['Solar Canopy', 'Dual EV Chargers', 'Bike Lockers', 'Contactless QR Gate'],
  TRUE
),
(
  '11111111-1111-1111-1111-111111111104',
  'Harborfront Waterfront Lot',
  '88 Pier Avenue, Waterfront Promenade',
  'Metro City',
  'Open-air waterfront parking steps away from restaurants, ferry terminals, and weekend markets.',
  'https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&w=1200&q=80',
  8,
  4.50,
  '06:00 AM - 11:30 PM',
  ARRAY['Car', 'SUV', 'Motorcycle'],
  ARRAY['LED Floodlighting', '24/7 CCTV', 'Mobile Pass', 'Accessible Bays'],
  TRUE
),
(
  '11111111-1111-1111-1111-111111111105',
  'Grand Medical Center Pavilion',
  '715 Wellness Drive, Midtown',
  'Metro City',
  'Dedicated patient and visitor parking garage with wide accessible bays and direct hospital lobby elevators.',
  'https://images.unsplash.com/photo-1621929747188-0b4dc28498d2?auto=format&fit=crop&w=1200&q=80',
  8,
  5.50,
  '24/7',
  ARRAY['Car', 'SUV', 'Accessible', 'EV'],
  ARRAY['Wheelchair Accessible', 'Covered Walkway', '24/7 Help Desk', 'CCTV'],
  TRUE
),
(
  '11111111-1111-1111-1111-111111111106',
  'Metropolitan Arena North',
  '900 Stadium Plaza, Arts & Sports Quarter',
  'Metro City',
  'High-capacity event and daily commuter parking with rapid exit lanes and real-time bay guidance.',
  'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&w=1200&q=80',
  8,
  7.00,
  '06:00 AM - 02:00 AM',
  ARRAY['Car', 'SUV', 'EV', 'Motorcycle'],
  ARRAY['Express Exit Lanes', 'LED Bay Indicators', 'Security Patrol', 'EV Charging'],
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- Insert sample parking slots for each area
INSERT INTO public.parking_slots (parking_area_id, slot_number, floor, vehicle_type, status) VALUES
-- Area 1: Downtown Central Plaza Garage (12 slots)
('11111111-1111-1111-1111-111111111101', 'A-01', 'Level 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111101', 'A-02', 'Level 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111101', 'A-03', 'Level 1', 'EV', 'available'),
('11111111-1111-1111-1111-111111111101', 'A-04', 'Level 1', 'EV', 'reserved'),
('11111111-1111-1111-1111-111111111101', 'A-05', 'Level 1', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111101', 'A-06', 'Level 1', 'Motorcycle', 'available'),
('11111111-1111-1111-1111-111111111101', 'B-01', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111101', 'B-02', 'Level 2', 'Car', 'occupied'),
('11111111-1111-1111-1111-111111111101', 'B-03', 'Level 2', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111101', 'B-04', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111101', 'B-05', 'Level 2', 'EV', 'available'),
('11111111-1111-1111-1111-111111111101', 'B-06', 'Level 2', 'Car', 'maintenance'),

-- Area 2: Airport Terminal A Express (10 slots)
('11111111-1111-1111-1111-111111111102', 'T1-01', 'Level 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111102', 'T1-02', 'Level 1', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111102', 'T1-03', 'Level 1', 'EV', 'available'),
('11111111-1111-1111-1111-111111111102', 'T1-04', 'Level 1', 'Accessible', 'available'),
('11111111-1111-1111-1111-111111111102', 'T1-05', 'Level 1', 'Car', 'occupied'),
('11111111-1111-1111-1111-111111111102', 'T2-01', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111102', 'T2-02', 'Level 2', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111102', 'T2-03', 'Level 2', 'EV', 'available'),
('11111111-1111-1111-1111-111111111102', 'T2-04', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111102', 'T2-05', 'Level 2', 'Car', 'reserved'),

-- Area 3: Tech District Innovation Deck (10 slots)
('11111111-1111-1111-1111-111111111103', 'TD-01', 'Deck A', 'EV', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-02', 'Deck A', 'EV', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-03', 'Deck A', 'Car', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-04', 'Deck A', 'Car', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-05', 'Deck A', 'Motorcycle', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-06', 'Deck B', 'Car', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-07', 'Deck B', 'EV', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-08', 'Deck B', 'Car', 'occupied'),
('11111111-1111-1111-1111-111111111103', 'TD-09', 'Deck B', 'Car', 'available'),
('11111111-1111-1111-1111-111111111103', 'TD-10', 'Deck B', 'Motorcycle', 'available'),

-- Area 4: Harborfront Waterfront Lot (8 slots)
('11111111-1111-1111-1111-111111111104', 'HF-01', 'Zone 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-02', 'Zone 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-03', 'Zone 1', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-04', 'Zone 1', 'Motorcycle', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-05', 'Zone 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-06', 'Zone 2', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-07', 'Zone 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111104', 'HF-08', 'Zone 2', 'Car', 'maintenance'),

-- Area 5: Grand Medical Center Pavilion (8 slots)
('11111111-1111-1111-1111-111111111105', 'MC-01', 'Level 1', 'Accessible', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-02', 'Level 1', 'Accessible', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-03', 'Level 1', 'Car', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-04', 'Level 1', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-05', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-06', 'Level 2', 'EV', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-07', 'Level 2', 'Car', 'available'),
('11111111-1111-1111-1111-111111111105', 'MC-08', 'Level 2', 'SUV', 'available'),

-- Area 6: Metropolitan Arena North (8 slots)
('11111111-1111-1111-1111-111111111106', 'AR-01', 'North Gate', 'Car', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-02', 'North Gate', 'Car', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-03', 'North Gate', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-04', 'North Gate', 'EV', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-05', 'North Gate', 'Motorcycle', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-06', 'North Gate', 'Car', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-07', 'North Gate', 'SUV', 'available'),
('11111111-1111-1111-1111-111111111106', 'AR-08', 'North Gate', 'Car', 'available')
ON CONFLICT (parking_area_id, slot_number) DO NOTHING;
