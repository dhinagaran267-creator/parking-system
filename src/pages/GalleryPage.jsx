import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import heroParkingImg from '../assets/hero-parking.jpg';
import vipEntranceImg from '../assets/vip-entrance.jpg';
import bikeParkingImg from '../assets/bike-parking.jpg';
import lotTopViewImg from '../assets/lot-topview.jpg';

const CATEGORIES = ['All', 'Car Parking', 'VIP Entrance', 'Bike Parking', 'Top View'];

const PHOTOS = [
  {
    id: 1,
    src: vipEntranceImg,
    title: 'Luxury Gold & Black VIP Entrance',
    category: 'VIP Entrance',
    desc: 'Signature illuminated marble canopy welcoming luxury vehicles with palm planters and warm recessed lighting.',
  },
  {
    id: 2,
    src: heroParkingImg,
    title: 'Smart Car Guidance Lane',
    category: 'Car Parking',
    desc: 'High-tech interior parking corridor featuring glowing floor guidance projections and sleek modern bays.',
  },
  {
    id: 3,
    src: bikeParkingImg,
    title: 'Dedicated Bike Parking Zone',
    category: 'Bike Parking',
    desc: 'Covered underground motorcycle and superbike area with yellow-marked bays and LED lane indicators.',
  },
  {
    id: 4,
    src: lotTopViewImg,
    title: 'Top-View Organized Bay Layout',
    category: 'Top View',
    desc: 'Aerial layout displaying numbered yellow bays, crisp white dashed driving lanes, crosswalks, and greenery.',
  },
];

export default function GalleryPage() {
  const [filter, setFilter] = useState('All');
  const [activePhoto, setActivePhoto] = useState(null);

  const visible = filter === 'All' ? PHOTOS : PHOTOS.filter((p) => p.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#B7F536]">
            Photo Collection
          </span>
          <h1 className="font-display text-4xl font-bold mt-1">Facility Gallery</h1>
          <p className="text-sm text-slate-300 mt-2 max-w-xl">
            Browse reference photos of our VIP car entrance, smart guidance lanes, dedicated bike parking area, and organized top-view layout.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                filter === c
                  ? 'bg-[#B7F536] text-[#080B14] border-[#B7F536]'
                  : 'border-white/15 text-slate-300 hover:bg-white/10'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visible.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActivePhoto(p)}
            className="text-left glass-card rounded-3xl overflow-hidden group border border-white/10 hover:border-[#F5C451]/60 transition-all"
          >
            <div className="relative h-64 sm:h-72 overflow-hidden">
              <img
                src={p.src}
                alt={p.title}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#080B14]/85 border border-[#F5C451]/50 text-[11px] font-mono font-bold text-[#F8D26A]">
                {p.category}
              </span>
              <span className="absolute bottom-4 right-4 h-9 w-9 rounded-full bg-[#080B14]/80 border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-4 w-4" />
              </span>
            </div>
            <div className="p-6">
              <h2 className="font-display text-xl font-bold text-white">{p.title}</h2>
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{p.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setActivePhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full glass-panel rounded-3xl overflow-hidden border border-white/20"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActivePhoto(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/70 text-white hover:bg-[#B7F536] hover:text-[#080B14] transition-colors"
              aria-label="Close photo"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={activePhoto.src} alt={activePhoto.title} className="w-full max-h-[70vh] object-contain bg-black" />
            <div className="p-5">
              <span className="text-[11px] font-mono uppercase text-[#F8D26A]">{activePhoto.category}</span>
              <h3 className="font-display text-2xl font-bold text-white mt-0.5">{activePhoto.title}</h3>
              <p className="text-sm text-slate-300 mt-1">{activePhoto.desc}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
