import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { FLOORS_CONFIG, getSlotsSnapshot, subscribeSlots } from '../services/parkingData';

const BADGE = {
  available: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
  occupied: 'bg-red-500/20 text-red-400 border-red-500/40',
  reserved: 'bg-[#246BFD]/20 text-blue-300 border-[#246BFD]/40',
  maintenance: 'bg-yellow-400/20 text-yellow-300 border-yellow-400/40',
};

export default function LiveAvailabilityPage() {
  const [slots, setSlots] = useState([]);
  const [floor, setFloor] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const load = async () => {
    const snap = await getSlotsSnapshot();
    setSlots(snap.slots);
  };

  useEffect(() => {
    load();
    return subscribeSlots(load);
  }, []);

  const stats = useMemo(() => ({
    total: slots.length,
    available: slots.filter((s) => s.status === 'available').length,
    occupied: slots.filter((s) => s.status === 'occupied').length,
    reserved: slots.filter((s) => s.status === 'reserved').length,
    maintenance: slots.filter((s) => s.status === 'maintenance').length,
  }), [slots]);

  const filtered = slots.filter(
    (s) => (floor === 'ALL' || s.floor_id === floor) && (statusFilter === 'ALL' || s.status === statusFilter)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Live Parking Availability</h1>
          <p className="text-sm text-slate-400 mt-1">Real-time status for all 200 bays across 2 VIP floors.</p>
        </div>
        <button onClick={load} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-xs font-semibold hover:border-[#B7F536]">
          <RefreshCw className="h-3.5 w-3.5 text-[#B7F536]" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total Spaces', val: stats.total, cls: 'text-white' },
          { label: 'Available', val: stats.available, cls: 'text-emerald-400' },
          { label: 'Occupied', val: stats.occupied, cls: 'text-red-400' },
          { label: 'Reserved', val: stats.reserved, cls: 'text-blue-400' },
          { label: 'Maintenance', val: stats.maintenance, cls: 'text-yellow-300' },
        ].map((k) => (
          <div key={k.label} className="glass-card rounded-2xl p-4">
            <p className="text-[11px] font-mono uppercase text-slate-400">{k.label}</p>
            <p className={`text-3xl font-bold font-mono mt-1 ${k.cls}`}>{k.val}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {['ALL', ...FLOORS_CONFIG.map((f) => f.id)].map((id) => (
            <button
              key={id}
              onClick={() => setFloor(id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                floor === id ? 'bg-[#B7F536] text-[#080B14] border-[#B7F536]' : 'border-white/15 text-slate-300'
              }`}
            >
              {id === 'ALL' ? 'All Floors' : FLOORS_CONFIG.find((f) => f.id === id)?.name}
            </button>
          ))}
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-1.5 rounded-xl bg-[#0C1222] border border-white/15 text-xs text-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="available">Available (Green)</option>
          <option value="occupied">Occupied (Red)</option>
          <option value="reserved">Reserved (Blue)</option>
          <option value="maintenance">Maintenance (Yellow)</option>
        </select>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
        {filtered.map((s) => (
          <Link
            key={s.id}
            to={s.status === 'available' ? `/reserve?slot=${s.id}` : '/parking-3d'}
            className={`rounded-xl p-2.5 border text-center transition-transform hover:scale-105 ${BADGE[s.status]}`}
          >
            <p className="font-mono font-bold text-xs">{s.slot_number}</p>
            <p className="text-[10px] capitalize mt-0.5 opacity-90">{s.status}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
