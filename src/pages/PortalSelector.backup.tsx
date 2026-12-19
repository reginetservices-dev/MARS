import { useState } from 'react';
import { type User } from '../data/mockData';
import { type CRMPortalUser, CRM_PORTAL_USERS } from '../data/crmPortalData';
import { login, saveAccessToken } from '../services/api';

interface PortalSelectorProps {
  onMARSLogin: (user: User) => void;
  onCRMLogin: (user: CRMPortalUser) => void;
}

type ActivePortal = 'select' | 'mars' | 'crm';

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

export default function PortalSelector({
  onMARSLogin,
  onCRMLogin,
}: PortalSelectorProps) {
  const [portal, setPortal] = useState<ActivePortal>('select');

  const [employeeCode, setEmployeeCode] = useState('MARS001');
  const [marsPassword, setMarsPassword] = useState('Admin@123');

  const [crmEmail, setCrmEmail] = useState('arjun@buildercrm.com');
  const [crmPassword, setCrmPassword] = useState('crm123');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // ============================================================
  // MARS LOGIN - REAL BACKEND
  // ============================================================

  const handleMARSLogin = async () => {
    setError('');

    if (!employeeCode.trim() || !marsPassword) {
      setError('Please enter employee code and password.');
      return;
    }

    setLoading(true);

    try {
      const response = await login(
        employeeCode.trim(),
        marsPassword,
      );

      // Save JWT token
      saveAccessToken(response.accessToken);

      // Convert backend role
      const role = mapBackendRole(response.user.role.name);

      // Convert backend user to frontend User model
      const user: User = {
        id: String(response.user.id),
        name: `${response.user.firstName} ${response.user.lastName}`.trim(),
        email: response.user.email,
        role,
        avatar:
          `${response.user.firstName?.[0] || ''}${response.user.lastName?.[0] || ''}`.toUpperCase(),
      };

      // Login successful
      onMARSLogin(user);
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

  // ============================================================
  // CRM LOGIN - EXISTING MOCK LOGIN
  // ============================================================

  const handleCRMLogin = () => {
    setError('');
    setLoading(true);

    setTimeout(() => {
      const user = CRM_PORTAL_USERS.find(
        (u) => u.email === crmEmail,
      );

      if (user && crmPassword === user.password) {
        onCRMLogin(user);
      } else {
        setError(
          'Invalid CRM credentials. Please check your email and password.',
        );
        setLoading(false);
      }
    }, 500);
  };

  // ============================================================
  // RESET
  // ============================================================

  const resetForm = () => {
    setEmployeeCode('MARS001');
    setMarsPassword('Admin@123');

    setCrmEmail('arjun@buildercrm.com');
    setCrmPassword('crm123');

    setError('');
    setLoading(false);
    setShowPassword(false);
  };

  // ============================================================
  // PORTAL SELECTION
  // ============================================================

  if (portal === 'select') {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">

        {/* Background pattern */}
        <div
          className="fixed inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'radial-gradient(circle at center, white 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Glow */}
        <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="fixed bottom-1/4 right-1/4 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center w-full max-w-2xl">

          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">

            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30">
              <span className="text-white font-black text-xl">
                M
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                MARS
              </h1>

              <p className="text-xs text-slate-400">
                Management & Registration System
              </p>
            </div>

          </div>

          <p className="text-slate-400 text-sm mb-8 text-center">
            Select your portal to continue
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full">

            {/* ==================================================
                MARS PORTAL
            ================================================== */}

            <button
              type="button"
              onClick={() => {
                setPortal('mars');
                setEmployeeCode('MARS001');
                setMarsPassword('Admin@123');
                setError('');
              }}
              className="group relative bg-white/5 hover:bg-blue-600/20 border border-white/10 hover:border-blue-500/60 rounded-2xl p-7 text-left transition-all duration-200 cursor-pointer overflow-hidden"
            >

              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative z-10">

                <div className="w-14 h-14 bg-blue-600/20 group-hover:bg-blue-600/40 border border-blue-500/30 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-all">
                  🏢
                </div>

                <h2 className="text-lg font-bold text-white mb-2">
                  MARS Portal
                </h2>

                <p className="text-sm text-slate-400 leading-relaxed mb-5">
                  For Super Admins, Admins, Project Managers,
                  Coordinators, Team Users and Accountants.
                </p>

                <div className="flex flex-wrap gap-1.5">

                  {[
                    'Registration',
                    'CRM Fetch',
                    'Attendance',
                    'Reports',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/20"
                    >
                      {tag}
                    </span>
                  ))}

                </div>

              </div>

              <div className="absolute bottom-5 right-5 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity text-lg">
                →
              </div>

            </button>

            {/* ==================================================
                CRM PORTAL
            ================================================== */}

            <button
              type="button"
              onClick={() => {
                setPortal('crm');
                setCrmEmail('arjun@buildercrm.com');
                setCrmPassword('crm123');
                setError('');
              }}
              className="group relative bg-white/5 hover:bg-emerald-600/20 border border-white/10 hover:border-emerald-500/60 rounded-2xl p-7 text-left transition-all duration-200 cursor-pointer overflow-hidden"
            >

              <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative z-10">

                <div className="w-14 h-14 bg-emerald-600/20 group-hover:bg-emerald-600/40 border border-emerald-500/30 rounded-2xl flex items-center justify-center text-2xl mb-5 transition-all">
                  🔗
                </div>

                <h2 className="text-lg font-bold text-white mb-2">
                  CRM Portal
                </h2>

                <p className="text-sm text-slate-400 leading-relaxed mb-5">
                  For Builder CRM teams to manage documents,
                  track SRO submissions, appointments and project creation.
                </p>

                <div className="flex flex-wrap gap-1.5">

                  {[
                    'Documents',
                    'SRO Status',
                    'Appointments',
                    'Project Draft',
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20"
                    >
                      {tag}
                    </span>
                  ))}

                </div>

              </div>

              <div className="absolute bottom-5 right-5 text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity text-lg">
                →
              </div>

            </button>

          </div>

          <p className="text-slate-600 text-xs mt-10">
            © 2026 MARS – Management & Registration System
          </p>

        </div>
      </div>
    );
  }

  // ============================================================
  // LOGIN SCREEN
  // ============================================================

  const isCRM = portal === 'crm';

  const accentButton = isCRM
    ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500'
    : 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500';

  const accentText = isCRM
    ? 'text-emerald-400'
    : 'text-blue-400';

  const portalName = isCRM
    ? 'CRM Portal'
    : 'MARS Portal';

  const portalIcon = isCRM ? '🔗' : '🏢';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row relative overflow-hidden">

      {/* Background */}
      <div
        className="fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle at center, white 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div
        className={`fixed top-1/3 left-1/4 w-96 h-96 ${
          isCRM
            ? 'bg-emerald-600/15'
            : 'bg-blue-600/15'
        } rounded-full blur-3xl pointer-events-none`}
      />

      {/* ========================================================
          LEFT SIDE
      ======================================================== */}

      <div className="relative z-10 w-full lg:w-[480px] flex flex-col justify-center px-10 py-12 flex-shrink-0">

        {/* Back */}
        <button
          type="button"
          onClick={() => {
            setPortal('select');
            resetForm();
          }}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm mb-10 cursor-pointer w-fit transition-colors"
        >
          ← Back to portal selection
        </button>

        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">

          <div
            className={`w-10 h-10 ${
              isCRM ? 'bg-emerald-600' : 'bg-blue-600'
            } rounded-xl flex items-center justify-center shadow-lg`}
          >
            <span className="text-white font-bold text-lg">
              M
            </span>
          </div>

          <div>

            <div className="flex items-center gap-2">

              <h1 className="text-xl font-bold text-white">
                MARS
              </h1>

              <span
                className={`text-[10px] px-2 py-0.5 rounded-full border ${
                  isCRM
                    ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                    : 'text-blue-400 border-blue-500/30 bg-blue-500/10'
                }`}
              >
                {portalName}
              </span>

            </div>

            <p className="text-xs text-slate-500">
              Management & Registration System
            </p>

          </div>

        </div>

        {/* Heading */}
        <div className="mb-8">

          <h2 className="text-2xl font-bold text-white mb-2">
            Sign in
          </h2>

          <p className="text-sm text-slate-500">
            {isCRM
              ? 'Access your Builder CRM portal account'
              : 'Access your MARS portal account'}
          </p>

        </div>

        {/* ======================================================
            MARS LOGIN FORM
        ====================================================== */}

        {!isCRM ? (
          <div className="flex flex-col gap-5">

            {/* Employee Code */}
            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Employee Code
              </label>

              <input
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="Enter employee code"
                autoComplete="username"
                disabled={loading}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
              />

            </div>

            {/* Password */}
            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={marsPassword}
                  onChange={(e) => setMarsPassword(e.target.value)}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleMARSLogin();
                    }
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-16 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-400 hover:text-blue-300"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

            </div>

            {/* Remember */}
            <div className="flex items-center justify-between">

              <label className="flex items-center gap-2 cursor-pointer">

                <input
                  type="checkbox"
                  className="w-4 h-4 accent-blue-600"
                  disabled={loading}
                />

                <span className="text-sm text-slate-500">
                  Remember me
                </span>

              </label>

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  setError(
                    'Please contact your administrator to reset your password.',
                  )
                }
                className="text-sm text-blue-400 hover:text-blue-300"
              >
                Forgot password?
              </button>

            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* Login */}
            <button
              type="button"
              onClick={handleMARSLogin}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">

                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />

                  Signing in...

                </span>
              ) : (
                'Sign In to MARS Portal'
              )}
            </button>

            {/* Demo */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">

              <p className="text-xs font-semibold text-blue-400 mb-2">
                Development Login
              </p>

              <p className="text-xs text-slate-500">
                Employee Code:{' '}
                <span className="text-slate-300">
                  MARS001
                </span>
              </p>

              <p className="text-xs text-slate-500">
                Password:{' '}
                <span className="text-slate-300">
                  Admin@123
                </span>
              </p>

            </div>

          </div>
        ) : (

          // ====================================================
          // CRM LOGIN FORM
          // ====================================================

          <div className="flex flex-col gap-5">

            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={crmEmail}
                onChange={(e) => setCrmEmail(e.target.value)}
                placeholder="Enter email"
                disabled={loading}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

            </div>

            <div>

              <label className="block text-sm font-medium text-slate-300 mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={crmPassword}
                  onChange={(e) => setCrmPassword(e.target.value)}
                  placeholder="Enter password"
                  disabled={loading}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleCRMLogin();
                    }
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-16 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-emerald-400"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>

              </div>

            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={handleCRMLogin}
              disabled={loading}
              className={`w-full ${accentButton} text-white font-semibold py-3 rounded-xl transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed`}
            >
              {loading ? 'Signing in...' : 'Sign In to CRM Portal'}
            </button>

            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">

              <p className="text-xs font-semibold text-emerald-400 mb-2">
                Development Login
              </p>

              <p className="text-xs text-slate-500">
                Email:{' '}
                <span className="text-slate-300">
                  arjun@buildercrm.com
                </span>
              </p>

              <p className="text-xs text-slate-500">
                Password:{' '}
                <span className="text-slate-300">
                  crm123
                </span>
              </p>

            </div>

          </div>
        )}

        {/* Footer */}
        <p className="mt-8 text-xs text-slate-600">
          © 2026 MARS – Management & Registration System
        </p>

      </div>

      {/* ========================================================
          RIGHT SIDE
      ======================================================== */}

      <div className="hidden lg:flex flex-1 relative z-10 items-center justify-center px-12">

        <div className="max-w-xl text-center">

          <div
            className={`mx-auto w-20 h-20 rounded-3xl flex items-center justify-center text-4xl mb-8 ${
              isCRM
                ? 'bg-emerald-600/20 border border-emerald-500/30'
                : 'bg-blue-600/20 border border-blue-500/30'
            }`}
          >
            {portalIcon}
          </div>

          <h3 className="text-4xl font-black text-white mb-5 whitespace-pre-line">
            {isCRM
              ? 'Builder CRM\nTeam Portal'
              : 'MARS Management\nPortal'}
          </h3>

          <p className="text-slate-400 text-sm leading-relaxed mb-10 max-w-md mx-auto">
            {isCRM
              ? 'Manage documents, track SRO submissions, schedule appointments and create project drafts — all in one place.'
              : 'End-to-end real estate registration management with CRM integration, team attendance and role-based access.'}
          </p>

          <div className="flex flex-col gap-3">

            {(isCRM
              ? [
                  {
                    icon: '📄',
                    label: 'Registered Documents',
                    desc: 'Download completed registrations',
                  },
                  {
                    icon: '⏳',
                    label: 'Pending Documents',
                    desc: 'Track document checklist status',
                  },
                  {
                    icon: '📤',
                    label: 'Submitted to SRO',
                    desc: 'Monitor SRO submission pipeline',
                  },
                  {
                    icon: '📅',
                    label: 'Appointments',
                    desc: 'Schedule and manage client visits',
                  },
                  {
                    icon: '📋',
                    label: 'Project Drafts',
                    desc: 'Create and manage project setups',
                  },
                ]
              : [
                  {
                    icon: '🔗',
                    label: 'CRM Integration',
                    desc: 'Fetch clients from Builder CRM',
                  },
                  {
                    icon: '📋',
                    label: 'eRegistration',
                    desc: 'End-to-end registration workflow',
                  },
                  {
                    icon: '🕐',
                    label: 'Team Attendance',
                    desc: 'IP-based check-in & tracking',
                  },
                  {
                    icon: '📊',
                    label: 'Analytics',
                    desc: 'Real-time dashboards & reports',
                  },
                ]
            ).map((feature) => (
              <div
                key={feature.label}
                className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-xl px-5 py-4 text-left"
              >

                <span className="text-xl w-8 text-center">
                  {feature.icon}
                </span>

                <div>

                  <p className="text-sm font-semibold text-white">
                    {feature.label}
                  </p>

                  <p className="text-xs text-slate-500">
                    {feature.desc}
                  </p>

                </div>

              </div>
            ))}

          </div>

        </div>

      </div>

    </div>
  );
}