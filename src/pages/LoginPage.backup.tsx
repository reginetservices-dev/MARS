import { useState } from 'react';
import { type User, MOCK_USERS, ROLE_LABELS } from '../data/mockData';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const ROLE_ICONS: Record<string, string> = {
  super_admin: '👑', admin: '🛡', project_manager: '📊',
  project_coordinator: '📋', team_user: '👤', accountant: '💰',
};

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('vikram@mars.com');
  const [password, setPassword] = useState('password');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showQuickLogin, setShowQuickLogin] = useState(false);

  const handleLogin = () => {
    setError('');
    setLoading(true);
    setTimeout(() => {
      const user = MOCK_USERS.find(u => u.email === email);
      if (user && password === 'password') {
        onLogin(user);
      } else {
        setError('Invalid email or password. Use any listed email with "password".');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left — Login Form */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-10 py-12 bg-white">
        {/* Logo */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">MARS</h1>
              <p className="text-xs text-slate-400 leading-none">Management & Registration System</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome back</h2>
          <p className="text-sm text-slate-500">Sign in to your account to continue</p>
        </div>

        {/* Form */}
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50"
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <span className="text-sm text-slate-600">Remember me</span>
            </label>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer">
              Forgot password?
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-sm disabled:opacity-60 cursor-pointer text-sm mt-1"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </div>

        {/* Quick Login */}
        <div className="mt-8">
          <button
            onClick={() => setShowQuickLogin(!showQuickLogin)}
            className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer underline"
          >
            Quick role login (demo)
          </button>

          {showQuickLogin && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {MOCK_USERS.map(user => (
                <button
                  key={user.id}
                  onClick={() => onLogin(user)}
                  className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-xl text-left transition-all cursor-pointer group"
                >
                  <span className="text-base">{ROLE_ICONS[user.role]}</span>
                  <div>
                    <p className="text-xs font-semibold text-slate-800 truncate">{user.name.split(' ')[0]}</p>
                    <p className="text-[10px] text-slate-400 truncate">{ROLE_LABELS[user.role]}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="mt-8 text-xs text-slate-400 text-center">
          © 2026 MARS – Management & Registration System. All rights reserved.
        </p>
      </div>

      {/* Right — Illustration */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at center, rgba(255,255,255,0.15) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center items-center text-center px-12 w-full">
          <div className="text-6xl mb-6">🏢</div>
          <h3 className="text-3xl font-bold text-white mb-3 tracking-tight">
            Real Estate<br />Reimagined
          </h3>
          <p className="text-slate-400 text-sm max-w-sm leading-relaxed mb-10">
            Seamlessly fetch customer data from Builder CRM, manage eRegistrations, and track your team — all in one powerful platform.
          </p>

          {/* Feature pills */}
          <div className="flex flex-col gap-3 w-full max-w-xs">
            {[
              { icon: '🔗', label: 'Builder CRM Integration', desc: 'Fetch client data instantly' },
              { icon: '📋', label: 'eRegistration Workflow', desc: 'End-to-end process management' },
              { icon: '🕐', label: 'Team Attendance Tracking', desc: 'IP-based check-in/check-out' },
              { icon: '📊', label: 'Real-time Dashboards', desc: 'Role-based analytics & reports' },
            ].map(feat => (
              <div key={feat.label} className="flex items-center gap-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3 text-left">
                <span className="text-xl">{feat.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-white">{feat.label}</p>
                  <p className="text-[11px] text-slate-400">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
