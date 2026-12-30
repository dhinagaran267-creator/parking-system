import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Parking Options', to: '/parking-options' },
  { label: '3D Live', to: '/parking-3d' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Support', to: '/contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, isAdmin, user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleNavClick = (e, to) => {
    setOpen(false);
    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.slice(2);
      if (window.location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3 no-print">
      <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-5 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#246BFD] to-[#B7F536] flex items-center justify-center font-display font-extrabold text-[#080B14] text-lg">
            P
          </div>
          <span className="font-display font-bold text-sm sm:text-base tracking-wider text-white uppercase">
            PARKING SYSTEM
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {LINKS.map((l) =>
            l.to.startsWith('/#') ? (
              <a
                key={l.to}
                href={l.to}
                onClick={(e) => handleNavClick(e, l.to)}
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/10 transition-all"
              >
                {l.label}
              </a>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-[#B7F536] text-[#080B14] glow-lime'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {l.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          {isAuthenticated ? (
            <>
              <Link
                to="/live"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors"
              >
                Live Status
              </Link>
              <Link
                to="/reserve"
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#246BFD] text-white hover:bg-blue-500 transition-colors"
              >
                Book Parking
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 border border-[#B7F536]/40 text-[#B7F536] hover:bg-[#B7F536]/15 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Panel
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 text-xs text-slate-200">
                <User className="h-3.5 w-3.5 text-[#B7F536]" />
                {user?.full_name?.split(' ')[0] || 'User'}
              </span>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl border border-white/15 text-slate-300 hover:text-white hover:bg-white/10"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 border border-white/15 hover:bg-white/10 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#B7F536] text-[#080B14] hover:brightness-110 transition-all glow-lime"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-xl border border-white/15 text-white"
          aria-label="Toggle Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden max-w-7xl mx-auto mt-2 glass-panel rounded-2xl p-3 flex flex-col gap-1.5">
          {LINKS.map((l) =>
            l.to.startsWith('/#') ? (
              <a
                key={l.to}
                href={l.to}
                onClick={(e) => handleNavClick(e, l.to)}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                {l.label}
              </a>
            ) : (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-sm font-semibold ${
                    isActive ? 'bg-[#B7F536] text-[#080B14]' : 'text-slate-200 hover:bg-white/10'
                  }`
                }
              >
                {l.label}
              </NavLink>
            )
          )}
          <div className="pt-2 mt-1 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/reserve"
                  onClick={() => setOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#246BFD] text-white"
                >
                  Book Parking
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="text-center px-4 py-2.5 rounded-xl text-xs font-bold border border-[#B7F536]/40 text-[#B7F536]"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-slate-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="text-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#B7F536] text-[#080B14]"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
