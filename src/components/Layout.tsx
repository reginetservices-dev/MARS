import { useState, type ReactNode } from 'react';
import { type User, type Role, ROLE_LABELS } from '../data/mockData';
import { Avatar, Badge, StatusDot } from './ui';

type Page =
  | 'dashboard' | 'projects' | 'crm_dashboard' | 'crm_search' | 'crm_config' | 'crm_sync'
  | 'clients' | 'registrations' | 'appointments' | 'attendance' | 'reports' | 'audit_logs'
  | 'users' | 'roles' | 'settings' | 'my_attendance' | 'activity_log' | 'notifications';

interface NavItem {
  id: Page;
  label: string;
  icon: string;
  roles: Role[];
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '⬛', roles: ['super_admin', 'admin', 'project_manager', 'project_coordinator', 'team_user', 'accountant'] },
  { id: 'projects', label: 'Projects', icon: '🏗', roles: ['super_admin', 'admin', 'project_manager', 'project_coordinator'] },
  // CRM section
  { id: 'crm_dashboard', label: 'CRM Dashboard', icon: '🔗', roles: ['super_admin', 'admin', 'team_user'], section: 'CRM Integration' },
  { id: 'crm_search', label: 'Client Search', icon: '🔍', roles: ['super_admin', 'admin', 'team_user'] },
  { id: 'crm_config', label: 'CRM Config', icon: '⚙', roles: ['super_admin', 'admin'] },
  { id: 'crm_sync', label: 'Sync History', icon: '🔄', roles: ['super_admin', 'admin'] },
  // Clients & Registrations
  { id: 'clients', label: 'Clients', icon: '👤', roles: ['super_admin', 'admin', 'project_manager', 'project_coordinator', 'team_user'], section: 'Operations' },
  { id: 'registrations', label: 'Registrations', icon: '📋', roles: ['super_admin', 'admin', 'project_manager', 'project_coordinator', 'team_user'] },
  { id: 'appointments', label: 'Appointments', icon: '📅', roles: ['super_admin', 'admin', 'project_manager', 'project_coordinator', 'team_user'] },
  // Finance
  { id: 'reports', label: 'Reports', icon: '📊', roles: ['super_admin', 'admin', 'project_manager', 'accountant'], section: 'Analytics' },
  { id: 'audit_logs', label: 'Audit Logs', icon: '📝', roles: ['super_admin', 'admin'] },
  { id: 'activity_log', label: 'Activity Log', icon: '📌', roles: ['super_admin', 'admin'] },
  // People
  { id: 'users', label: 'Users', icon: '👥', roles: ['super_admin', 'admin'], section: 'Admin' },
  { id: 'roles', label: 'Roles & Permissions', icon: '🔒', roles: ['super_admin'] },
  { id: 'attendance', label: 'Attendance', icon: '🕐', roles: ['super_admin', 'admin', 'project_manager'] },
  { id: 'my_attendance', label: 'My Attendance', icon: '🕐', roles: ['team_user', 'project_coordinator', 'accountant'] },
  { id: 'settings', label: 'Settings', icon: '⚙', roles: ['super_admin', 'admin'] },
];

interface LayoutProps {
  user: User;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  children: ReactNode;
  notifications?: number;
}

export default function Layout({ user, currentPage, onNavigate, onLogout, children, notifications = 3 }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleNav = NAV_ITEMS.filter(item => item.roles.includes(user.role));
  const breadcrumb = NAV_ITEMS.find(n => n.id === currentPage)?.label || 'Dashboard';

  const roleColor: Record<Role, string> = {
    super_admin: 'bg-purple-600',
    admin: 'bg-blue-600',
    project_manager: 'bg-indigo-600',
    project_coordinator: 'bg-cyan-600',
    team_user: 'bg-emerald-600',
    accountant: 'bg-amber-600',
  };

  let lastSection = '';
  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-slate-900 flex flex-col flex-shrink-0 transition-all duration-200 overflow-hidden`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-slate-700/50">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          {sidebarOpen && (
            <div className="flex flex-col">
              <span className="text-white font-bold text-sm tracking-wide">MARS</span>
              <span className="text-slate-400 text-[10px]">Management & Registration</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-slate-400 hover:text-white cursor-pointer text-sm flex-shrink-0"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        {/* User mini profile */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-b border-slate-700/50">
            <div className="flex items-center gap-2.5">
              <Avatar initials={user.avatar} size="sm" color={roleColor[user.role]} />
              <div className="flex flex-col min-w-0">
                <span className="text-white text-xs font-semibold truncate">{user.name}</span>
                <span className="text-slate-400 text-[10px] truncate">{ROLE_LABELS[user.role]}</span>
              </div>
              <StatusDot status="online" />
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2 px-2">
          {visibleNav.map(item => {
            const showSection = item.section && item.section !== lastSection;
            if (showSection) lastSection = item.section!;
            return (
              <div key={item.id}>
                {showSection && sidebarOpen && (
                  <div className="px-3 pt-4 pb-1">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">{item.section}</span>
                  </div>
                )}
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer mb-0.5 ${currentPage === item.id ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                  title={!sidebarOpen ? item.label : undefined}
                >
                  <span className="text-base flex-shrink-0">{item.icon}</span>
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-700/50 p-2">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-600/20 hover:text-red-400 transition-all cursor-pointer"
            title={!sidebarOpen ? 'Logout' : undefined}
          >
            <span className="text-base flex-shrink-0">⏻</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-4 flex-shrink-0 shadow-sm">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-sm text-slate-500 mr-2">
            <span>MARS</span>
            <span>/</span>
            <span className="text-slate-900 font-medium">{breadcrumb}</span>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-sm relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search clients, bookings, projects..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            />
          </div>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-3">
            {/* Project selector */}
            <select className="text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              <option>All Projects</option>
              <option>Skyline Heights</option>
              <option>Green Valley</option>
              <option>Marina Cove</option>
            </select>

            {/* Date */}
            <span className="text-xs text-slate-500 font-medium whitespace-nowrap">14 Aug 2026</span>

            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-base cursor-pointer ${darkMode ? 'bg-slate-800 text-yellow-400' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              {darkMode ? '☀' : '🌙'}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-base cursor-pointer relative"
              >
                🔔
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] text-white font-bold flex items-center justify-center">{notifications}</span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800">Notifications</span>
                    <button className="text-xs text-blue-600 cursor-pointer">Mark all read</button>
                  </div>
                  {[
                    { icon: '✓', msg: 'CRM Client CRM-10042 successfully fetched', time: '10 min ago', color: 'text-emerald-600' },
                    { icon: '📅', msg: 'Appointment APT-001 confirmed for Suresh Gupta', time: '1h ago', color: 'text-blue-600' },
                    { icon: '💰', msg: 'Payment received for REG-2026-001', time: '2h ago', color: 'text-emerald-600' },
                  ].map((n, i) => (
                    <div key={i} className="px-4 py-3 border-b border-slate-100 hover:bg-slate-50 cursor-pointer">
                      <div className="flex items-start gap-3">
                        <span className={`text-base ${n.color}`}>{n.icon}</span>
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

            {/* Profile */}
            <div className="relative">
              <button
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <Avatar initials={user.avatar} size="sm" color={roleColor[user.role]} />
                <div className="flex flex-col items-start">
                  <span className="text-xs font-semibold text-slate-800">{user.name.split(' ')[0]}</span>
                  <span className="text-[10px] text-slate-400">{ROLE_LABELS[user.role]}</span>
                </div>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-11 w-52 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-200">
                    <p className="text-sm font-semibold text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  {[
                    { label: 'My Profile', icon: '👤' },
                    { label: 'My Attendance', icon: '🕐' },
                    { label: 'Settings', icon: '⚙' },
                  ].map(item => (
                    <button key={item.label} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 cursor-pointer">
                      <span>{item.icon}</span> {item.label}
                    </button>
                  ))}
                  <div className="border-t border-slate-200">
                    <button onClick={onLogout} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer">
                      <span>⏻</span> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export type { Page };
