import { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';
import { FLOORS_CONFIG, getSlotsSnapshot } from '../services/parkingData';

const REVENUE_DATA = [
  { day: 'Mon', revenue: 940 }, { day: 'Tue', revenue: 1120 }, { day: 'Wed', revenue: 1280 },
  { day: 'Thu', revenue: 1190 }, { day: 'Fri', revenue: 1640 }, { day: 'Sat', revenue: 1920 }, { day: 'Sun', revenue: 1410 },
];

export default function AnalyticsPage() {
  const [slots, setSlots] = useState([]);
  useEffect(() => {
    getSlotsSnapshot().then((s) => setSlots(s.slots));
  }, []);

  const floorData = useMemo(
    () =>
      FLOORS_CONFIG.map((f) => {
        const fs = slots.filter((s) => s.floor_id === f.id);
        return {
          name: f.shortName,
          Available: fs.filter((s) => s.status === 'available').length,
          Occupied: fs.filter((s) => s.status === 'occupied').length,
          Reserved: fs.filter((s) => s.status === 'reserved').length,
        };
      }),
    [slots]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Analytics &amp; Reports</h1>
        <p className="text-sm text-slate-400 mt-1">Floor utilization breakdown and weekly revenue performance.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold mb-4">Occupancy by Floor</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={floorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#080B14', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
                <Bar dataKey="Available" fill="#22C55E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Occupied" fill="#EF4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Reserved" fill="#246BFD" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-lg font-bold mb-4">Weekly Revenue ($)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="day" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#080B14', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#B7F536" strokeWidth={2.5} fill="rgba(183,245,54,0.18)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
