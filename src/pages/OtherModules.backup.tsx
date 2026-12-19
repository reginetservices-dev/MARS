import { useState } from 'react';
import { MOCK_PROJECTS, MOCK_APPOINTMENTS, ACTIVITY_LOG, type User } from '../data/mockData';
import { Button, Card, Badge, SectionHeader, KpiCard, StepIndicator } from '../components/ui';

// =========== PROJECTS ===========
export function ProjectsModule({ onNavigate }: { onNavigate: (p: string) => void }) {
  const [view, setView] = useState<'list' | 'onboard'>('list');
  const [onboardStep, setOnboardStep] = useState(0);
  const onboardSteps = ['Project Details', 'Documents', 'CRM Connection', 'Review'];

  if (view === 'onboard') {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setView('list')} className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer">← Projects</button>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-900">New Project Onboarding</span>
        </div>

        <Card className="p-5">
          <StepIndicator steps={onboardSteps} current={onboardStep} />
        </Card>

        {onboardStep === 0 && (
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800">Step 1 – Project Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['Project Name', 'Developer Name', 'RERA Number', 'Project Location', 'District', 'Taluka', 'Village', 'Survey Number', 'CTS Number'].map(field => (
                <div key={field}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{field}</label>
                  <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder={`Enter ${field.toLowerCase()}`} />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Project Type</label>
                <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>Residential</option><option>Commercial</option><option>Luxury</option><option>Mixed Use</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="primary" onClick={() => setOnboardStep(1)}>Next: Documents →</Button>
            </div>
          </Card>
        )}

        {onboardStep === 1 && (
          <Card className="p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Step 2 – Documents</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {['RERA Certificate', 'Project Draft', 'Field Mapping Excel', 'Master Annexures', 'Rate Card', 'Master Excel', 'Supporting Documents'].map(doc => (
                <div key={doc} className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-blue-400 hover:bg-blue-50 cursor-pointer transition-all">
                  <div className="text-2xl mb-2">📁</div>
                  <p className="text-xs font-semibold text-slate-700">{doc}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Click or drag & drop</p>
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-5">
              <Button variant="secondary" onClick={() => setOnboardStep(0)}>← Back</Button>
              <Button variant="primary" onClick={() => setOnboardStep(2)}>Next: CRM Connection →</Button>
            </div>
          </Card>
        )}

        {onboardStep === 2 && (
          <Card className="p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-800">Step 3 – CRM Connection</h3>
            {['Builder CRM Name', 'CRM Project ID'].map(f => (
              <div key={f}>
                <label className="block text-sm font-medium text-slate-700 mb-1">{f}</label>
                <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            ))}
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">Test Connection</Button>
              <Button variant="secondary" size="sm">Fetch Project</Button>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-sm text-emerald-700">✓ API Status: Online · Integration: Active</div>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setOnboardStep(1)}>← Back</Button>
              <Button variant="primary" onClick={() => setOnboardStep(3)}>Next: Review →</Button>
            </div>
          </Card>
        )}

        {onboardStep === 3 && (
          <Card className="p-6">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Step 4 – Review & Submit</h3>
            <div className="bg-slate-50 rounded-xl p-5 space-y-3 mb-5">
              {[['Project Name', 'New Horizon Heights'], ['Developer', 'Prestige Group'], ['RERA', 'P51900067890'], ['Location', 'Bandra West, Mumbai'], ['CRM', 'Builder CRM · Connected']].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm"><span className="text-slate-500">{k}</span><span className="font-medium text-slate-800">{v}</span></div>
              ))}
            </div>
            <div className="flex justify-between">
              <Button variant="secondary" onClick={() => setOnboardStep(2)}>← Edit</Button>
              <div className="flex gap-2">
                <Button variant="outline">Validate</Button>
                <Button variant="primary" onClick={() => { setView('list'); setOnboardStep(0); }}>✓ Submit Project</Button>
              </div>
            </div>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Projects"
        subtitle={`${MOCK_PROJECTS.length} projects`}
        actions={<Button variant="primary" onClick={() => setView('onboard')}>+ Onboard Project</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {MOCK_PROJECTS.map(project => (
          <Card key={project.id} className="p-5 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl">🏗</div>
              <Badge variant={project.status === 'active' ? 'success' : project.status === 'upcoming' ? 'warning' : 'gray'}>{project.status}</Badge>
            </div>
            <h3 className="text-sm font-bold text-slate-900 mb-1">{project.name}</h3>
            <p className="text-xs text-slate-500 mb-3">{project.developer} · {project.location}</p>

            <div className="space-y-2 mb-4">
              {[
                { label: 'RERA', value: project.reraNumber },
                { label: 'Type', value: project.type },
                { label: 'Units', value: `${project.registeredUnits} / ${project.totalUnits}` },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800">{f.value}</span>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Registration Progress</span>
                <span>{Math.round(project.registeredUnits / project.totalUnits * 100)}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${Math.round(project.registeredUnits / project.totalUnits * 100)}%` }}
                />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <Badge variant={project.crmConnected ? 'success' : 'gray'}>{project.crmConnected ? '🔗 CRM Connected' : 'CRM Not Set'}</Badge>
              <Button variant="ghost" size="sm">View →</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// =========== APPOINTMENTS ===========
export function AppointmentsModule({ onNavigate }: { onNavigate: (p: string) => void }) {
  const [showNew, setShowNew] = useState(false);

  const statusColors: Record<string, 'success' | 'primary' | 'warning' | 'danger' | 'gray'> = {
    confirmed: 'success', scheduled: 'primary', checked_in: 'warning', completed: 'gray', cancelled: 'danger',
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Appointments"
        subtitle="Manage client appointments"
        actions={<Button variant="primary" onClick={() => setShowNew(true)}>+ New Appointment</Button>}
      />

      {/* Calendar view */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="col-span-2 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">August 2026</h3>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm">◀</Button>
              <Button variant="secondary" size="sm">Today</Button>
              <Button variant="ghost" size="sm">▶</Button>
            </div>
          </div>
          {/* Mini calendar grid */}
          <div className="p-4">
            <div className="grid grid-cols-7 mb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="text-center text-xs font-semibold text-slate-400 py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {/* Empty cells for Aug offset (Thu = col 4) */}
              {[...Array(3)].map((_, i) => <div key={`e${i}`} />)}
              {[...Array(31)].map((_, i) => {
                const day = i + 1;
                const hasAppt = [14, 15, 18, 22].includes(day);
                const isToday = day === 14;
                return (
                  <div key={day} className={`rounded-lg p-1.5 text-center cursor-pointer transition-all ${isToday ? 'bg-blue-600 text-white' : hasAppt ? 'bg-blue-50 text-blue-700 hover:bg-blue-100' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <span className="text-xs font-medium">{day}</span>
                    {hasAppt && !isToday && <div className="w-1 h-1 bg-blue-500 rounded-full mx-auto mt-0.5" />}
                    {isToday && <div className="w-1 h-1 bg-white rounded-full mx-auto mt-0.5" />}
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Upcoming */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800">Today — 14 Aug 2026</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_APPOINTMENTS.map(apt => (
              <div key={apt.id} className="px-4 py-3 hover:bg-slate-50">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{apt.clientName}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{apt.type}</p>
                    <p className="text-[10px] text-blue-600 mt-0.5">{apt.startTime} – {apt.endTime}</p>
                    <p className="text-[10px] text-slate-400">{apt.location}</p>
                  </div>
                  <Badge variant={statusColors[apt.status] || 'gray'}>{apt.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* All appointments table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-800">All Appointments</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['ID', 'Client', 'Type', 'Project', 'Unit', 'Date', 'Time', 'Assigned To', 'Status', 'Action'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_APPOINTMENTS.map(apt => (
                <tr key={apt.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">{apt.id}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{apt.clientName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{apt.type}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{apt.project}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{apt.unit}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{apt.date}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{apt.startTime}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{apt.assignedTo}</td>
                  <td className="px-4 py-3"><Badge variant={statusColors[apt.status] || 'gray'}>{apt.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button className="text-xs text-blue-600 hover:underline cursor-pointer">View</button>
                      <button className="text-xs text-emerald-600 hover:underline cursor-pointer">Check-In</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* New Appointment Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">New Appointment</h3>
              <button onClick={() => setShowNew(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer text-xl">×</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              {['Client Name', 'CRM Customer ID', 'Project', 'Unit Number'].map(f => (
                <div key={f}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f}</label>
                  <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Appointment Type</label>
                <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {['Document Verification', 'Customer Verification', 'Agreement Review', 'Payment Discussion', 'Registration', 'Party Execution', 'Other'].map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input type="date" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Start Time</label>
                  <input type="time" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              {['Assigned Employee', 'Location', 'Remarks'].map(f => (
                <div key={f}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f}</label>
                  <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setShowNew(false)}>Schedule Appointment</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// =========== REPORTS ===========
export function ReportsModule() {
  const reports = [
    { name: 'Project Report', icon: '🏗', desc: 'Overview of all project activities and registrations' },
    { name: 'Client Report', icon: '👤', desc: 'Complete client data including CRM sync status' },
    { name: 'CRM Client Report', icon: '🔗', desc: 'Builder CRM fetch history and sync statistics' },
    { name: 'Registration Report', icon: '📋', desc: 'All registrations with payment and document status' },
    { name: 'Payment Report', icon: '💰', desc: 'Payment collection, UTR reconciliation and balance' },
    { name: 'Appointment Report', icon: '📅', desc: 'Appointment scheduling and completion statistics' },
    { name: 'User Attendance Report', icon: '🕐', desc: 'Team attendance with IP, hours and activity' },
    { name: 'User Activity Report', icon: '📌', desc: 'Detailed user activity and action audit trail' },
    { name: 'Revenue Report', icon: '📈', desc: 'Revenue trends, project-wise income analysis' },
    { name: 'Expense Report', icon: '📉', desc: 'Expense breakdown and financial reconciliation' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Reports Center" subtitle="Generate and export comprehensive reports" />

      {/* Filters */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">Report Filters</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            { label: 'Project', opts: ['All Projects', 'Skyline Heights', 'Green Valley'] },
            { label: 'Date Range', opts: ['This Month', 'Last Month', 'Q1', 'Q2'] },
            { label: 'Employee', opts: ['All Employees', 'Rahul Desai', 'Anita Patel'] },
            { label: 'Status', opts: ['All Status', 'Active', 'Completed', 'Pending'] },
            { label: 'CRM', opts: ['All CRM', 'Builder CRM Pro'] },
          ].map(f => (
            <div key={f.label}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{f.label}</label>
              <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                {f.opts.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reports.map(report => (
          <Card key={report.name} className="p-5 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                {report.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-slate-900">{report.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{report.desc}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
              <Button variant="secondary" size="sm" className="flex-1">Export Excel</Button>
              <Button variant="secondary" size="sm" className="flex-1">Export PDF</Button>
              <Button variant="ghost" size="sm">Print</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// =========== AUDIT LOG ===========
export function AuditLogModule() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Audit Log" subtitle="Complete system audit trail" />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Date/Time', 'User', 'Role', 'Module', 'Action', 'Record ID', 'Old Value', 'New Value', 'IP Address'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { dt: '14-Aug-2026 11:45 AM', user: 'Rahul Desai', role: 'Team User', module: 'CRM', action: 'Client Fetched From CRM', rec: 'CRM-10042', old: '—', nw: 'MARS-004', ip: '103.xxx.xxx.45' },
                { dt: '14-Aug-2026 10:30 AM', user: 'Rahul Desai', role: 'Team User', module: 'Attendance', action: 'User Check-In', rec: 'ATT-001', old: 'Not Checked In', nw: 'Checked In', ip: '103.xxx.xxx.45' },
                { dt: '13-Aug-2026 06:18 PM', user: 'Rahul Desai', role: 'Team User', module: 'Attendance', action: 'User Check-Out', rec: 'ATT-005', old: 'Checked In', nw: 'Checked Out', ip: '103.xxx.xxx.45' },
                { dt: '13-Aug-2026 02:30 PM', user: 'Anita Patel', role: 'Project Coordinator', module: 'Documents', action: 'Document Upload', rec: 'MARS-001', old: 'Pending', nw: 'Uploaded', ip: '103.xxx.xxx.12' },
                { dt: '13-Aug-2026 11:00 AM', user: 'Vikram Mehta', role: 'Super Admin', module: 'Clients', action: 'Client Created', rec: 'MARS-003', old: '—', nw: 'Active', ip: '103.xxx.xxx.99' },
                { dt: '12-Aug-2026 03:15 PM', user: 'Rohit Verma', role: 'Project Manager', module: 'Registration', action: 'Registration Updated', rec: 'REG-2026-001', old: 'Draft', nw: 'Appt Scheduled', ip: '103.xxx.xxx.78' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{row.dt}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{row.user}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{row.role}</td>
                  <td className="px-4 py-3"><Badge variant="blue">{row.module}</Badge></td>
                  <td className="px-4 py-3 text-xs text-slate-700">{row.action}</td>
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">{row.rec}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{row.old}</td>
                  <td className="px-4 py-3 text-xs text-emerald-600 font-medium">{row.nw}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{row.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// =========== ACTIVITY LOG ===========
export function ActivityLogModule() {
  return (
    <div className="space-y-6">
      <SectionHeader title="User Activity Log" subtitle="Track all user actions across the system" />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Date/Time', 'User', 'Role', 'Activity', 'Record ID', 'IP Address', 'Device', 'Status'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ACTIVITY_LOG.map(log => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{log.dateTime}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{log.user}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{log.role}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{log.activity}</td>
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">{log.recordId}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{log.ip}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{log.device}</td>
                  <td className="px-4 py-3"><Badge variant="success">{log.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// =========== USERS ===========
export function UsersModule({ user: currentUser }: { user: User }) {
  const users = [
    { name: 'Vikram Mehta', email: 'vikram@mars.com', role: 'Super Admin', status: 'Active', lastLogin: '14-Aug-2026 09:40 AM' },
    { name: 'Priya Sharma', email: 'priya@mars.com', role: 'Admin', status: 'Active', lastLogin: '14-Aug-2026 09:15 AM' },
    { name: 'Rohit Verma', email: 'rohit@mars.com', role: 'Project Manager', status: 'Active', lastLogin: '14-Aug-2026 10:00 AM' },
    { name: 'Anita Patel', email: 'anita@mars.com', role: 'Project Coordinator', status: 'Active', lastLogin: '14-Aug-2026 09:08 AM' },
    { name: 'Rahul Desai', email: 'rahul@mars.com', role: 'Team User', status: 'Active', lastLogin: '14-Aug-2026 09:42 AM' },
    { name: 'Sunita Joshi', email: 'sunita@mars.com', role: 'Accountant', status: 'Inactive', lastLogin: '13-Aug-2026 06:00 PM' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Users"
        subtitle={`${users.length} users in system`}
        actions={<Button variant="primary">+ Add User</Button>}
      />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {['User', 'Email', 'Role', 'Status', 'Last Login', 'Actions'].map(c => (
                <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {u.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <span className="text-xs font-semibold text-slate-800">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{u.email}</td>
                <td className="px-4 py-3"><Badge variant="primary">{u.role}</Badge></td>
                <td className="px-4 py-3"><Badge variant={u.status === 'Active' ? 'success' : 'gray'}>{u.status}</Badge></td>
                <td className="px-4 py-3 text-xs text-slate-500">{u.lastLogin}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button className="text-xs text-blue-600 hover:underline cursor-pointer">Edit</button>
                    <button className="text-xs text-red-500 hover:underline cursor-pointer">Disable</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// =========== SETTINGS ===========
export function SettingsModule() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Settings" subtitle="System configuration and preferences" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">General Settings</h3>
          {['Company Name', 'Application Name', 'Support Email'].map(f => (
            <div key={f}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{f}</label>
              <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" defaultValue={f === 'Application Name' ? 'MARS' : f === 'Company Name' ? 'MARS Inc.' : 'support@mars.com'} />
            </div>
          ))}
          <Button variant="primary" size="sm">Save Settings</Button>
        </Card>
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Notification Preferences</h3>
          {['CRM Sync Alerts', 'Client Created', 'Registration Completed', 'Payment Received', 'Appointment Reminders', 'User Check-In/Out'].map(pref => (
            <div key={pref} className="flex items-center justify-between">
              <span className="text-sm text-slate-700">{pref}</span>
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-blue-600" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
