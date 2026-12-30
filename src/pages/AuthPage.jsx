import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login' }) {
  const [isSignup, setIsSignup] = useState(mode === 'register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isSignup) {
        await signUp({ fullName, email, password });
        navigate('/reserve');
      } else {
        await signIn({ email, password, role });
        navigate(role === 'admin' ? '/admin' : '/reserve');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-8 max-w-md w-full space-y-5 border border-white/15">
        <div className="text-center">
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#B7F536]">
            SMART PARKING 3D
          </p>
          <h1 className="font-display text-2xl font-bold text-white mt-1">
            {isSignup ? 'Create Account' : role === 'admin' ? 'Admin Panel Login' : 'Sign In'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isSignup
              ? 'Register to book parking spaces and receive QR passes.'
              : role === 'admin'
              ? 'Manage all 200 parking slots, reservations, and logs.'
              : 'Book your parking floor and manage reservations.'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        {!isSignup && (
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#080B14] border border-white/10">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                role === 'customer' ? 'bg-[#246BFD] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              User Login
            </button>
            <button
              type="button"
              onClick={() => setRole('admin')}
              className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                role === 'admin' ? 'bg-[#B7F536] text-[#080B14]' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Panel
            </button>
          </div>
        )}

        {isSignup && (
          <div className="relative">
            <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              required
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm text-white focus:outline-none focus:border-[#246BFD]"
            />
          </div>
        )}

        <div className="relative">
          <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm text-white focus:outline-none focus:border-[#246BFD]"
          />
        </div>

        <div className="relative">
          <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#080B14] border border-white/15 text-sm text-white focus:outline-none focus:border-[#246BFD]"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-[#B7F536] text-[#080B14] font-bold text-sm hover:brightness-110 transition-all glow-lime"
        >
          {isSignup ? 'Sign Up' : role === 'admin' ? 'Open Admin Panel' : 'Login & Book Parking'}
        </button>

        <p className="text-center text-xs text-slate-400">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsSignup((v) => !v)}
            className="text-[#B7F536] font-semibold hover:underline"
          >
            {isSignup ? 'Login' : 'Sign Up'}
          </button>
        </p>
      </form>
    </div>
  );
}
