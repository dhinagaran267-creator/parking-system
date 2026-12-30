import { useState } from 'react';
import { CarFront, Plus, Trash2 } from 'lucide-react';
import { addVehicleLocal, deleteVehicleLocal, getVehiclesLocal } from '../services/parkingData';

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState(getVehiclesLocal);
  const [form, setForm] = useState({ plate_number: '', brand: '', model: '', color: '', vehicle_type: 'Car', is_default: false });

  const handleAdd = (e) => {
    e.preventDefault();
    setVehicles(addVehicleLocal(form));
    setForm({ plate_number: '', brand: '', model: '', color: '', vehicle_type: 'Car', is_default: false });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Vehicle Management</h1>
        <p className="text-sm text-slate-400 mt-1">Register and manage multiple vehicles for instant slot reservation.</p>
      </div>

      <form onSubmit={handleAdd} className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
        <input required placeholder="Plate No." value={form.plate_number} onChange={(e) => setForm({ ...form, plate_number: e.target.value })} className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs font-mono uppercase" />
        <input required placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs" />
        <input required placeholder="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs" />
        <input placeholder="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs" />
        <select value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })} className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs">
          <option>Car</option><option>SUV</option><option>EV</option><option>Motorcycle</option>
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-xs">
          <Plus className="h-4 w-4" /> Add Car
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {vehicles.map((v) => (
          <div key={v.id} className="glass-card rounded-2xl p-5 flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#246BFD]/20 border border-[#246BFD]/40 flex items-center justify-center">
                <CarFront className="h-5 w-5 text-[#B7F536]" />
              </div>
              <div>
                <p className="font-mono font-bold text-base">{v.plate_number}</p>
                <p className="text-xs text-slate-300">{v.brand} {v.model} • {v.color || 'N/A'}</p>
                <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono">{v.vehicle_type}</span>
              </div>
            </div>
            <button onClick={() => setVehicles(deleteVehicleLocal(v.id))} className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
