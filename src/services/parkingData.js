import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const FLOOR_HEIGHT = 7.4;

export const FLOORS_CONFIG = [
  { id: 'G',   name: 'Ground VIP Floor', shortName: 'G (100)',   level: 0, elevation: 0,            range: 'G-001–G-100',   hourlyRate: 80,  accent: '#F5C451' },
  { id: 'VIP', name: 'VIP Upper Deck',   shortName: 'VIP (100)', level: 1, elevation: FLOOR_HEIGHT, range: 'VIP-101–VIP-200', hourlyRate: 120, accent: '#B7F536' },
];

export const STATUS_COLORS = {
  available: '#22C55E',   // Green
  occupied: '#EF4444',    // Red
  reserved: '#246BFD',    // Blue
  maintenance: '#FACC15', // Yellow
};

const OCCUPIED_SET = new Set([
  2, 5, 9, 13, 18, 22, 27, 31, 36, 40, 44, 48, 53, 57, 62, 66, 71, 76, 82, 88, 93, 98,
  103, 108, 113, 117, 122, 127, 132, 137, 142, 146, 152, 157, 162, 166, 171, 176, 181, 186, 191, 196,
]);
const RESERVED_SET = new Set([
  4, 12, 25, 34, 46, 55, 64, 78, 86, 95,
  106, 115, 124, 134, 148, 155, 168, 178, 188, 198,
]);
const MAINT_SET = new Set([50, 100, 150, 200]);

const SAMPLE_MODELS = [
  'Porsche 911 GT3',
  'Mercedes-AMG GT',
  'BMW M8 Competition',
  'Audi R8 V10',
  'Lamborghini Huracán',
  'Range Rover Autobiography',
  'Bentley Continental GT',
  'Ferrari Roma',
  'Aston Martin Vantage',
  'Tesla Model S Plaid',
];

export function generate200Slots() {
  const slots = [];
  // 2 floors × (4 rows × 25 bays) = 200 luxury VIP spaces
  const rowDefs = [
    { z: -18.5, rotY: 0, count: 25 },
    { z: -4.2, rotY: Math.PI, count: 25 },
    { z: 4.2, rotY: 0, count: 25 },
    { z: 18.5, rotY: Math.PI, count: 25 },
  ];
  const spacingX = 3.55;

  FLOORS_CONFIG.forEach((floor, fIdx) => {
    let local = 1;
    rowDefs.forEach((row) => {
      const startX = -((row.count - 1) * spacingX) / 2;
      for (let c = 0; c < row.count; c++) {
        const n = fIdx * 100 + local;
        const id = `P${String(n).padStart(3, '0')}`;
        const slot_number = `${floor.id}-${String(n).padStart(3, '0')}`;
        const status = OCCUPIED_SET.has(n)
          ? 'occupied'
          : RESERVED_SET.has(n)
          ? 'reserved'
          : MAINT_SET.has(n)
          ? 'maintenance'
          : 'available';

        slots.push({
          id,
          slot_number,
          floor_id: floor.id,
          floor_name: floor.name,
          elevation: floor.elevation,
          vehicle_type: floor.id === 'VIP' ? 'VIP Luxury' : c % 4 === 0 ? 'VIP EV' : 'VIP Car',
          status,
          hourly_price: floor.hourlyRate,
          position: [startX + c * spacingX, floor.elevation, row.z],
          rotationY: row.rotY,
          parked_vehicle:
            status === 'occupied'
              ? {
                  plate: `VIP-${String((n * 7) % 99).padStart(2, '0')}-${String(local).padStart(2, '0')}`,
                  model: SAMPLE_MODELS[n % SAMPLE_MODELS.length],
                }
              : null,
        });
        local += 1;
      }
    });
  });

  return slots;
}

const STORAGE_KEY = 'smart_parking_3d_state_v2';

function loadLocalStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const initial = {
    slots: generate200Slots(),
    vehicles: [
      { id: 'v1', plate_number: 'TN-09-AB-7711', brand: 'Porsche', model: '911 Carrera', color: 'Guards Red', vehicle_type: 'Car', is_default: true },
      { id: 'v2', plate_number: 'TN-01-EV-2026', brand: 'Tesla', model: 'Model 3', color: 'Midnight Blue', vehicle_type: 'EV', is_default: false },
    ],
    bookings: [
      {
        id: 'b1',
        booking_code: 'SP3D-8842A1',
        slot_id: 'P004',
        slot_number: 'G-004',
        floor_name: 'Ground Floor',
        vehicle_plate: 'TN-09-AB-7711',
        start_time: new Date(Date.now() + 3600000).toISOString(),
        end_time: new Date(Date.now() + 14400000).toISOString(),
        total_amount: 18.0,
        status: 'confirmed',
      },
    ],
    payments: [
      {
        id: 'pay1',
        transaction_ref: 'TXN-904812',
        booking_code: 'SP3D-8842A1',
        amount: 18.0,
        method: 'UPI / Card',
        status: 'paid',
        created_at: new Date().toISOString(),
      },
    ],
    logs: [
      { id: 'l1', vehicle_plate: 'TN-09-AB-7711', slot_id: 'P002', event_type: 'entry', gate_name: 'Main Gate A', occurred_at: new Date(Date.now() - 2800000).toISOString() },
      { id: 'l2', vehicle_plate: 'TN-14-CX-4410', slot_id: 'P053', event_type: 'entry', gate_name: 'Main Gate A', occurred_at: new Date(Date.now() - 1800000).toISOString() },
      { id: 'l3', vehicle_plate: 'TN-04-ZK-9910', slot_id: 'P014', event_type: 'exit',  gate_name: 'Exit Gate B', occurred_at: new Date(Date.now() - 900000).toISOString() },
    ],
  };
  saveLocalStore(initial);
  return initial;
}

function saveLocalStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore
  }
}

export async function getSlotsSnapshot() {
  const local = loadLocalStore();
  if (!isSupabaseConfigured) return { slots: local.slots, source: 'demo' };

  try {
    const { data, error } = await supabase.from('parking_slots').select('*').order('id');
    if (error || !data?.length) return { slots: local.slots, source: 'demo' };
    const map = new Map(data.map((s) => [s.id, s]));
    return {
      slots: local.slots.map((s) => (map.has(s.id) ? { ...s, ...map.get(s.id) } : s)),
      source: 'supabase',
    };
  } catch {
    return { slots: local.slots, source: 'demo' };
  }
}

export function subscribeSlots(onChange) {
  if (!isSupabaseConfigured) return () => {};
  const ch = supabase
    .channel('sp3d-live')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'parking_slots' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, onChange)
    .subscribe();
  return () => supabase.removeChannel(ch);
}

export function updateSlotStatusLocal(slotId, status) {
  const store = loadLocalStore();
  store.slots = store.slots.map((s) => (s.id === slotId ? { ...s, status } : s));
  saveLocalStore(store);
  if (isSupabaseConfigured) {
    supabase.from('parking_slots').update({ status }).eq('id', slotId).then(() => {});
  }
  return store.slots;
}

export function getVehiclesLocal() {
  return loadLocalStore().vehicles;
}

export function addVehicleLocal(vehicle) {
  const store = loadLocalStore();
  const created = { ...vehicle, id: `v-${Date.now()}`, plate_number: vehicle.plate_number.toUpperCase() };
  if (created.is_default) store.vehicles = store.vehicles.map((v) => ({ ...v, is_default: false }));
  store.vehicles = [created, ...store.vehicles];
  saveLocalStore(store);
  return store.vehicles;
}

export function deleteVehicleLocal(id) {
  const store = loadLocalStore();
  store.vehicles = store.vehicles.filter((v) => v.id !== id);
  saveLocalStore(store);
  return store.vehicles;
}

export function getBookingsLocal() {
  return loadLocalStore().bookings;
}

export function createReservationLocal({ slot, vehiclePlate, startTime, endTime, totalAmount, method = 'Card' }) {
  const store = loadLocalStore();
  const bookingCode = `SP3D-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const booking = {
    id: `b-${Date.now()}`,
    booking_code: bookingCode,
    slot_id: slot.id,
    slot_number: slot.slot_number,
    floor_name: slot.floor_name,
    vehicle_plate: vehiclePlate.toUpperCase(),
    start_time: startTime,
    end_time: endTime,
    total_amount: Number(totalAmount),
    status: 'confirmed',
  };
  store.bookings = [booking, ...store.bookings];
  store.slots = store.slots.map((s) => (s.id === slot.id ? { ...s, status: 'reserved' } : s));
  store.payments = [
    {
      id: `pay-${Date.now()}`,
      transaction_ref: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
      booking_code: bookingCode,
      amount: Number(totalAmount),
      method,
      status: 'paid',
      created_at: new Date().toISOString(),
    },
    ...store.payments,
  ];
  store.logs = [
    {
      id: `l-${Date.now()}`,
      vehicle_plate: vehiclePlate.toUpperCase(),
      slot_id: slot.id,
      event_type: 'entry',
      gate_name: 'Reservation Gate',
      occurred_at: new Date().toISOString(),
    },
    ...store.logs,
  ];
  saveLocalStore(store);
  return booking;
}

export function cancelBookingLocal(bookingId) {
  const store = loadLocalStore();
  const target = store.bookings.find((b) => b.id === bookingId);
  store.bookings = store.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'cancelled' } : b));
  if (target) {
    store.slots = store.slots.map((s) => (s.id === target.slot_id ? { ...s, status: 'available' } : s));
  }
  saveLocalStore(store);
  return store.bookings;
}

const PRICING_KEY = 'smart_parking_pricing_inr_v1';
const MEMBERS_KEY = 'smart_parking_payment_members_v1';

export function getPricingLocal() {
  try {
    const raw = localStorage.getItem(PRICING_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { groundRate: 80, vipRate: 120, bikeRate: 20 };
}

export function savePricingLocal(pricing) {
  try {
    localStorage.setItem(PRICING_KEY, JSON.stringify(pricing));
  } catch {
    // ignore
  }
  return pricing;
}

export function getMembersLocal() {
  try {
    const raw = localStorage.getItem(MEMBERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const seed = [
    { id: 'm1', name: 'Arun Kumar', phone: '+91 98765 43210', plan: 'VIP Car Monthly', amount: 3500, status: 'paid' },
    { id: 'm2', name: 'Priya Sharma', phone: '+91 91234 56789', plan: 'Ground Car Monthly', amount: 2400, status: 'paid' },
    { id: 'm3', name: 'Karthik Raj', phone: '+91 99887 76655', plan: 'Bike Pass Monthly', amount: 600, status: 'pending' },
  ];
  try {
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(seed));
  } catch {
    // ignore
  }
  return seed;
}

export function saveMembersLocal(members) {
  try {
    localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  } catch {
    // ignore
  }
  return members;
}

export function getPaymentsLocal() {
  return loadLocalStore().payments;
}

export function getLogsLocal() {
  return loadLocalStore().logs;
}
