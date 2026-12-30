import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Camera,
  X,
  Sparkles,
  CarFront,
  RotateCcw,
  RotateCw,
  OctagonX,
  Gauge,
} from 'lucide-react';
import { FLOORS_CONFIG, getSlotsSnapshot, subscribeSlots } from '../services/parkingData';

const ParkingBuilding3D = lazy(() => import('../three/ParkingBuilding3D'));

const CAMERAS = [
  { id: 'overview', label: '3D Overview' },
  { id: 'top', label: 'Top View' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'entrance', label: 'Entrance' },
  { id: 'bike', label: 'Bike Zone' },
];

export default function Parking3DPage() {
  const [slots, setSlots] = useState([]);
  const [activeFloor, setActiveFloor] = useState('ALL');
  const [cameraMode, setCameraMode] = useState('overview');
  const [selected, setSelected] = useState(null);

  // Optional Car Control mode (toggleable so default view stays clean 200-car setup)
  const [carControlEnabled, setCarControlEnabled] = useState(false);
  const [gear, setGear] = useState('D');
  const [handbrake, setHandbrake] = useState(false);
  const [speedKmh, setSpeedKmh] = useState(0);

  const controlsRef = useRef({
    steer: 0,
    accel: false,
    brake: false,
    gear: 'D',
    handbrake: false,
  });

  useEffect(() => {
    const load = async () => {
      const snap = await getSlotsSnapshot();
      setSlots(snap.slots);
    };
    load();
    return subscribeSlots(load);
  }, []);

  const handleTelemetry = useCallback((t) => {
    setSpeedKmh(t.speedKmh ?? 0);
  }, []);

  // Keyboard support while Car Control mode is active
  useEffect(() => {
    if (!carControlEnabled) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); controlsRef.current.accel = true; }
      else if (k === 'arrowdown' || k === 's') { e.preventDefault(); controlsRef.current.brake = true; }
      else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); controlsRef.current.steer = 1; }
      else if (k === 'arrowright' || k === 'd') { e.preventDefault(); controlsRef.current.steer = -1; }
      else if (k === ' ') {
        e.preventDefault();
        const next = !controlsRef.current.handbrake;
        controlsRef.current.handbrake = next;
        setHandbrake(next);
      }
    };
    const onKeyUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') controlsRef.current.accel = false;
      else if (k === 'arrowdown' || k === 's') controlsRef.current.brake = false;
      else if (k === 'arrowleft' || k === 'a' || k === 'arrowright' || k === 'd') {
        controlsRef.current.steer = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [carControlEnabled]);

  const toggleCarControl = () => {
    setCarControlEnabled((prev) => {
      const next = !prev;
      if (next) {
        if (activeFloor === 'ALL') setActiveFloor('G');
        setCameraMode('chase');
      } else {
        setCameraMode('overview');
        controlsRef.current.accel = false;
        controlsRef.current.brake = false;
        controlsRef.current.steer = 0;
      }
      return next;
    });
  };

  const displayedSlots = activeFloor === 'ALL' ? slots : slots.filter((s) => s.floor_id === activeFloor);
  const totalCount = displayedSlots.length || (activeFloor === 'ALL' ? 200 : 100);
  const availableCount = displayedSlots.filter((s) => s.status === 'available').length;
  const occupiedCount = displayedSlots.filter((s) => s.status === 'occupied').length;
  const reservedCount = displayedSlots.filter((s) => s.status === 'reserved').length;

  return (
    <div className="relative h-[calc(100vh-5rem)] min-h-[600px] w-full bg-[#13203B] overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center text-sm font-mono text-[#B7F536]">
            Loading 200-Car VIP 3D Parking Setup...
          </div>
        }
      >
        <ParkingBuilding3D
          slots={slots}
          selectedSlotId={selected?.id}
          onSelectSlot={setSelected}
          activeFloor={activeFloor}
          cameraMode={cameraMode}
          carControlEnabled={carControlEnabled}
          controlsRef={controlsRef}
          onTelemetry={handleTelemetry}
        />
      </Suspense>

      {/* Top Controls: Floor Selector, Camera Views & Optional Car Control Toggle */}
      <div className="absolute top-4 inset-x-4 flex flex-wrap items-start justify-between gap-3 pointer-events-none z-20">
        <div className="glass-panel rounded-2xl p-2 flex flex-wrap items-center gap-1 pointer-events-auto">
          <span className="px-2 text-[10px] font-mono uppercase text-[#F8D26A] flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Floor
          </span>
          {[
            { id: 'ALL', label: 'Both Floors (200 VIP)' },
            ...FLOORS_CONFIG.map((f) => ({ id: f.id, label: f.shortName })),
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFloor(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFloor === f.id
                  ? 'bg-[#B7F536] text-[#080B14] shadow-[0_0_12px_rgba(183,245,54,0.45)]'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="glass-panel rounded-2xl p-2 flex flex-wrap items-center gap-1">
            <span className="px-2 text-[10px] font-mono uppercase text-[#246BFD] flex items-center gap-1">
              <Camera className="h-3.5 w-3.5" /> Cam
            </span>
            {[...CAMERAS, ...(carControlEnabled ? [{ id: 'chase', label: 'Chase Car' }] : [])].map((c) => (
              <button
                key={c.id}
                onClick={() => setCameraMode(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  cameraMode === c.id
                    ? 'bg-[#246BFD] text-white shadow-[0_0_12px_rgba(36,107,253,0.45)]'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <button
            onClick={toggleCarControl}
            className={`glass-panel rounded-2xl px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 transition-all border ${
              carControlEnabled
                ? 'bg-[#F5C451] text-[#080B14] border-[#F8D26A] shadow-[0_0_18px_rgba(245,196,81,0.5)]'
                : 'text-[#F8D26A] border-[#F5C451]/45 hover:bg-[#F5C451]/20'
            }`}
          >
            <CarFront className="h-4 w-4" />
            {carControlEnabled ? 'Exit Car Control' : 'Car Control'}
          </button>
        </div>
      </div>

      {/* Bottom Area: Legend + Optional Compact Car Control Bar + Slot Detail Card */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 pointer-events-none z-20">
        {!carControlEnabled ? (
          <div className="glass-panel rounded-2xl px-4 py-2.5 flex flex-wrap items-center gap-4 text-[11px] font-mono pointer-events-auto">
            <span className="text-white font-bold">Total: {totalCount}</span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Available ({availableCount})
            </span>
            <span className="flex items-center gap-1.5 text-red-400">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Occupied ({occupiedCount})
            </span>
            <span className="flex items-center gap-1.5 text-blue-400">
              <span className="h-2.5 w-2.5 rounded-full bg-[#246BFD]" /> Reserved ({reservedCount})
            </span>
            <span className="flex items-center gap-1.5 text-yellow-300">
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" /> Maintenance
            </span>
          </div>
        ) : (
          /* Compact Car Control Bar */
          <div className="pointer-events-auto glass-panel rounded-2xl px-4 py-3 flex flex-wrap items-center gap-3 border border-[#F5C451]/50 select-none">
            {/* Steer Left / Right */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onPointerDown={() => { controlsRef.current.steer = 1; }}
                onPointerUp={() => { controlsRef.current.steer = 0; }}
                onPointerLeave={() => { controlsRef.current.steer = 0; }}
                onPointerCancel={() => { controlsRef.current.steer = 0; }}
                className="h-11 w-11 rounded-xl bg-white/10 hover:bg-[#B7F536] hover:text-[#080B14] active:scale-95 flex items-center justify-center border border-white/15"
                title="Steer Left (A / ←)"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onPointerDown={() => { controlsRef.current.steer = -1; }}
                onPointerUp={() => { controlsRef.current.steer = 0; }}
                onPointerLeave={() => { controlsRef.current.steer = 0; }}
                onPointerCancel={() => { controlsRef.current.steer = 0; }}
                className="h-11 w-11 rounded-xl bg-white/10 hover:bg-[#B7F536] hover:text-[#080B14] active:scale-95 flex items-center justify-center border border-white/15"
                title="Steer Right (D / →)"
              >
                <RotateCw className="h-4 w-4" />
              </button>
            </div>

            {/* Speedometer */}
            <div className="px-3 py-1.5 rounded-xl bg-black/40 border border-white/10 flex items-center gap-1.5 font-mono">
              <Gauge className="h-4 w-4 text-[#F8D26A]" />
              <span className="text-lg font-extrabold text-white">{speedKmh}</span>
              <span className="text-[10px] text-slate-300">KM/H</span>
            </div>

            {/* Gears */}
            <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
              {['P', 'R', 'D'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => { setGear(g); controlsRef.current.gear = g; }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold ${
                    gear === g
                      ? g === 'R'
                        ? 'bg-amber-400 text-[#080B14]'
                        : g === 'D'
                        ? 'bg-[#B7F536] text-[#080B14]'
                        : 'bg-red-500 text-white'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Handbrake */}
            <button
              type="button"
              onClick={() => {
                setHandbrake((prev) => {
                  const next = !prev;
                  controlsRef.current.handbrake = next;
                  return next;
                });
              }}
              className={`px-3 py-2 rounded-xl text-[11px] font-mono font-bold inline-flex items-center gap-1.5 border ${
                handbrake
                  ? 'bg-red-500 text-white border-red-300'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/20'
              }`}
            >
              <OctagonX className="h-3.5 w-3.5" />
              {handbrake ? 'LOCKED' : 'HANDBRAKE'}
            </button>

            {/* Brake & Gas */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => { controlsRef.current.brake = true; }}
                onPointerUp={() => { controlsRef.current.brake = false; }}
                onPointerLeave={() => { controlsRef.current.brake = false; }}
                onPointerCancel={() => { controlsRef.current.brake = false; }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:brightness-110 active:scale-95 text-white font-mono text-xs font-bold touch-none"
              >
                BRAKE
              </button>
              <button
                type="button"
                onPointerDown={() => { controlsRef.current.accel = true; }}
                onPointerUp={() => { controlsRef.current.accel = false; }}
                onPointerLeave={() => { controlsRef.current.accel = false; }}
                onPointerCancel={() => { controlsRef.current.accel = false; }}
                className="px-5 py-2.5 rounded-xl bg-[#B7F536] hover:brightness-110 active:scale-95 text-[#080B14] font-mono text-xs font-extrabold touch-none"
              >
                GAS
              </button>
            </div>

            <span className="hidden xl:inline text-[10px] font-mono text-slate-400">
              Keys: W/A/S/D • Space
            </span>
          </div>
        )}

        {/* Selected Bay Detail Card */}
        {selected && (
          <div className="glass-panel rounded-2xl p-5 w-72 border border-[#F5C451]/45 pointer-events-auto">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-[10px] font-mono uppercase text-[#F8D26A]">Selected VIP Bay</p>
                <h3 className="font-display text-2xl font-bold">{selected.slot_number}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-lg bg-white/10">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300 mb-4">
              <div className="flex justify-between">
                <span>Floor</span>
                <strong className="text-white">{selected.floor_name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Status</span>
                <strong className="capitalize text-[#B7F536]">{selected.status}</strong>
              </div>
              <div className="flex justify-between">
                <span>Type</span>
                <strong className="text-white">{selected.vehicle_type}</strong>
              </div>
              <div className="flex justify-between">
                <span>Rate</span>
                <strong className="font-mono text-white">₹{selected.hourly_price}/hr</strong>
              </div>
              {selected.parked_vehicle && (
                <div className="p-2 rounded-lg bg-red-500/15 text-red-200 font-mono text-[11px] mt-2">
                  {selected.parked_vehicle.model} • {selected.parked_vehicle.plate}
                </div>
              )}
            </div>
            {selected.status === 'available' ? (
              <Link
                to={`/reserve?slot=${selected.id}`}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" /> Reserve This Slot
              </Link>
            ) : (
              <div className="text-center py-2 rounded-xl bg-white/5 text-xs text-slate-400">
                Not available for booking
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
