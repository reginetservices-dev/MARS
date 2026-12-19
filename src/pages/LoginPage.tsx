import { useState } from 'react';
import { type User } from '../data/mockData';
import { login, saveAccessToken } from '../services/api';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

function mapBackendRole(roleName: string): User['role'] {
  const roleMap: Record<string, User['role']> = {
    'Super Admin': 'super_admin',
    Admin: 'admin',
    'Project Manager': 'project_manager',
    'Project Coordinator': 'project_coordinator',
    'Team User': 'team_user',
    Accountant: 'accountant',
  };

  return roleMap[roleName] || 'team_user';
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [employeeCode, setEmployeeCode] = useState('MARS001');
  const [password, setPassword] = useState('Admin@123');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');

    if (!employeeCode.trim() || !password) {
      setError('Please enter employee code and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await login(
        employeeCode.trim(),
        password,
      );

      // Save JWT token for authenticated API requests
      saveAccessToken(response.accessToken);

      // Save user information when Remember Me is selected
      if (remember) {
        localStorage.setItem(
          'mars_user',
          JSON.stringify(response.user),
        );
      } else {
        localStorage.removeItem('mars_user');
      }

      // Convert backend role to frontend role
      const role = mapBackendRole(response.user.role.name);

      // Convert backend user to existing frontend User structure
      const user: User = {
        id: String(response.user.id),
        name: `${response.user.firstName} ${response.user.lastName}`.trim(),
        email: response.user.email,
        role,
        avatar:
          `${response.user.firstName?.[0] || ''}${response.user.lastName?.[0] || ''}`.toUpperCase(),
      };

      // Login successful
      onLogin(user);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to login. Please try again.';

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white">

      {/* =========================================================
          LEFT SIDE - LOGIN FORM
      ========================================================= */}
      <div className="w-full lg:w-[480px] flex flex-col justify-center px-10 py-12 bg-white">

        {/* Logo */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">

            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">
                M
              </span>
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                MARS
              </h1>

              <p className="text-xs text-slate-400 leading-none">
                Management & Registration System
              </p>
            </div>

          </div>
        </div>

        {/* Heading */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            Welcome back
          </h2>

          <p className="text-sm text-slate-500">
            Sign in to your account to continue
          </p>
        </div>

        {/* =====================================================
            LOGIN FORM
        ===================================================== */}
        <div className="flex flex-col gap-4">

          {/* Employee Code */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Employee Code
            </label>

            <input
              type="text"
              value={employeeCode}
              onChange={(e) => setEmployeeCode(e.target.value)}
              placeholder="Enter employee code"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50"
              autoComplete="username"
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50"
              autoComplete="current-password"
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleLogin();
                }
              }}
            />
          </div>

          {/* Remember Me / Forgot Password */}
          <div className="flex items-center justify-between">

            <label className="flex items-center gap-2 cursor-pointer">

              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded"
                disabled={loading}
              />

              <span className="text-sm text-slate-600">
                Remember me
              </span>

            </label>

            <button
              type="button"
              disabled={loading}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium cursor-pointer disabled:opacity-50"
              onClick={() => {
                setError(
                  'Please contact your administrator to reset your password.',
                );
              }}
            >
              Forgot password?
            </button>

          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Login Button */}
          <button
            type="button"
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm mt-1"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">

                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />

                Signing in...

              </span>
            ) : (
              'Sign In'
            )}
          </button>

        </div>

        {/* =====================================================
            DEMO LOGIN INFORMATION
        ===================================================== */}
        <div className="mt-8 bg-blue-50 border border-blue-100 rounded-xl p-4">

          <p className="text-xs font-semibold text-blue-800 mb-1">
            Demo Login
          </p>

          <p className="text-xs text-blue-600">
            Employee Code: MARS001
          </p>

          <p className="text-xs text-blue-600">
            Password: Admin@123
          </p>

        </div>

        {/* Footer */}
        <p className="mt-8 text-xs text-slate-400 text-center">
          © 2026 MARS – Management & Registration System.
          All rights reserved.
        </p>

      </div>

      {/* =========================================================
          RIGHT SIDE - MARS INFORMATION
      ========================================================= */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 relative overflow-hidden">

        {/* Background Pattern */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle at center, rgba(255,255,255,0.15) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-600/30 rounded-full blur-3xl" />

        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl" />

        {/* Main Content */}
        <div className="relative z-10 flex flex-col justify-center items-center text-center px-12 w-full">

          {/* Icon */}
          <div className="text-6xl mb-6">
            🏢
          </div>

          {/* Heading */}
          <h3 className="text-3xl font-bold text-white mb-3 tracking-tight">
            Real Estate
            <br />
            Reimagined
          </h3>

          {/* Description */}
          <p className="text-slate-300 text-sm max-w-md mb-8">
            Seamlessly fetch customer data from Builder CRM,
            manage eRegistrations, and track your team —
            all in one powerful platform.
          </p>

          {/* Feature Cards */}
          <div className="flex flex-col gap-3 w-full max-w-xs">

            {/* CRM */}
            <div className="flex items-center gap-3 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-left">

              <span className="text-xl">
                🔗
              </span>

              <div>
                <p className="text-sm font-semibold text-white">
                  Builder CRM Integration
                </p>

                <p className="text-xs text-slate-400">
                  Fetch client data instantly
                </p>
              </div>

            </div>

            {/* eRegistration */}
            <div className="flex items-center gap-3 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-left">

              <span className="text-xl">
                📋
              </span>

              <div>
                <p className="text-sm font-semibold text-white">
                  eRegistration Workflow
                </p>

                <p className="text-xs text-slate-400">
                  End-to-end process management
                </p>
              </div>

            </div>

            {/* Attendance */}
            <div className="flex items-center gap-3 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-left">

              <span className="text-xl">
                🕐
              </span>

              <div>
                <p className="text-sm font-semibold text-white">
                  Team Attendance
                </p>

                <p className="text-xs text-slate-400">
                  Check-in/out with IP tracking
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}