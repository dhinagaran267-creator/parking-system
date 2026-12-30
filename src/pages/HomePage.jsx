import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  Box,
  ShieldCheck,
  Radio,
  Maximize2,
  Headphones,
  Crown,
  Bike,
} from 'lucide-react';
import { FLOORS_CONFIG, getSlotsSnapshot, subscribeSlots } from '../services/parkingData';
import heroParkingImg from '../assets/hero-parking.jpg';
import bikeParkingImg from '../assets/bike-parking.jpg';
import vipEntranceImg from '../assets/vip-entrance.jpg';
import lotTopViewImg from '../assets/lot-topview.jpg';

const GALLERY_ITEMS = [
  { src: heroParkingImg, title: 'Smart Car Guidance Lane', tag: 'Car Deck' },
  { src: vipEntranceImg, title: 'VIP Gold Entrance Canopy', tag: 'VIP Entry' },
  { src: bikeParkingImg, title: 'Dedicated Bike Parking Zone', tag: 'Bike Area' },
  { src: lotTopViewImg, title: 'Top-View Organized Bays', tag: '200 Spaces' },
];

const FEATURE_STICKERS = [
  {
    icon: Maximize2,
    title: 'Spacious Parking',
    desc: 'Wide luxury bays for 200 modern cars plus a dedicated bike zone.',
    badge: 'WIDE BAYS',
    accent: 'from-[#B7F536]/25 to-emerald-500/10 border-[#B7F536]/50 text-[#B7F536]',
  },
  {
    icon: ShieldCheck,
    title: 'Safe and Secure',
    desc: 'CCTV surveillance, controlled gates, and well-lit perimeter garden.',
    badge: 'VERIFIED SAFE',
    accent: 'from-emerald-500/25 to-teal-500/10 border-emerald-400/50 text-emerald-300',
  },
  {
    icon: Headphones,
    title: '24×7 Support',
    desc: 'Round-the-clock assistance for bookings, guidance, and entry help.',
    badge: 'ALWAYS OPEN',
    accent: 'from-[#246BFD]/30 to-sky-500/10 border-[#246BFD]/60 text-sky-300',
  },
  {
    icon: Crown,
    title: 'Premium Service',
    desc: 'VIP deck priority, instant slot reservation, and luxury ambiance.',
    badge: 'VIP QUALITY',
    accent: 'from-[#F5C451]/25 to-amber-500/10 border-[#F5C451]/60 text-[#F8D26A]',
  },
];

export default function HomePage() {
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    const load = async () => {
      const snap = await getSlotsSnapshot();
      setSlots(snap.slots);
    };
    load();
    return subscribeSlots(load);
  }, []);

  const total = slots.length || 200;
  const available = slots.filter((s) => s.status === 'available').length;
  const occupied = slots.filter((s) => s.status === 'occupied').length;
  const reserved = slots.filter((s) => s.status === 'reserved').length;

  return (
    <div className="relative bg-transparent text-white">
      {/* FIXED / STABLE BACKGROUND PICTURE — WORDS SCROLL SMOOTHLY OVER IT */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={heroParkingImg}
          alt="Futuristic smart parking garage with autonomous guidance"
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* HERO CONTENT — SCROLLS SMOOTHLY OVER THE STABLE PICTURE */}
      <section className="relative z-10 min-h-[88vh] w-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.04] tracking-tight drop-shadow-[0_3px_14px_rgba(0,0,0,0.85)]">
              SMART PARKING
            </h1>
            <p className="mt-4 text-base sm:text-lg text-white leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              Experience a multi-floor 200-space smart parking facility. Enjoy real-time bay guidance, instant reservations, and live availability
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/parking-3d"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#246BFD] hover:bg-blue-500 text-white font-bold text-sm glow-cobalt transition-all"
              >
                <span className="h-2 w-2 rounded-full bg-[#B7F536] animate-pulse" />
                <Box className="h-4 w-4" />
                3D PARKING VIEW
              </Link>
              <Link
                to="/reserve"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#B7F536] hover:brightness-110 text-[#080B14] font-bold text-sm glow-lime transition-all"
              >
                <CalendarCheck className="h-4 w-4" />
                BOOK SLOT
              </Link>
              <Link
                to="/live"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl glass-panel border border-white/20 hover:border-[#B7F536] text-white font-semibold text-sm transition-all"
              >
                <Radio className="h-4 w-4 text-[#B7F536]" />
                LIVE STATUS
              </Link>
            </div>

            {/* Live Counters */}
            <div className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="glass-card rounded-2xl p-3.5">
                <p className="text-[10px] font-mono uppercase text-slate-300">Total</p>
                <p className="text-2xl font-bold font-mono text-white mt-0.5">{total}</p>
              </div>
              <div className="glass-card rounded-2xl p-3.5 border-emerald-500/35">
                <p className="text-[10px] font-mono uppercase text-emerald-400">Available</p>
                <p className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">{available}</p>
              </div>
              <div className="glass-card rounded-2xl p-3.5 border-red-500/35">
                <p className="text-[10px] font-mono uppercase text-red-400">Occupied</p>
                <p className="text-2xl font-bold font-mono text-red-400 mt-0.5">{occupied}</p>
              </div>
              <div className="glass-card rounded-2xl p-3.5 border-[#246BFD]/40">
                <p className="text-[10px] font-mono uppercase text-blue-400">Reserved</p>
                <p className="text-2xl font-bold font-mono text-blue-400 mt-0.5">{reserved}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PARKING OPTIONS: 2 VIP CAR FLOORS + BIKE PARKING AREA */}
      <section id="parking-options" className="relative z-10 bg-transparent border-t border-white/15 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#F8D26A] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                Parking Options
              </span>
              <h2 className="font-display text-3xl font-bold mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                Explore Car &amp; Bike Parking Zones
              </h2>
            </div>
            <Link to="/live" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B7F536] hover:text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              View All 200 Bays <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FLOORS_CONFIG.map((fl) => {
              const flSlots = slots.filter((s) => s.floor_id === fl.id);
              const open = flSlots.filter((s) => s.status === 'available').length;
              return (
                <Link
                  key={fl.id}
                  to="/parking-3d"
                  className="glass-card rounded-2xl p-6 hover:border-[#F5C451]/60 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold text-[#080B14]" style={{ backgroundColor: fl.accent }}>
                      {fl.name}
                    </span>
                    <span className="font-mono text-sm font-bold">₹{fl.hourlyRate}/hr</span>
                  </div>
                  <p className="text-xs text-slate-300 font-mono">{fl.range}</p>
                  <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="text-emerald-400 font-mono font-bold">{open} / 100 Open</span>
                    <span className="text-[#F8D26A] font-semibold">Open 3D VIP View →</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Dedicated Bike Parking Area with Image */}
          <div className="mt-8 glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-[#B7F536]/30">
            <div className="relative h-64 lg:h-auto overflow-hidden">
              <img
                src={bikeParkingImg}
                alt="Dedicated smart bike and motorcycle parking area"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B7F536] text-[#080B14] text-xs font-mono font-bold shadow-lg">
                <Bike className="h-3.5 w-3.5" /> BIKE PARKING
              </span>
            </div>
            <div className="p-7 flex flex-col justify-center">
              <span className="text-xs font-mono uppercase tracking-widest text-[#B7F536]">
                Dedicated Two-Wheeler Zone
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-bold mt-2">
                Smart Bike Parking Area
              </h3>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                Separate covered parking section designed for motorcycles, scooters, and superbikes with numbered yellow-marked bays, bright LED lane lighting, and easy entry/exit access.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-xl bg-white/10 text-emerald-300 border border-emerald-400/30">
                  Covered &amp; Well-Lit
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-white/10 text-[#F8D26A] border border-[#F5C451]/30">
                  24×7 CCTV Security
                </span>
                <Link
                  to="/reserve"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B7F536] text-[#080B14] font-bold hover:brightness-110 transition-all"
                >
                  Reserve Bike Spot <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY SECTION */}
      <section id="gallery" className="relative z-10 bg-transparent border-t border-white/15 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-8">
            <span className="text-xs font-mono uppercase tracking-widest text-[#B7F536] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              Gallery
            </span>
            <h2 className="font-display text-3xl font-bold mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              Facility Highlights
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GALLERY_ITEMS.map((item) => (
              <div
                key={item.title}
                className="glass-card rounded-2xl overflow-hidden group border border-white/10 hover:border-[#F5C451]/50 transition-all"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#080B14]/80 border border-white/20 text-[10px] font-mono font-bold text-[#F8D26A]">
                    {item.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display font-bold text-sm text-white">{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT & FEATURE STICKERS */}
      <section id="about" className="relative z-10 bg-transparent border-t border-white/15 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-mono uppercase tracking-widest text-[#F8D26A] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              About Us
            </span>
            <h2 className="font-display text-3xl font-bold mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
              Designed for Effortless, Luxury Parking
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]">
              Our modern parking complex blends 200 VIP car bays, a dedicated bike parking area, bright landscaped garden surroundings, and instant online slot reservations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURE_STICKERS.map((s) => (
              <div
                key={s.title}
                className={`rounded-3xl p-6 bg-gradient-to-br backdrop-blur-md border shadow-xl hover:-translate-y-1 transition-all ${s.accent}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="h-12 w-12 rounded-2xl bg-[#080B14]/70 border border-white/15 flex items-center justify-center">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#080B14]/75 border border-white/20 text-[9px] font-mono font-bold tracking-widest text-white">
                    {s.badge}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white">{s.title}</h3>
                <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
