import { useState } from 'react';
import { cancelBookingLocal, getBookingsLocal } from '../services/parkingData';

export default function BookingsPage() {
  const [bookings, setBookings] = useState(getBookingsLocal);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">My Bookings</h1>
        <p className="text-sm text-slate-400 mt-1">View active reservations, QR codes, and past booking history.</p>
      </div>
      <div className="space-y-3">
        {bookings.map((b) => (
          <div key={b.id} className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-white">{b.booking_code}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${b.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                  {b.status}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Slot <strong className="text-[#B7F536]">{b.slot_number}</strong> • {b.floor_name} • Vehicle <span className="font-mono">{b.vehicle_plate}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-bold text-[#B7F536]">${Number(b.total_amount).toFixed(2)}</span>
              {b.status !== 'cancelled' && (
                <button
                  onClick={() => setBookings(cancelBookingLocal(b.id))}
                  className="px-3.5 py-1.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-xs font-semibold hover:bg-red-500/25"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
