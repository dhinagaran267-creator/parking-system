import { Link } from 'react-router-dom';
import {
  Maximize2,
  ShieldCheck,
  Headphones,
  Crown,
  CheckCircle2,
  Box,
  CalendarCheck,
  Phone,
} from 'lucide-react';
import vipEntranceImg from '../assets/vip-entrance.jpg';

const ABOUT_PILLARS = [
  {
    badge: 'WIDE BAYS',
    title: 'Spacious Parking',
    summary: 'Wide luxury bays for 200 modern cars plus a dedicated bike zone.',
    icon: Maximize2,
    accent: 'from-[#B7F536]/20 to-emerald-500/5 border-[#B7F536]/50 text-[#B7F536]',
    details: [
      '200 full-size VIP car spaces distributed evenly across 2 levels (100 per floor)',
      'Dedicated covered Bike Parking Zone with numbered yellow-marked bays',
      'Extra-wide driving aisles for smooth entry, turning, and reversing',
      'Clear bay numbering and illuminated floor markings for stress-free parking',
    ],
  },
  {
    badge: 'VERIFIED SAFE',
    title: 'Safe and Secure',
    summary: 'CCTV surveillance, controlled gates, and well-lit perimeter garden.',
    icon: ShieldCheck,
    accent: 'from-emerald-500/20 to-teal-500/5 border-emerald-400/50 text-emerald-300',
    details: [
      '24/7 HD CCTV camera monitoring covering all car decks, bike zone, and ramps',
      'Controlled entry/exit barrier gates with digital vehicle plate logging',
      'Bright LED lighting across the outer garden, walkways, and parking floors',
      'Dedicated security personnel stationed around the clock for peace of mind',
    ],
  },
  {
    badge: 'ALWAYS OPEN',
    title: '24×7 Support',
    summary: 'Round-the-clock assistance for bookings, guidance, and entry help.',
    icon: Headphones,
    accent: 'from-[#246BFD]/25 to-sky-500/5 border-[#246BFD]/60 text-sky-300',
    details: [
      'Live assistance available day and night, 365 days a year',
      'Fast help with online slot reservations, cancellations, and renewals',
      'On-site staff guidance for finding your assigned VIP car or bike bay',
      'Dedicated support desk for EV charging queries and emergency assistance',
    ],
  },
  {
    badge: 'VIP QUALITY',
    title: 'Premium Service',
    summary: 'VIP deck priority, instant slot reservation, and luxury ambiance.',
    icon: Crown,
    accent: 'from-[#F5C451]/20 to-amber-500/5 border-[#F5C451]/60 text-[#F8D26A]',
    details: [
      'Priority access to the VIP Upper Deck featuring wide luxury-grade bays',
      'Signature gold-and-black marble entrance canopy with warm architectural lighting',
      'Instant digital booking confirmation with transparent hourly pricing',
      'Landscaped outer garden with manicured greenery, flower beds, and fountain plaza',
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Banner */}
      <div className="glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-[#F5C451]/35">
        <div className="p-8 sm:p-10 flex flex-col justify-center">
          <span className="text-xs font-mono uppercase tracking-widest text-[#F8D26A]">
            About Smart Parking
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-2 leading-tight">
            Built for Comfort, Safety &amp; Luxury
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
            Our modern parking facility combines 200 spacious VIP car bays across 2 floors, a dedicated covered bike parking zone, a brightly lit outer landscaped garden, and 24×7 customer support — giving every driver a smooth, secure experience from arrival to exit.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/parking-3d"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#246BFD] hover:bg-blue-500 text-white text-xs font-bold transition-all"
            >
              <Box className="h-4 w-4" /> Explore 3D Live
            </Link>
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B7F536] hover:brightness-110 text-[#080B14] text-xs font-bold transition-all"
            >
              <CalendarCheck className="h-4 w-4" /> Book a Slot
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold transition-all"
            >
              <Phone className="h-4 w-4" /> Contact Support
            </Link>
          </div>
        </div>
        <div className="relative h-64 lg:h-auto">
          <img
            src={vipEntranceImg}
            alt="Luxury Smart Parking Entrance"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>

      {/* 4 Detailed Feature Sticker Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ABOUT_PILLARS.map((p) => (
          <div
            key={p.title}
            className={`rounded-3xl p-7 bg-gradient-to-br backdrop-blur-md border shadow-xl ${p.accent}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3.5">
                <div className="h-12 w-12 rounded-2xl bg-[#080B14]/75 border border-white/15 flex items-center justify-center shrink-0">
                  <p.icon className="h-6 w-6" />
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#080B14]/75 border border-white/20 text-[9px] font-mono font-bold tracking-widest text-white">
                    {p.badge}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-white mt-1">{p.title}</h2>
                </div>
              </div>
            </div>
            <p className="text-sm text-white/90 font-medium mb-4">{p.summary}</p>
            <ul className="space-y-2.5 text-sm text-slate-200">
              {p.details.map((d) => (
                <li key={d} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 opacity-90" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
