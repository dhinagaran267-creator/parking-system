import { Printer } from 'lucide-react';
import { getPaymentsLocal } from '../services/parkingData';

export default function PaymentsPage() {
  const payments = getPaymentsLocal();
  const total = payments.reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Payment History</h1>
          <p className="text-sm text-slate-400 mt-1">Total paid: <strong className="text-[#B7F536] font-mono">${total.toFixed(2)}</strong></p>
        </div>
        <button onClick={() => window.print()} className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-xl glass-panel text-xs font-semibold">
          <Printer className="h-4 w-4 text-[#B7F536]" /> Print Statement
        </button>
      </div>
      <div className="glass-panel rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-slate-400 font-mono uppercase">
            <tr>
              <th className="p-4">Transaction</th>
              <th className="p-4">Booking</th>
              <th className="p-4">Method</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="p-4 font-mono">{p.transaction_ref}</td>
                <td className="p-4 font-mono text-blue-300">{p.booking_code}</td>
                <td className="p-4">{p.method}</td>
                <td className="p-4"><span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 capitalize">{p.status}</span></td>
                <td className="p-4 text-right font-mono font-bold text-[#B7F536]">${Number(p.amount).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
