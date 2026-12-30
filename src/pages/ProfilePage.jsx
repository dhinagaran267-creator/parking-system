import { Link } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, isAuthenticated, signOut } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Sign in to view your profile</h1>
        <Link to="/login" className="inline-block px-6 py-3 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-sm">Login / Register</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="glass-panel rounded-3xl p-8 space-y-5">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-[#246BFD] flex items-center justify-center">
            <User className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold">{user.full_name}</h1>
            <p className="text-sm text-slate-400">{user.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#B7F536]/15 text-[#B7F536] text-[10px] font-mono uppercase">{user.role}</span>
          </div>
        </div>
        <button onClick={signOut} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/35 text-red-300 text-xs font-bold">
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );
}
