import { useState } from 'react';
import { type User } from './data/mockData';
import { type CRMPortalUser } from './data/crmPortalData';

// Portal selector / login
import PortalSelector from './pages/PortalSelector';

// MARS app
import Layout, { type Page } from './components/Layout';
import Dashboard from './pages/Dashboard';
import CRMModule from './pages/CRMModule';
import ClientsModule from './pages/ClientsModule';
import RegistrationModule from './pages/RegistrationModule';
import AttendanceModule from './pages/AttendanceModule';
import {
  ProjectsModule, AppointmentsModule, ReportsModule,
  AuditLogModule, ActivityLogModule, UsersModule, SettingsModule,
} from './pages/OtherModules';

// CRM Portal
import CRMPortalLayout, { type CRMPage } from './crm-portal/CRMPortalLayout';
import {
  CRMDashboard, RegisteredDocuments, PendingDocuments,
  SubmittedToSRO, CRMAppointments, ClientDataEntry,
  ProjectOnboardDetails, UserManagement, RoleManagement,
} from './crm-portal/CRMPortalPages';

type AppMode = 'selector' | 'mars' | 'crm';

function Toast({ msg, type }: { msg: string; type: 'success' | 'error' | 'info' }) {
  const bg = type === 'success' ? 'bg-emerald-600' : type === 'error' ? 'bg-red-600' : 'bg-blue-600';
  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
  return (
    <div className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 ${bg} text-white px-5 py-3 rounded-xl shadow-2xl min-w-64`}>
      <span className="text-base font-bold">{icon}</span>
      <span className="text-sm font-medium">{msg}</span>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('selector');
  const [marsUser, setMarsUser] = useState<User | null>(null);
  const [crmUser, setCrmUser] = useState<CRMPortalUser | null>(null);
  const [marsPage, setMarsPage] = useState<Page>('dashboard');
  const [crmPage, setCrmPage] = useState<CRMPage>('dashboard');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Handlers ──
  const handleMARSLogin = (user: User) => {
    setMarsUser(user);
    setMode('mars');
    setMarsPage('dashboard');
    showToast(`Welcome back, ${user.name.split(' ')[0]}!`);
  };

  const handleCRMLogin = (user: CRMPortalUser) => {
    setCrmUser(user);
    setMode('crm');
    setCrmPage('dashboard');
    showToast(`Welcome to CRM Portal, ${user.name.split(' ')[0]}!`);
  };

  const handleMARSLogout = () => {
    setMarsUser(null);
    setMode('selector');
  };

  const handleCRMLogout = () => {
    setCrmUser(null);
    setMode('selector');
  };

  // ── Portal Selector / Login ──
  if (mode === 'selector' || (!marsUser && !crmUser)) {
    return (
      <>
        <PortalSelector onMARSLogin={handleMARSLogin} onCRMLogin={handleCRMLogin} />
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </>
    );
  }

  // ── CRM Portal ──
  if (mode === 'crm' && crmUser) {
    const renderCRMPage = () => {
      switch (crmPage) {
        case 'dashboard':        return <CRMDashboard user={crmUser} onNavigate={setCrmPage} />;
        case 'project_onboard':  return <ProjectOnboardDetails />;
        case 'registered_docs':  return <RegisteredDocuments />;
        case 'pending_docs':     return <PendingDocuments onNavigate={setCrmPage} />;
        case 'submitted_sro':    return <SubmittedToSRO />;
        case 'client_data_entry': return <ClientDataEntry />;
        case 'appointments':     return <CRMAppointments />;
        case 'user_management':  return <UserManagement />;
        case 'role_management':  return <RoleManagement />;
        // legacy page IDs - redirect to dashboard
        case 'notifications':
          return (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
              <div className="bg-white rounded-xl border border-slate-200 divide-y">
                {[
                  { icon: '✅', msg: 'DOC-001 Sale Agreement registered at SRO Thane — download available', time: '2h ago' },
                  { icon: '📅', msg: 'Appointment CAPT-001 confirmed — 15-Aug-2026 10:00 AM at SRO Thane', time: '3h ago' },
                  { icon: '⏳', msg: '3 documents are pending upload for Ajay Singh Rajput (B-1803)', time: '5h ago' },
                  { icon: '❌', msg: 'DOC-008 Allotment Letter rejected — re-upload required', time: '1d ago' },
                ].map((n, i) => (
                  <div key={i} className="flex items-start gap-3 px-5 py-4 hover:bg-slate-50">
                    <span className="text-xl">{n.icon}</span>
                    <div>
                      <p className="text-sm text-slate-700">{n.msg}</p>
                      <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        default: return <CRMDashboard user={crmUser} onNavigate={setCrmPage} />;
      }
    };

    return (
      <>
        <CRMPortalLayout user={crmUser} page={crmPage} onNavigate={setCrmPage} onLogout={handleCRMLogout}>
          {renderCRMPage()}
        </CRMPortalLayout>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </>
    );
  }

  // ── MARS Portal ──
  if (mode === 'mars' && marsUser) {
    const marsNavigate = (p: string) => setMarsPage(p as Page);

    const renderMARSPage = () => {
      switch (marsPage) {
        case 'dashboard': return <Dashboard user={marsUser} onNavigate={marsNavigate} />;
        case 'projects': return <ProjectsModule onNavigate={marsNavigate} />;
        case 'crm_dashboard': return <CRMModule view="crm_dashboard" onNavigate={marsNavigate} />;
        case 'crm_search':
          return <CRMModule view="crm_search" onNavigate={marsNavigate} onClientFetched={client => {
            showToast(`Client ${client.name} fetched and saved to MARS!`);
            marsNavigate('clients');
          }} />;
        case 'crm_config': return <CRMModule view="crm_config" onNavigate={marsNavigate} />;
        case 'crm_sync': return <CRMModule view="crm_sync" onNavigate={marsNavigate} />;
        case 'clients': return <ClientsModule onNavigate={marsNavigate} />;
        case 'registrations': return <RegistrationModule onNavigate={marsNavigate} />;
        case 'appointments': return ( <AppointmentsModule user={marsUser} onNavigate={marsNavigate} /> );
        case 'attendance': return <AttendanceModule user={marsUser} isAdmin={true} />;
        case 'my_attendance': return <AttendanceModule user={marsUser} isAdmin={false} />;
        case 'reports': return <ReportsModule />;
        case 'audit_logs': return <AuditLogModule />;
        case 'activity_log': return <ActivityLogModule />;
        case 'users': return <UsersModule user={marsUser} />;
        case 'settings': return <SettingsModule />;
        case 'roles':
          return (
            <div className="space-y-6">
              <h1 className="text-xl font-bold text-slate-900">Roles & Permissions</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {[
                  { role: 'Super Admin', color: 'bg-purple-100 text-purple-700', perms: ['Full system access', 'Manage all users', 'View all projects', 'Access audit logs', 'System settings'] },
                  { role: 'Admin', color: 'bg-blue-100 text-blue-700', perms: ['Manage projects', 'Manage clients', 'Manage registrations', 'View reports', 'Manage users'] },
                  { role: 'Project Manager', color: 'bg-indigo-100 text-indigo-700', perms: ['View assigned projects', 'Manage clients', 'Manage registrations', 'View team attendance'] },
                  { role: 'Project Coordinator', color: 'bg-cyan-100 text-cyan-700', perms: ['Manage client records', 'Upload documents', 'Schedule appointments'] },
                  { role: 'Team User', color: 'bg-emerald-100 text-emerald-700', perms: ['CRM client search', 'View client profiles', 'Upload documents', 'Own attendance'] },
                  { role: 'Accountant', color: 'bg-amber-100 text-amber-700', perms: ['View payments', 'Reconciliation', 'Financial reports', 'Own attendance'] },
                ].map(r => (
                  <div key={r.role} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${r.color}`}>{r.role}</span>
                      <button className="text-xs text-blue-600 cursor-pointer">Edit</button>
                    </div>
                    <ul className="space-y-1.5">
                      {r.perms.map(p => (
                        <li key={p} className="flex items-center gap-2 text-xs text-slate-700">
                          <span className="text-emerald-500">✓</span> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          );
        case 'notifications':
          return (
            <div className="space-y-4">
              <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
              <div className="bg-white rounded-xl border border-slate-200 divide-y">
                {[
                  { icon: '✓', msg: 'CRM Client CRM-10042 (Suresh Kumar Gupta) successfully fetched and saved to MARS', time: '10 min ago', color: 'text-emerald-600' },
                  { icon: '📅', msg: 'Appointment APT-001 confirmed for Suresh Kumar Gupta — 15-Aug-2026 10:00 AM', time: '1h ago', color: 'text-blue-600' },
                  { icon: '💰', msg: 'Payment received for REG-2026-001 — ₹1,29,37,500', time: '2h ago', color: 'text-emerald-600' },
                  { icon: '📋', msg: 'New registration REG-2026-003 created for Ajay Singh Rajput', time: '3h ago', color: 'text-blue-600' },
                ].map((n, i) => (
                  <div key={i} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50">
                    <span className={`text-lg ${n.color}`}>{n.icon}</span>
                    <div>
                      <p className="text-sm text-slate-700">{n.msg}</p>
                      <p className="text-xs text-slate-400 mt-1">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        default: return <Dashboard user={marsUser} onNavigate={marsNavigate} />;
      }
    };

    return (
      <>
        <Layout user={marsUser} currentPage={marsPage} onNavigate={marsNavigate} onLogout={handleMARSLogout} notifications={3}>
          {renderMARSPage()}
        </Layout>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
      </>
    );
  }

  return null;
}
