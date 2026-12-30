import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060910] py-8 px-4 sm:px-6 lg:px-8 no-print">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-[#246BFD] text-white font-display font-bold flex items-center justify-center">
            P
          </div>
          <span className="font-display font-bold text-white tracking-wider">PARKING SYSTEM</span>
        </div>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-[#B7F536]">Home</Link>
          <Link to="/parking-3d" className="hover:text-[#B7F536]">3D Live</Link>
          <Link to="/contact" className="hover:text-[#B7F536]">Support</Link>
        </div>
        <p>© {new Date().getFullYear()} Smart Parking 3D</p>
      </div>
    </footer>
  );
}
