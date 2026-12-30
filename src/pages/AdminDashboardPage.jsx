import { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  CalendarCheck,
  CreditCard,
  Activity,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Users,
  Plus,
  Trash2,
  IndianRupee,
} from 'lucide-react';
import {
  FLOORS_CONFIG,
  cancelBookingLocal,
  getBookingsLocal,
  getLogsLocal,
  getMembersLocal,
  getPaymentsLocal,
  getPricingLocal,
  getSlotsSnapshot,
  saveMembersLocal,
  savePricingLocal,
  updateSlotStatusLocal,
} from '../services/parkingData';

const ADMIN_TABS = [
  { id: 'slots', label: 'Slot Manager (200)', icon: LayoutGrid },
  { id: 'members', label: 'Pricing & Members', icon: Users },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'payments', label: 'Payments & Revenue', icon: CreditCard },
  { id: 'logs', label: 'Entry / Exit Logs', icon: Activity },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('slots');
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [pricing, setPricing] = useState({ groundRate: 80, vipRate: 120, bikeRate: 20 });
  const [pricingSaved, setPricingSaved] = useState(false);
  const [members, setMembers] = useState([]);
  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    plan: 'VIP Car Monthly',
    amount: '3500',
    status: 'paid',
  });
  const [floorFilter, setFloorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const refreshAll = async () => {
    const snap = await getSlotsSnapshot();
    setSlots(snap.slots);
    setBookings(getBookingsLocal());
    setPayments(getPaymentsLocal());
    setLogs(getLogsLocal());
    setPricing(getPricingLocal());
    setMembers(getMembersLocal());
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const stats = useMemo(() => {
    const revenue = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    return {
      total: slots.length,
      available: slots.filter((s) => s.status === 'available').length,
      occupied: slots.filter((s) => s.status === 'occupied').length,
      reserved: slots.filter((s) => s.status === 'reserved').length,
      maintenance: slots.filter((s) => s.status === 'maintenance').length,
      revenue,
    };
  }, [slots, payments]);

  const filteredSlots = useMemo(() => {
    const q = search.trim().toLowerCase();
    return slots.filter((s) => {
      const okFloor = floorFilter === 'ALL' || s.floor_id === floorFilter;
      const okStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const okQuery = !q || s.slot_number.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      return okFloor && okStatus && okQuery;
    });
  }, [slots, floorFilter, statusFilter, search]);

  const cycleStatus = (slot) => {
    const order = ['available', 'occupied', 'reserved', 'maintenance'];
    const next = order[(order.indexOf(slot.status) + 1) % order.length];
    setSlots(updateSlotStatusLocal(slot.id, next));
  };

  const setSpecificStatus = (slotId, status) => {
    setSlots(updateSlotStatusLocal(slotId, status));
  };

  const handleCancelBooking = (bookingId) => {
    const updated = cancelBookingLocal(bookingId);
    setBookings(updated);
    refreshAll();
  };

  const handleSavePricing = (e) => {
    e.preventDefault();
    savePricingLocal({
      groundRate: Number(pricing.groundRate) || 80,
      vipRate: Number(pricing.vipRate) || 120,
      bikeRate: Number(pricing.bikeRate) || 20,
    });
    setPricingSaved(true);
    setTimeout(() => setPricingSaved(false), 2000);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMember.name.trim()) return;
    const updated = [
      {
        id: `m-${Date.now()}`,
        name: newMember.name.trim(),
        phone: newMember.phone.trim() || '—',
        plan: newMember.plan,
        amount: Number(newMember.amount) || 0,
        status: newMember.status,
      },
      ...members,
    ];
    setMembers(saveMembersLocal(updated));
    setNewMember({ name: '', phone: '', plan: 'VIP Car Monthly', amount: '3500', status: 'paid' });
  };

  const toggleMemberStatus = (id) => {
    const updated = members.map((m) =>
      m.id === id ? { ...m, status: m.status === 'paid' ? 'pending' : 'paid' } : m
    );
    setMembers(saveMembersLocal(updated));
  };

  const deleteMember = (id) => {
    const updated = members.filter((m) => m.id !== id);
    setMembers(saveMembersLocal(updated));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#F8D26A]">
            Admin Control Center
          </span>
          <h1 className="font-display text-3xl font-bold mt-1">Admin Operations Console</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage all 200 VIP slots across 2 floors, active bookings, payments, and gate logs.
          </p>
        </div>
        <button
          onClick={refreshAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-panel border border-white/15 text-xs font-bold hover:border-[#B7F536] transition-all w-fit"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#B7F536]" /> Refresh Data
        </button>
      </div>

      {/* KPI Strip — horizontally scrollable on small screens */}
      <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
        {[
          { label: 'TOTAL SLOTS', val: stats.total, cls: 'text-white border-white/15' },
          { label: 'AVAILABLE', val: stats.available, cls: 'text-emerald-400 border-emerald-500/35' },
          { label: 'OCCUPIED', val: stats.occupied, cls: 'text-red-400 border-red-500/35' },
          { label: 'RESERVED', val: stats.reserved, cls: 'text-blue-400 border-[#246BFD]/40' },
          { label: 'MAINTENANCE', val: stats.maintenance, cls: 'text-yellow-300 border-yellow-400/35' },
          { label: 'REVENUE', val: `₹${stats.revenue.toFixed(0)}`, cls: 'text-[#B7F536] border-[#B7F536]/40' },
        ].map((k) => (
          <div
            key={k.label}
            className={`glass-card rounded-2xl p-4 min-w-[165px] flex-1 snap-start border ${k.cls}`}
          >
            <p className="text-[10px] font-mono text-slate-400">{k.label}</p>
            <p className="text-2xl sm:text-3xl font-bold font-mono mt-1">{k.val}</p>
          </div>
        ))}
      </div>

      {/* Horizontal Slide-Scroll Admin Option Tabs */}
      <div className="glass-panel rounded-2xl p-2 flex items-center gap-2 overflow-x-auto scroll-smooth">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                active
                  ? 'bg-[#B7F536] text-[#080B14] glow-lime'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: SLOT MANAGER */}
      {activeTab === 'slots' && (
        <div className="glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Scrollable Floor Filters matching our 2 VIP Floors */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { id: 'ALL', label: 'All (200)' },
                ...FLOORS_CONFIG.map((f) => ({ id: f.id, label: f.name })),
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFloorFilter(f.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    floorFilter === f.id
                      ? 'bg-[#F5C451] text-[#080B14] border-[#F5C451]'
                      : 'border-white/15 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search bay (e.g. G-012)..."
                  className="pl-8 pr-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs text-white focus:outline-none focus:border-[#B7F536]"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs text-white"
              >
                <option value="ALL">All Statuses</option>
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="reserved">Reserved</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <p className="text-[11px] font-mono text-slate-400">
            Showing {filteredSlots.length} bay(s) • Click any bay to cycle status (Available → Occupied → Reserved → Maintenance).
          </p>

          <div className="max-h-[460px] overflow-y-auto pr-1 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
            {filteredSlots.map((s) => (
              <button
                key={s.id}
                onClick={() => cycleStatus(s)}
                title={`${s.slot_number} (${s.status}) — Click to change status`}
                className={`py-2.5 px-1 rounded-xl text-[11px] font-mono font-bold border transition-all hover:scale-105 ${
                  s.status === 'available'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : s.status === 'occupied'
                    ? 'bg-red-500/20 text-red-300 border-red-500/40'
                    : s.status === 'reserved'
                    ? 'bg-[#246BFD]/25 text-blue-200 border-[#246BFD]/50'
                    : 'bg-yellow-400/20 text-yellow-200 border-yellow-400/40'
                }`}
              >
                <div>{s.slot_number}</div>
                <div className="text-[9px] uppercase opacity-80 mt-0.5">{s.status}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PRICING (INR) & PAYMENT MEMBERS */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Hourly Pricing Editor */}
          <form onSubmit={handleSavePricing} className="lg:col-span-4 glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-[#F8D26A]" />
              <h2 className="font-display text-lg font-bold">Indian Currency (₹) Rates</h2>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Ground VIP Floor (₹/hr)</label>
              <input
                type="number"
                min="10"
                value={pricing.groundRate}
                onChange={(e) => setPricing({ ...pricing, groundRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">VIP Upper Deck (₹/hr)</label>
              <input
                type="number"
                min="10"
                value={pricing.vipRate}
                onChange={(e) => setPricing({ ...pricing, vipRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Bike Parking Zone (₹/hr)</label>
              <input
                type="number"
                min="5"
                value={pricing.bikeRate}
                onChange={(e) => setPricing({ ...pricing, bikeRate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm font-mono text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#F5C451] hover:brightness-110 text-[#080B14] font-bold text-xs transition-all"
            >
              {pricingSaved ? 'Rates Saved ✓' : 'Save ₹ Rates'}
            </button>
          </form>

          {/* Payment Members Management */}
          <div className="lg:col-span-8 glass-panel rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold">Payment Members ({members.length})</h2>

            <form onSubmit={handleAddMember} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              <input
                required
                value={newMember.name}
                onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                placeholder="Member Name"
                className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs text-white"
              />
              <input
                value={newMember.phone}
                onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                placeholder="+91 Phone"
                className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs text-white"
              />
              <select
                value={newMember.plan}
                onChange={(e) => setNewMember({ ...newMember, plan: e.target.value })}
                className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs text-white"
              >
                <option>VIP Car Monthly</option>
                <option>Ground Car Monthly</option>
                <option>Bike Pass Monthly</option>
              </select>
              <input
                type="number"
                min="0"
                value={newMember.amount}
                onChange={(e) => setNewMember({ ...newMember, amount: e.target.value })}
                placeholder="Amount ₹"
                className="px-3 py-2 rounded-xl bg-[#080B14] border border-white/15 text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Member
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 font-mono uppercase">
                    <th className="py-2.5 pr-4">Member</th>
                    <th className="py-2.5 pr-4">Phone</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-4 font-semibold text-white">{m.name}</td>
                      <td className="py-3 pr-4 font-mono text-slate-300">{m.phone}</td>
                      <td className="py-3 pr-4 text-slate-300">{m.plan}</td>
                      <td className="py-3 pr-4 font-mono font-bold text-[#F8D26A]">₹{m.amount}</td>
                      <td className="py-3 pr-4">
                        <button
                          onClick={() => toggleMemberStatus(m.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                            m.status === 'paid'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                          title="Click to toggle Paid / Pending"
                        >
                          {m.status}
                        </button>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => deleteMember(m.id)}
                          className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300"
                          aria-label="Delete member"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Bookings Management ({bookings.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase">
                  <th className="py-3 pr-4">Code</th>
                  <th className="py-3 pr-4">Bay</th>
                  <th className="py-3 pr-4">Floor</th>
                  <th className="py-3 pr-4">Plate</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 pr-4 font-mono text-white font-bold">{b.booking_code}</td>
                    <td className="py-3 pr-4 font-mono text-[#B7F536]">{b.slot_number}</td>
                    <td className="py-3 pr-4 text-slate-300">{b.floor_name}</td>
                    <td className="py-3 pr-4 font-mono text-slate-200">{b.vehicle_plate}</td>
                    <td className="py-3 pr-4 font-mono text-white">₹{Number(b.total_amount).toFixed(0)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold ${
                          b.status === 'cancelled'
                            ? 'bg-red-500/20 text-red-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => handleCancelBooking(b.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-200 text-[10px] font-bold"
                        >
                          <XCircle className="h-3 w-3" /> Cancel &amp; Free Bay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Payments &amp; Transactions ({payments.length})</h2>
            <span className="font-mono text-sm font-bold text-[#B7F536]">
              Total: ₹{stats.revenue.toFixed(0)}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-mono uppercase">
                  <th className="py-3 pr-4">Ref</th>
                  <th className="py-3 pr-4">Booking</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.03]">
                    <td className="py-3 pr-4 font-mono text-white font-bold">{p.transaction_ref}</td>
                    <td className="py-3 pr-4 font-mono text-slate-300">{p.booking_code}</td>
                    <td className="py-3 pr-4 text-slate-300">{p.method}</td>
                    <td className="py-3 pr-4 font-mono text-[#B7F536] font-bold">₹{Number(p.amount).toFixed(0)}</td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold uppercase">
                        <CheckCircle2 className="h-3 w-3" /> {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LOGS */}
      {activeTab === 'logs' && (
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold">Entry / Exit Logs ({logs.length})</h2>
          <div className="space-y-2 text-xs max-h-[420px] overflow-y-auto pr-1">
            {logs.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-white/5">
                <div>
                  <span className="font-mono font-bold text-white">{l.vehicle_plate}</span>
                  <span className="text-slate-400 ml-2">({l.gate_name} • {l.slot_id})</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSpecificStatus(l.slot_id, l.event_type === 'entry' ? 'occupied' : 'available')}
                    className="text-[10px] font-mono text-[#F8D26A] hover:underline"
                  >
                    Sync Slot
                  </button>
                  <span
                    className={`px-2.5 py-0.5 rounded-full uppercase font-bold text-[10px] font-mono ${
                      l.event_type === 'entry'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-[#246BFD]/25 text-blue-300'
                    }`}
                  >
                    {l.event_type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
