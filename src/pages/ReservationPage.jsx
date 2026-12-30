import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowDown,
  CarFront,
  ShieldCheck,
  Radio,
  Bike,
  Truck,
} from 'lucide-react';
import {
  createReservationLocal,
  getSlotsSnapshot,
  subscribeSlots,
} from '../services/parkingData';
import { useAuth } from '../context/AuthContext';

const FLOORS = [
  { id: 'G', label: 'Ground VIP Floor', prefix: 'G', rate: 80 },
  { id: 'VIP', label: 'VIP Upper Deck', prefix: 'VIP', rate: 120 },
];

const DURATIONS = [
  { hours: 1, price: 40, label: '1 hour – ₹40' },
  { hours: 2, price: 80, label: '2 hours – ₹80' },
  { hours: 4, price: 160, label: '4 hours – ₹160' },
  { hours: 8, price: 320, label: '8 hours – ₹320' },
];

const VEHICLE_TYPES = [
  { id: 'Car', label: 'Car', icon: CarFront },
  { id: 'SUV', label: 'SUV', icon: Truck },
  { id: 'Bike', label: 'Bike', icon: Bike },
];

// Deterministic sample layout for 16 bays per floor matching the requested legend:
// G-01 FREE, G-02 FULL, G-03 FREE, G-04 SELECTED(FREE), G-05 BOOKED, G-06 FREE, ...
function getDisplaySlotStatus(index) {
  const full = new Set([1, 6, 9, 14]);
  const booked = new Set([4, 12]);
  if (full.has(index)) return 'occupied';
  if (booked.has(index)) return 'reserved';
  return 'available';
}

export default function ReservationPage() {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [slots, setSlots] = useState([]);
  const [source, setSource] = useState('demo');
  const [floorId, setFloorId] = useState('G');
  const [selectedCode, setSelectedCode] = useState(params.get('slot') || 'G-04');
  const [vehicleType, setVehicleType] = useState('Bike');
  const [plate, setPlate] = useState('');
  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState('');
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [durationHours, setDurationHours] = useState(1);
  const [confirmed, setConfirmed] = useState(null);
  const [error, setError] = useState('');

  const loadSlots = async () => {
    const snap = await getSlotsSnapshot();
    setSlots(snap.slots);
    setSource(snap.source);
  };

  useEffect(() => {
    loadSlots();
    return subscribeSlots(loadSlots);
  }, []);

  const currentFloor = FLOORS.find((f) => f.id === floorId) || FLOORS[0];
  const selectedDuration = DURATIONS.find((d) => d.hours === durationHours) || DURATIONS[0];

  // Build 16 visual slots for the selected floor
  const floorSlots = Array.from({ length: 16 }, (_, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const code = `${currentFloor.prefix}-${num}`;
    const dbMatch = slots.find((s) => s.slot_number === code || s.id === `P${String(idx + 1).padStart(3, '0')}`);
    const status = source === 'supabase' && dbMatch ? dbMatch.status : getDisplaySlotStatus(idx);
    return {
      id: dbMatch?.id || `P${String(idx + 1).padStart(3, '0')}`,
      code,
      status,
      hourly_price: 40,
      floor_name: currentFloor.label,
      slot_number: code,
    };
  });

  // Top-level facility counters (200 total capacity)
  const totalSlots = 200;
  const occupiedCount = source === 'supabase' ? slots.filter((s) => s.status === 'occupied').length : 52;
  const availableCount = source === 'supabase' ? slots.filter((s) => s.status === 'available').length : 128;

  const handleFloorChange = (nextFloorId) => {
    setFloorId(nextFloorId);
    const nextFloor = FLOORS.find((f) => f.id === nextFloorId) || FLOORS[0];
    setSelectedCode(`${nextFloor.prefix}-04`);
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    setError('');
    if (!selectedCode) {
      setError('Please select a green available parking slot.');
      return;
    }
    if (!plate.trim()) {
      setError('Please enter your vehicle registration number.');
      return;
    }
    const chosen = floorSlots.find((s) => s.code === selectedCode) || {
      id: selectedCode,
      slot_number: selectedCode,
      floor_name: currentFloor.label,
      hourly_price: 40,
    };
    const start = new Date(`${bookingDate}T09:00:00`);
    const end = new Date(start.getTime() + durationHours * 3600 * 1000);
    const booking = createReservationLocal({
      slot: chosen,
      vehiclePlate: plate.trim(),
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      totalAmount: selectedDuration.price,
      method: 'UPI / Card',
    });
    setConfirmed({
      ...booking,
      customerName: customerName || user?.full_name || 'Guest Driver',
      phone: phone || '—',
      vehicleType,
      durationHours,
      bookingDate,
    });
  };

  if (confirmed) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <div className="glass-panel rounded-3xl p-8 text-center border border-[#B7F536]/50 space-y-5">
          <CheckCircle2 className="h-12 w-12 text-[#B7F536] mx-auto" />
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#B7F536]">
              Digital Confirmation
            </p>
            <h1 className="font-display text-2xl font-bold mt-1">Reservation Confirmed!</h1>
            <p className="text-sm font-mono text-white/90 mt-1">{confirmed.booking_code}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl inline-block">
            <QRCodeSVG
              value={JSON.stringify({
                code: confirmed.booking_code,
                slot: confirmed.slot_number,
                floor: confirmed.floor_name,
                plate: confirmed.vehicle_plate,
              })}
              size={160}
            />
          </div>
          <div className="text-xs space-y-2 text-slate-300 bg-white/5 p-4 rounded-2xl text-left">
            <div className="flex justify-between"><span>Customer</span><strong className="text-white">{confirmed.customerName}</strong></div>
            <div className="flex justify-between"><span>Floor</span><strong className="text-white">{confirmed.floor_name}</strong></div>
            <div className="flex justify-between"><span>Slot</span><strong className="text-[#B7F536] font-mono">{confirmed.slot_number}</strong></div>
            <div className="flex justify-between"><span>Vehicle</span><strong className="text-white">{confirmed.vehicleType} • <span className="font-mono">{confirmed.vehicle_plate}</span></strong></div>
            <div className="flex justify-between"><span>Duration</span><strong className="text-white">{confirmed.durationHours} hour(s)</strong></div>
            <div className="flex justify-between pt-2 border-t border-white/10"><span>Total Amount</span><strong className="font-mono text-[#B7F536] text-sm">₹{confirmed.total_amount}</strong></div>
          </div>
          <div className="flex gap-3">
            <Link to="/parking-3d" className="flex-1 py-2.5 rounded-xl bg-[#246BFD] text-white font-bold text-xs">
              View 3D Facility
            </Link>
            <button onClick={() => setConfirmed(null)} className="flex-1 py-2.5 rounded-xl border border-white/20 text-xs font-semibold">
              Book Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B7F536]/10 border border-[#B7F536]/40 text-[11px] font-mono uppercase tracking-widest text-[#B7F536] mb-3">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            SMART PARKING 3D • INTELLIGENT PARKING SYSTEM • ONLINE
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
            Book Your Parking
          </h1>
          <p className="text-sm sm:text-base text-slate-300 mt-2">
            Find your perfect parking space. Select your floor and reserve your slot.
          </p>
        </div>

        {/* 200 / 128 / 52 Live Stats */}
        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="glass-card rounded-2xl px-5 py-3.5 text-center">
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-white">{totalSlots}</p>
            <p className="text-[11px] text-slate-400">Total slots</p>
          </div>
          <div className="glass-card rounded-2xl px-5 py-3.5 text-center border-emerald-500/35">
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400">{availableCount}</p>
            <p className="text-[11px] text-emerald-300">Available</p>
          </div>
          <div className="glass-card rounded-2xl px-5 py-3.5 text-center border-red-500/35">
            <p className="text-2xl sm:text-3xl font-extrabold font-mono text-red-400">{occupiedCount}</p>
            <p className="text-[11px] text-red-300">Occupied</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleConfirm} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 01 / SELECT PARKING FLOOR */}
          <section className="glass-panel rounded-3xl p-6 space-y-4">
            <p className="text-xs font-mono uppercase tracking-widest text-[#B7F536] font-bold">
              01 / SELECT PARKING FLOOR
            </p>
            <div className="flex gap-3 overflow-x-auto pb-1 scroll-smooth">
              {FLOORS.map((f) => {
                const active = floorId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleFloorChange(f.id)}
                    className={`min-w-[190px] flex-1 p-4 rounded-2xl text-left border transition-all ${
                      active
                        ? 'bg-[#246BFD] border-[#246BFD] text-white glow-cobalt'
                        : 'bg-white/[0.03] border-white/10 text-slate-200 hover:border-white/30'
                    }`}
                  >
                    <p className="font-display font-bold text-sm">{f.label}</p>
                    <p className={`text-[11px] mt-0.5 ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                      100 VIP spaces
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 02 / SELECT AVAILABLE SLOT */}
          <section className="glass-panel rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-mono uppercase tracking-widest text-[#B7F536] font-bold">
                02 / SELECT AVAILABLE SLOT
              </p>
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available
                </span>
                <span className="inline-flex items-center gap-1.5 text-red-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Occupied
                </span>
                <span className="inline-flex items-center gap-1.5 text-blue-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#246BFD]" /> Reserved
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 py-2 rounded-xl bg-white/[0.03] border border-dashed border-white/15 text-[11px] font-mono tracking-widest text-slate-300">
              DRIVING DIRECTION <ArrowRight className="h-3.5 w-3.5 text-[#B7F536]" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {floorSlots.map((slot) => {
                const isSelected = selectedCode === slot.code && slot.status === 'available';
                const label = isSelected
                  ? 'SELECTED'
                  : slot.status === 'available'
                  ? 'FREE'
                  : slot.status === 'occupied'
                  ? 'FULL'
                  : 'BOOKED';
                const cls = isSelected
                  ? 'bg-[#B7F536] text-[#080B14] border-[#B7F536] glow-lime scale-[1.02]'
                  : slot.status === 'available'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25'
                  : slot.status === 'occupied'
                  ? 'bg-red-500/15 text-red-400 border-red-500/35 cursor-not-allowed opacity-80'
                  : 'bg-[#246BFD]/15 text-blue-300 border-[#246BFD]/40 cursor-not-allowed opacity-85';

                return (
                  <button
                    key={slot.code}
                    type="button"
                    disabled={slot.status !== 'available'}
                    onClick={() => setSelectedCode(slot.code)}
                    className={`rounded-2xl p-4 border text-center transition-all ${cls}`}
                  >
                    <p className="font-mono font-bold text-sm">{slot.code}</p>
                    <p className="text-[10px] font-mono uppercase tracking-wider mt-1 font-bold">
                      {label}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-2 py-2 rounded-xl bg-white/[0.03] border border-dashed border-white/15 text-[11px] font-mono tracking-widest text-slate-300">
              EXIT ROAD <ArrowDown className="h-3.5 w-3.5 text-[#246BFD]" />
            </div>

            <p className="text-xs text-slate-400">
              {source === 'supabase'
                ? 'Connected to live Supabase parking slots.'
                : 'Sample demonstration layout. Choose a green slot to continue.'}
            </p>
          </section>

          {/* 03 / VEHICLE DETAILS */}
          <section className="glass-panel rounded-3xl p-6 space-y-5">
            <p className="text-xs font-mono uppercase tracking-widest text-[#B7F536] font-bold">
              03 / VEHICLE DETAILS
            </p>

            <div>
              <label className="block text-xs text-slate-400 mb-2">Vehicle type</label>
              <div className="grid grid-cols-3 gap-3">
                {VEHICLE_TYPES.map((vt) => {
                  const Icon = vt.icon;
                  const active = vehicleType === vt.id;
                  return (
                    <button
                      key={vt.id}
                      type="button"
                      onClick={() => setVehicleType(vt.id)}
                      className={`inline-flex items-center justify-center gap-2 py-3 rounded-xl border text-sm font-semibold transition-all ${
                        active
                          ? 'bg-[#B7F536] text-[#080B14] border-[#B7F536]'
                          : 'bg-white/[0.03] border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {vt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Vehicle registration number</label>
                <input
                  required
                  value={plate}
                  onChange={(e) => setPlate(e.target.value.toUpperCase())}
                  placeholder="e.g. TN 09 AB 1234"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm font-mono uppercase focus:outline-none focus:border-[#B7F536]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Customer name</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm focus:outline-none focus:border-[#246BFD]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Phone number</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm focus:outline-none focus:border-[#246BFD]"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Booking date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm focus:outline-none focus:border-[#246BFD]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-2">Parking duration</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {DURATIONS.map((d) => {
                  const active = durationHours === d.hours;
                  return (
                    <button
                      key={d.hours}
                      type="button"
                      onClick={() => setDurationHours(d.hours)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-mono font-bold transition-all ${
                        active
                          ? 'bg-[#246BFD] border-[#246BFD] text-white glow-cobalt'
                          : 'bg-white/[0.03] border-white/15 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* 04 / BOOKING SUMMARY */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="glass-panel rounded-3xl p-6 border border-[#246BFD]/40 space-y-5">
            <p className="text-xs font-mono uppercase tracking-widest text-[#B7F536] font-bold">
              04 / BOOKING SUMMARY
            </p>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Floor</span>
                <strong className="text-white">{currentFloor.label}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Selected slot</span>
                <strong className="font-mono text-[#B7F536]">{selectedCode}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle</span>
                <strong className="text-white">{vehicleType}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Duration</span>
                <strong className="text-white">{durationHours} hours</strong>
              </div>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-slate-300 font-semibold">Total estimated amount</span>
                <strong className="font-mono text-2xl text-[#B7F536]">₹{selectedDuration.price}</strong>
              </div>
            </div>

            {error && (
              <p className="text-xs text-red-300 bg-red-500/15 border border-red-500/35 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#B7F536] hover:brightness-110 text-[#080B14] font-bold text-sm tracking-wide transition-all glow-lime"
            >
              Confirm Reservation
            </button>

            <p className="text-center text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#246BFD]" />
              SMART PARKING 3D • SECURE PARKING EXPERIENCE
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
