import { useState, type ReactNode } from 'react';
import { type CRMPortalUser, CRM_ROLE_LABELS } from '../data/crmPortalData';

export type CRMPage =
  | 'dashboard'
  // Section 1 – Project Onboard Details
  | 'project_onboard'
  // Section 2 – Registered Documents
  | 'registered_docs'
  | 'pending_docs'
  | 'submitted_sro'
  // Section 3 – Client Data Entry
  | 'client_data_entry'
  // Operations
  | 'appointments'
  | 'notifications'
  // Admin only
  | 'user_management'
  | 'role_management';

interface NavItem { id: CRMPage; label: string; icon: string; badge?: number; section?: string; adminOnly?: boolean; }

const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⬛' },

  // ── Section 1
  { id: 'project_onboard', label: 'Project Onboard Details', icon: '🏗', section: '1. Project Onboard Details' },

  // ── Section 2
  { id: 'registered_docs',   label: 'Successfully Registered',   icon: '✅', section: '2. Registered Documents' },
  { id: 'pending_docs',      label: 'Pending Documents',         icon: '⏳', badge: 3 },
  { id: 'submitted_sro',     label: 'Submitted to SRO',          icon: '🏛' },

  // ── Section 3
  { id: 'client_data_entry', label: 'Client Data Entry Details', icon: '👤', section: '3. Client Data Entry' },

  // ── Operations
  { id: 'appointments',  label: 'Appointments',  icon: '📅', section: 'Operations' },
  { id: 'notifications', label: 'Notifications', icon: '🔔', badge: 2 },

  // ── Admin
  { id: 'user_management', label: 'User Management', icon: '👥', section: 'Admin', adminOnly: true },
  { id: 'role_management', label: 'Role Management',  icon: '🔑', adminOnly: true },
];

const ROLE_COLORS: Record<CRMPortalUser['role'], string> = {
  crm_admin: 'bg-rose-600',
  crm_executive: 'bg-teal-600',
  crm_viewer: 'bg-cyan-600',
};

interface CRMPortalLayoutProps {
  user: CRMPortalUser;
  page: CRMPage;
  onNavigate: (p: CRMPage) => void;
  onLogout: () => void;
  children: ReactNode;
}

export default function CRMPortalLayout({ user, page, onNavigate, onLogout, children }: CRMPortalLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const isAdmin = user.role === 'crm_admin';
  const visibleNav = NAV.filter(n => !n.adminOnly || isAdmin);

  const breadcrumb = NAV.find(n => n.id === page)?.label || 'Dashboard';
  const totalBadge = visibleNav.reduce((s, n) => s + (n.badge || 0), 0);

  let lastSection = '';

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#F0FDF4' }}>
      {/* Sidebar */}
      <aside
        className={`${collapsed ? 'w-16' : 'w-64'} flex flex-col flex-shrink-0 transition-all duration-200 overflow-hidden`}
        style={{ background: '#064E3B' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-emerald-800/60">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-white font-bold text-sm tracking-wide">CRM Portal</span>
              <span className="text-emerald-400 text-[10px]">Builder Documents & SRO</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto text-emerald-400 hover:text-white cursor-pointer text-xs flex-shrink-0"
          >
            {collapsed ? '▶' : '◀'}
          </button>
        </div>

        {/* User mini profile */}
        {!collapsed && (
          <div className="px-4 py-3 border-b border-emerald-800/60">
            <div className="flex items-center gap-2.5">
              <div className={`w-7 h-7 ${ROLE_COLORS[user.role]} rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0`}>
                {user.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user.name}</p>
                <p className="text-emerald-400 text-[10px] truncate">{CRM_ROLE_LABELS[user.role]}</p>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" title="Online" />
            </div>
            {isAdmin && !collapsed && (
              <div className="mt-2 flex items-center gap-1.5">
                <span className="text-[9px] bg-rose-500/30 text-rose-300 px-2 py-0.5 rounded-full font-semibold">⚡ Admin</span>
                <span className="text-[9px] text-emerald-500">Full Access</span>
              </div>
            )}
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {visibleNav.map(item => {
            const showSection = item.section && item.section !== lastSection;
            if (showSection) lastSection = item.section!;
            return (
              <div key={item.id}>
                {showSection && !collapsed && (
                  <div className="px-3 pt-4 pb-1">
                    <span className={`text-[10px] font-semibold uppercase tracking-widest ${item.adminOnly ? 'text-rose-400' : 'text-emerald-600'}`}>
                      {item.adminOnly && '🔑 '}{item.section}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer mb-0.5
                    ${page === item.id
                      ? item.adminOnly ? 'bg-rose-600 text-white shadow-sm' : 'bg-emerald-500 text-white shadow-sm'
                      : 'text-emerald-300 hover:bg-emerald-800/50 hover:text-white'}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="text-base flex-shrink-0">{item.icon}</span>
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{item.label}</span>
                      {item.badge && <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">{item.badge}</span>}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Back to portal selection */}
        {!collapsed && (
          <div className="px-3 pb-2 border-t border-emerald-800/60 pt-2">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium text-emerald-400 hover:bg-emerald-800/50 hover:text-white transition-all cursor-pointer"
            >
              <span>↩</span>
              <span>Back to Portal Selection</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-emerald-100 px-6 py-3 flex items-center gap-4 flex-shrink-0 shadow-sm">
          <div className="flex items-center gap-1.5 text-sm text-slate-500 mr-2">
            <span className="text-emerald-700 font-semibold">CRM Portal</span>
            <span>/</span>
            <span className="text-slate-900 font-medium">{breadcrumb}</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-sm relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              placeholder="Search documents, clients, projects..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-emerald-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/50"
            />
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* Project selector */}
            <select className="text-sm border border-emerald-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white">
              <option>All Projects</option>
              <option>Skyline Heights</option>
              <option>Green Valley</option>
              <option>Marina Cove</option>
            </select>

            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">14 Aug 2026</span>

            {/* Admin badge */}
            {isAdmin && (
              <button onClick={() => onNavigate('user_management')}
                className="flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg hover:bg-rose-100 cursor-pointer transition-all">
                👥 Manage Users
              </button>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="w-8 h-8 rounded-lg bg-emerald-50 hover:bg-emerald-100 flex items-center justify-center text-base cursor-pointer relative"
              >
                🔔
                {totalBadge > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white font-bold flex items-center justify-center">{totalBadge}</span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 w-80 bg-white border border-emerald-100 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 bg-emerald-50">
                    <span className="text-sm font-semibold text-slate-800">Notifications</span>
                  </div>
                  {[
                    { icon: '✅', msg: 'DOC-001 Sale Agreement registered successfully at SRO Thane', time: '2h ago' },
                    { icon: '📅', msg: 'Appointment CAPT-001 confirmed for 15-Aug-2026', time: '3h ago' },
                    { icon: '⏳', msg: 'DOC-005 Allotment Letter still pending — action required', time: '5h ago' },
                  ].map((n, i) => (
                    <div key={i} className="px-4 py-3 border-b border-slate-100 hover:bg-slate-50">
                      <div className="flex items-start gap-3">
                        <span className="text-lg">{n.icon}</span>
                        <div>
                          <p className="text-xs text-slate-700">{n.msg}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* User badge */}
            <div className={`flex items-center gap-2 border rounded-lg px-3 py-1.5 ${isAdmin ? 'border-rose-200 bg-rose-50' : 'border-emerald-200 bg-emerald-50'}`}>
              <div className={`w-6 h-6 ${ROLE_COLORS[user.role]} rounded-full flex items-center justify-center text-white text-[9px] font-bold`}>
                {user.avatar}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-slate-800 leading-none">{user.name.split(' ')[0]}</span>
                <span className={`text-[9px] ${isAdmin ? 'text-rose-600' : 'text-emerald-600'}`}>{CRM_ROLE_LABELS[user.role]}</span>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="text-xs font-medium text-slate-500 hover:text-red-500 cursor-pointer px-2 py-1 rounded hover:bg-red-50 transition-all"
            >
              ⏻ Exit
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6" style={{ background: '#F0FDF4' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
