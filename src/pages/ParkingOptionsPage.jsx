import { Link } from 'react-router-dom';
import { ArrowRight, Bike, CarFront, CheckCircle2, Box, CalendarCheck, ShieldCheck } from 'lucide-react';
import vipEntranceImg from '../assets/vip-entrance.jpg';
import heroParkingImg from '../assets/hero-parking.jpg';
import bikeParkingImg from '../assets/bike-parking.jpg';
import lotTopViewImg from '../assets/lot-topview.jpg';

const CAR_FEATURES = [
  '200 VIP Car Spaces across 2 dedicated floors (G & VIP Deck)',
  'Wide luxury bays with yellow/gold divider markings',
  'EV-ready bays on Ground VIP Floor & full luxury Upper Deck',
  'Landscaped outer garden with warm lighting & fountain plaza',
  'Real-time bay availability & instant online reservation',
];

const BIKE_FEATURES = [
  'Dedicated covered two-wheeler & superbike parking zone',
  'Numbered yellow-marked bike bays for safe spacing',
  'Bright LED lane guidance & overhead architectural lighting',
  'Separate quick entry/exit lane to avoid car traffic',
  '24×7 CCTV surveillance & well-lit security coverage',
];

export default function ParkingOptionsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5C451]/15 border border-[#F5C451]/40 text-xs font-mono uppercase tracking-widest text-[#F8D26A]">
          Parking Options
        </span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4">
          Car Parking &amp; Bike Parking
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300">
          Choose between our 2-floor 200-space VIP Car Parking facility or our dedicated covered Bike Parking area — both monitored 24×7 with bright lighting and instant booking.
        </p>
      </div>

      {/* CAR PARKING CARD */}
      <div className="glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-[#F5C451]/35">
        <div className="relative h-72 lg:h-auto overflow-hidden">
          <img
            src={vipEntranceImg}
            alt="Luxury VIP Car Parking entrance with modern cars"
            className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
          />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5C451] text-[#080B14] text-xs font-mono font-bold shadow-lg">
            <CarFront className="h-4 w-4" /> CAR PARKING • 200 VIP SPACES
          </span>
        </div>

        <div className="p-8 flex flex-col justify-between gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#F8D26A]">
              2 Floors • 100 Cars Each
            </span>
            <h2 className="font-display text-3xl font-bold mt-1">VIP Car Parking</h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Spacious, luxury multi-level car parking designed for sedans, SUVs, EVs, and luxury sports cars with a signature gold-and-black entrance canopy and modern outer garden.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
              {CAR_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F8D26A] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
                <p className="text-slate-400">Ground VIP Floor</p>
                <p className="text-base font-bold text-white mt-0.5">₹80 / hr</p>
                <p className="text-emerald-400 mt-0.5">G-001 – G-100</p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-[#B7F536]/30 p-3">
                <p className="text-slate-400">VIP Upper Deck</p>
                <p className="text-base font-bold text-white mt-0.5">₹120 / hr</p>
                <p className="text-[#B7F536] mt-0.5">VIP-101 – VIP-200</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/parking-3d"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#246BFD] hover:bg-blue-500 text-white text-xs font-bold transition-all"
            >
              <Box className="h-4 w-4" /> View Car Deck in 3D
            </Link>
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5C451] hover:brightness-110 text-[#080B14] text-xs font-bold transition-all"
            >
              <CalendarCheck className="h-4 w-4" /> Book Car Slot
            </Link>
          </div>
        </div>
      </div>

      {/* BIKE PARKING CARD */}
      <div className="glass-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-[#B7F536]/35">
        <div className="relative h-72 lg:h-auto overflow-hidden lg:order-2">
          <img
            src={bikeParkingImg}
            alt="Dedicated smart bike and motorcycle parking zone"
            className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
          />
          <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#B7F536] text-[#080B14] text-xs font-mono font-bold shadow-lg">
            <Bike className="h-4 w-4" /> BIKE PARKING • TWO-WHEELER ZONE
          </span>
        </div>

        <div className="p-8 flex flex-col justify-between gap-6 lg:order-1">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-[#B7F536]">
              Dedicated Covered Zone
            </span>
            <h2 className="font-display text-3xl font-bold mt-1">Smart Bike Parking</h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              A separate, clean, and brightly lit covered area built specifically for motorcycles, scooters, and superbikes with numbered yellow bays and smart LED lane guidance.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-slate-200">
              {BIKE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#B7F536] shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono">
              <div className="rounded-2xl bg-white/5 border border-[#B7F536]/30 px-4 py-3">
                <p className="text-slate-400">Standard Bike Rate</p>
                <p className="text-base font-bold text-[#B7F536] mt-0.5">₹20 / hr</p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 flex items-center gap-2 text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> Protected &amp; Monitored 24×7
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/parking-3d"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-[#B7F536]/40 hover:bg-[#B7F536]/20 text-[#B7F536] text-xs font-bold transition-all"
            >
              <Box className="h-4 w-4" /> Explore Bike Zone in 3D
            </Link>
            <Link
              to="/reserve"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B7F536] hover:brightness-110 text-[#080B14] text-xs font-bold transition-all"
            >
              Reserve Bike Spot <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Visual Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl overflow-hidden">
          <img src={heroParkingImg} alt="Car guidance lane" className="w-full h-48 object-cover" />
          <div className="p-5 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-lg">Smart Car Guidance</h3>
              <p className="text-xs text-slate-400">Illuminated floor strips direct every car to open bays.</p>
            </div>
            <Link to="/live" className="text-xs font-bold text-[#B7F536] hover:underline shrink-0">Live Status →</Link>
          </div>
        </div>
        <div className="glass-panel rounded-2xl overflow-hidden">
          <img src={lotTopViewImg} alt="Top-view organized bays" className="w-full h-48 object-cover" />
          <div className="p-5 flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-lg">Organized Bay Layout</h3>
              <p className="text-xs text-slate-400">Wide lanes, crosswalks, and clear bay numbering.</p>
            </div>
            <Link to="/gallery" className="text-xs font-bold text-[#F8D26A] hover:underline shrink-0">View Gallery →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
