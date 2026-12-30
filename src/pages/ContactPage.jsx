import { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="space-y-5">
        <h1 className="font-display text-3xl font-bold">Contact &amp; Support</h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          Need help with reservations, fleet access, or hardware gate integration? Our operations team is available 24/7.
        </p>
        <div className="space-y-3 text-sm text-slate-300">
          <div className="flex items-center gap-3"><MapPin className="h-4 w-4 text-[#B7F536]" /> 250 Smart Mobility Plaza, Metro City</div>
          <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-[#246BFD]" /> +1 (800) 555-PARK</div>
          <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-[#B7F536]" /> support@smartparking3d.io</div>
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); setSent(true); }}
        className="glass-panel rounded-3xl p-6 space-y-4"
      >
        {sent ? (
          <div className="text-center py-10 space-y-2">
            <p className="font-display text-xl font-bold text-[#B7F536]">Message Received!</p>
            <p className="text-xs text-slate-300">Our support team will reply shortly.</p>
          </div>
        ) : (
          <>
            <input required placeholder="Full Name" className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm" />
            <input required type="email" placeholder="Email Address" className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm" />
            <textarea required rows={4} placeholder="How can we help?" className="w-full px-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm" />
            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-sm">
              <Send className="h-4 w-4" /> Send Inquiry
            </button>
          </>
        )}
      </form>
    </div>
  );
}
