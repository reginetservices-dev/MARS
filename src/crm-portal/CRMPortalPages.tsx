import { useState, useRef } from 'react';
import {
  PROJECT_DOCUMENTS, CRM_APPOINTMENTS, CRM_PORTAL_USERS, CRM_ROLE_DEFINITIONS,
  CRM_PERMISSIONS, ALL_CRM_PROJECTS, CRM_ROLE_LABELS,
  type ProjectDocument, type CRMAppointment, type CRMPortalUser, type CRMRoleDefinition,
} from '../data/crmPortalData';
import { Button, Card, Badge, SectionHeader, KpiCard } from '../components/ui';
import type { CRMPage } from './CRMPortalLayout';

// ─────────────────────────────────────────────────────────────
// Shared helpers
// ─────────────────────────────────────────────────────────────
function DocStatusBadge({ status }: { status: ProjectDocument['status'] }) {
  const map: Record<ProjectDocument['status'], { v: 'success' | 'warning' | 'primary' | 'danger' | 'gray'; label: string }> = {
    registered:    { v: 'success',  label: 'Registered' },
    pending:       { v: 'warning',  label: 'Pending' },
    submitted_sro: { v: 'primary',  label: 'Submitted to SRO' },
    rejected:      { v: 'danger',   label: 'Rejected' },
    draft:         { v: 'gray',     label: 'Draft' },
  };
  const { v, label } = map[status];
  return <Badge variant={v}>{label}</Badge>;
}

// PDF download row used inside registered doc detail
function PdfDownloadRow({ icon, label, fileName }: { icon: string; label: string; fileName: string }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-400 truncate">{fileName}</p>
      </div>
      <button
        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-sm"
        onClick={() => alert(`Downloading ${fileName}…`)}
      >
        ↓ Download PDF
      </button>
    </div>
  );
}

// Generic drag-and-drop upload zone
interface UploadZoneProps {
  label: string;
  accept?: string;
  hint?: string;
  icon?: string;
  onFilesSelected?: (files: File[]) => void;
}
function UploadZone({ label, accept = '.pdf,.jpg,.jpeg,.png,.doc,.docx', hint, icon = '📤', onFilesSelected }: UploadZoneProps) {
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState<{ name: string; size: string; progress: number; done: boolean }[]>([]);
  const ref = useRef<HTMLInputElement>(null);

  const simulate = (f: File) => {
    const entry = { name: f.name, size: `${(f.size / 1024).toFixed(0)} KB`, progress: 0, done: false };
    setFiles(prev => [...prev, entry]);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 30;
      if (p >= 100) {
        clearInterval(iv);
        setFiles(prev => prev.map(x => x.name === f.name ? { ...x, progress: 100, done: true } : x));
      } else {
        setFiles(prev => prev.map(x => x.name === f.name ? { ...x, progress: Math.round(p) } : x));
      }
    }, 200);
    onFilesSelected?.([f]);
  };

  const handleFiles = (list: FileList | null) => {
    if (!list) return;
    Array.from(list).forEach(simulate);
  };

  return (
    <div className="space-y-3">
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
          ${dragOver ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/40'}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => ref.current?.click()}
      >
        <input ref={ref} type="file" multiple accept={accept} className="hidden" onChange={e => handleFiles(e.target.files)} />
        <div className="text-3xl mb-3">{icon}</div>
        <p className="text-sm font-semibold text-slate-700 mb-1">{label}</p>
        <p className="text-xs text-slate-400 mb-3">Drag & drop or click to browse</p>
        {hint && <span className="text-[10px] text-slate-400 bg-slate-100 px-3 py-1 rounded-full">{hint}</span>}
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map(f => (
            <div key={f.name} className={`border rounded-xl p-3 ${f.done ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
              <div className="flex items-center gap-3 mb-1.5">
                <span className="text-base">{f.done ? '✅' : '📄'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{f.name}</p>
                  <p className="text-[10px] text-slate-400">{f.size}</p>
                </div>
                <span className="text-xs font-bold text-emerald-600 flex-shrink-0">{f.progress}%</span>
                {!f.done && (
                  <button className="text-red-400 hover:text-red-600 cursor-pointer text-sm" onClick={() => setFiles(prev => prev.filter(x => x.name !== f.name))}>×</button>
                )}
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${f.done ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${f.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────
export function CRMDashboard({ user, onNavigate }: { user: CRMPortalUser; onNavigate: (p: CRMPage) => void }) {
  const registered = PROJECT_DOCUMENTS.filter(d => d.status === 'registered');
  const pending    = PROJECT_DOCUMENTS.filter(d => d.status === 'pending');
  const sro        = PROJECT_DOCUMENTS.filter(d => d.status === 'submitted_sro');
  const todayApts  = CRM_APPOINTMENTS.filter(a => a.date === '14-Aug-2026');

  // Project-wise document counts
  const ALL_PROJECTS = ['Skyline Heights', 'Green Valley', 'Marina Cove'];
  const projectStats = ALL_PROJECTS.map(proj => {
    const docs = PROJECT_DOCUMENTS.filter(d => d.project === proj);
    const deEntries = MOCK_DE_ENTRIES.filter(e => e.project === proj);
    return {
      name: proj,
      registered:  docs.filter(d => d.status === 'registered').length,
      pending:     docs.filter(d => d.status === 'pending').length,
      sro:         docs.filter(d => d.status === 'submitted_sro').length,
      rejected:    docs.filter(d => d.status === 'rejected').length,
      totalDocs:   docs.length,
      dataEntries: deEntries.length,
      aptScheduled: deEntries.filter(e => e.stage === 'apt_scheduled').length,
    };
  });

  const PROJECT_COLORS: Record<string, { bar: string; bg: string; border: string; badge: string }> = {
    'Skyline Heights': { bar: 'bg-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
    'Green Valley':    { bar: 'bg-blue-500',    bg: 'bg-blue-50',    border: 'border-blue-200',    badge: 'bg-blue-100 text-blue-700' },
    'Marina Cove':     { bar: 'bg-purple-500',  bg: 'bg-purple-50',  border: 'border-purple-200',  badge: 'bg-purple-100 text-purple-700' },
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Good Morning, ${user.name.split(' ')[0]} 👋`}
        subtitle="CRM Portal Overview · Thursday, 14 Aug 2026"
      />

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard title="Registered Docs"    value={registered.length} icon={<span className="text-emerald-600 text-xl">✅</span>} iconBg="bg-emerald-50" onClick={() => onNavigate('registered_docs')} />
        <KpiCard title="Pending Docs"       value={pending.length}    icon={<span className="text-amber-600 text-xl">⏳</span>}   iconBg="bg-amber-50"   onClick={() => onNavigate('pending_docs')} />
        <KpiCard title="Submitted to SRO"   value={sro.length}        icon={<span className="text-blue-600 text-xl">🏛</span>}    iconBg="bg-blue-50"    onClick={() => onNavigate('submitted_sro')} />
        <KpiCard title="Today's Appointments" value={todayApts.length} icon={<span className="text-purple-600 text-xl">📅</span>}  iconBg="bg-purple-50"  onClick={() => onNavigate('appointments')} />
      </div>

      {/* Project-wise breakdown */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800">Project-wise Summary</h3>
          <span className="text-[10px] text-slate-400 uppercase tracking-wide font-semibold">{ALL_PROJECTS.length} active projects</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {projectStats.map(p => {
            const c = PROJECT_COLORS[p.name];
            const total = p.totalDocs || 1;
            const regPct = Math.round((p.registered / total) * 100);
            return (
              <div key={p.name} className={`rounded-xl border ${c.border} ${c.bg} p-4 space-y-3`}>
                {/* Project header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{p.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{p.totalDocs} total documents · {p.dataEntries} data entries</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full flex-shrink-0 ${c.badge}`}>{regPct}% reg.</span>
                </div>

                {/* Registration progress bar */}
                <div>
                  <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                    <span>Registration progress</span>
                    <span>{p.registered} / {p.totalDocs}</span>
                  </div>
                  <div className="h-1.5 bg-white/70 rounded-full overflow-hidden border border-slate-200">
                    <div className={`h-full ${c.bar} rounded-full transition-all`} style={{ width: `${regPct}%` }} />
                  </div>
                </div>

                {/* Stat grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { label: 'Reg.',    value: p.registered, color: 'bg-white border-emerald-200 text-emerald-700' },
                    { label: 'Pending', value: p.pending,    color: 'bg-white border-amber-200 text-amber-700' },
                    { label: 'At SRO',  value: p.sro,        color: 'bg-white border-blue-200 text-blue-700' },
                    { label: 'Rejected',value: p.rejected,   color: 'bg-white border-red-200 text-red-600' },
                  ].map(s => (
                    <div key={s.label} className={`border rounded-lg p-2 text-center ${s.color}`}>
                      <p className="text-sm font-bold leading-none">{s.value}</p>
                      <p className="text-[9px] mt-0.5 leading-tight text-slate-500">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Data entry status */}
                <div className="flex items-center justify-between pt-1 border-t border-white/60">
                  <span className="text-[10px] text-slate-500">Data Entries</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-slate-700">{p.dataEntries} submitted</span>
                    {p.aptScheduled > 0 && (
                      <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                        {p.aptScheduled} apt. scheduled
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two main section cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Section 1 — Project Onboard Details */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-indigo-50 to-white flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">1</div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Project Onboard Details</h3>
              <p className="text-[10px] text-slate-500">Draft agreements & annexures</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            <button onClick={() => onNavigate('project_onboard')}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-indigo-50 transition-colors text-left cursor-pointer">
              <span className="text-xl w-8 flex-shrink-0 text-center">🏗</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">Project Onboard Details</p>
                <p className="text-xs text-slate-400">Project info, draft agreement & all annexure uploads</p>
              </div>
              <span className="text-slate-300 text-sm">→</span>
            </button>
          </div>
        </Card>

        {/* Section 2 — Registered Documents */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-white flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">2</div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Registered Documents</h3>
              <p className="text-[10px] text-slate-500">SRO registrations & pending docs</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { page: 'registered_docs' as CRMPage, icon: '✅', label: 'Successfully Registered', desc: 'Download Receipt, Index II & ESBTR PDFs', badge: registered.length, badgeColor: 'bg-emerald-100 text-emerald-700' },
              { page: 'pending_docs' as CRMPage,    icon: '⏳', label: 'Pending Documents',      desc: 'Documents awaiting upload or verification', badge: pending.length, badgeColor: 'bg-amber-100 text-amber-700' },
              { page: 'submitted_sro' as CRMPage,  icon: '🏛', label: 'Submitted to SRO',       desc: 'Track SRO pipeline & processing status', badge: sro.length, badgeColor: 'bg-blue-100 text-blue-700' },
            ].map(item => (
              <button key={item.page} onClick={() => onNavigate(item.page)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-emerald-50 transition-colors text-left cursor-pointer">
                <span className="text-xl w-8 flex-shrink-0 text-center">{item.icon}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.badgeColor}`}>{item.badge}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>

      {/* ── ADMIN ONLY: Role-wise breakdown ── */}
      {user.role === 'crm_admin' && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800">Role-wise Document Status</h3>
            <button onClick={() => onNavigate('user_management')}
              className="text-xs text-rose-600 font-semibold hover:underline cursor-pointer">Manage Users →</button>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-rose-50 border-b border-rose-100">
                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-600">Team Member</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-slate-600">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-slate-600">Projects</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-emerald-700">✅ Registered</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-amber-700">⏳ Pending</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-blue-700">🏛 At SRO</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-red-600">❌ Rejected</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-slate-500">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {CRM_PORTAL_USERS.filter(u => u.role !== 'crm_admin').map(u => {
                    const userDocs = PROJECT_DOCUMENTS.filter(d => d.assignedTo === u.name);
                    const reg  = userDocs.filter(d => d.status === 'registered').length;
                    const pend = userDocs.filter(d => d.status === 'pending').length;
                    const sro  = userDocs.filter(d => d.status === 'submitted_sro').length;
                    const rej  = userDocs.filter(d => d.status === 'rejected').length;
                    return (
                      <tr key={u.id} className={`hover:bg-rose-50/30 transition-colors ${!u.active ? 'opacity-50' : ''}`}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0
                              ${u.role === 'crm_executive' ? 'bg-teal-600' : 'bg-cyan-600'}`}>{u.avatar}</div>
                            <div>
                              <p className="text-xs font-semibold text-slate-800">{u.name}</p>
                              <p className="text-[10px] text-slate-400">{u.active ? '🟢 Active' : '⚫ Inactive'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${u.role === 'crm_executive' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                            {CRM_ROLE_LABELS[u.role]}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {u.assignedProjects.map(p => (
                              <span key={p} className="text-[9px] font-semibold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{p === 'All' ? 'All' : p.split(' ')[0]}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center"><span className="text-sm font-bold text-emerald-700">{reg}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-sm font-bold text-amber-700">{pend}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-sm font-bold text-blue-700">{sro}</span></td>
                        <td className="px-4 py-3 text-center"><span className="text-sm font-bold text-red-600">{rej}</span></td>
                        <td className="px-4 py-3 text-center">
                          <span className="text-sm font-bold text-slate-700">{reg + pend + sro + rej}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                {/* Footer totals */}
                <tfoot>
                  <tr className="bg-slate-50 border-t-2 border-slate-200">
                    <td className="px-5 py-3 text-xs font-bold text-slate-700" colSpan={3}>Overall Total</td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-emerald-700">{PROJECT_DOCUMENTS.filter(d=>d.status==='registered').length}</td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-amber-700">{PROJECT_DOCUMENTS.filter(d=>d.status==='pending').length}</td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-blue-700">{PROJECT_DOCUMENTS.filter(d=>d.status==='submitted_sro').length}</td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-red-600">{PROJECT_DOCUMENTS.filter(d=>d.status==='rejected').length}</td>
                    <td className="px-4 py-3 text-center text-sm font-bold text-slate-700">{PROJECT_DOCUMENTS.length}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Recent activity */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-800">Recent Document Activity</h3>
          <button className="text-xs text-emerald-600 cursor-pointer" onClick={() => onNavigate('registered_docs')}>View all →</button>
        </div>
        <div className="divide-y divide-slate-100">
          {PROJECT_DOCUMENTS.slice(0, 5).map(doc => (
            <div key={doc.id} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0
                ${doc.status === 'registered' ? 'bg-emerald-100' : doc.status === 'submitted_sro' ? 'bg-blue-100' : doc.status === 'rejected' ? 'bg-red-100' : 'bg-amber-100'}`}>
                {doc.status === 'registered' ? '✅' : doc.status === 'submitted_sro' ? '🏛' : doc.status === 'rejected' ? '❌' : '📄'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{doc.docType} — {doc.clientName}</p>
                <p className="text-[10px] text-slate-500">{doc.project} · {doc.unit}</p>
              </div>
              <DocStatusBadge status={doc.status} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION 1 — PROJECT ONBOARD DETAILS (unified page)
// ─────────────────────────────────────────────────────────────
interface UploadedFile { name: string; size: string; uploadedOn: string }

// Draft agreement type labels builders typically use
const DRAFT_TYPES = ['Residential', 'Commercial', 'Parking', 'Shop / Office', 'Other'];

export function ProjectOnboardDetails() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    projectName: '',
    reraNumber: '',
    totalUnits: '',
    totalFloors: '',
    regStartDate: '',
  });

  // Draft agreements — multiple files, each with a label
  const [draftFiles, setDraftFiles] = useState<{ id: number; label: string; file: UploadedFile | null; uploading: boolean }[]>([
    { id: 1, label: 'Residential', file: null, uploading: false },
  ]);
  const draftCounter = useRef(2);
  const draftRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const addDraftSlot = () => {
    const id = draftCounter.current++;
    setDraftFiles(prev => [...prev, { id, label: 'Other', file: null, uploading: false }]);
  };

  const removeDraftSlot = (id: number) => setDraftFiles(prev => prev.filter(d => d.id !== id));

  const handleDraftFile = (id: number, file: File) => {
    setDraftFiles(prev => prev.map(d => d.id === id ? { ...d, uploading: true } : d));
    setTimeout(() => {
      setDraftFiles(prev => prev.map(d => d.id === id ? {
        ...d, uploading: false,
        file: {
          name: file.name,
          size: `${(file.size / 1024).toFixed(0)} KB`,
          uploadedOn: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        },
      } : d));
    }, 1200);
  };

  // Single-file slots for common + other
  const [slots, setSlots] = useState<{ common: UploadedFile | null; other: UploadedFile | null }>({ common: null, other: null });
  const [uploading, setUploading] = useState<{ common: boolean; other: boolean }>({ common: false, other: false });
  const commonRef = useRef<HTMLInputElement>(null);
  const otherRef  = useRef<HTMLInputElement>(null);

  const handleFile = (slot: 'common' | 'other', file: File) => {
    setUploading(u => ({ ...u, [slot]: true }));
    setTimeout(() => {
      setSlots(s => ({
        ...s,
        [slot]: { name: file.name, size: `${(file.size / 1024).toFixed(0)} KB`, uploadedOn: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
      }));
      setUploading(u => ({ ...u, [slot]: false }));
    }, 1200);
  };

  const SingleSlotBox = ({ slot, label, accept, hint, icon }: { slot: 'common' | 'other'; label: string; accept: string; hint: string; icon: string }) => {
    const file = slots[slot];
    const loading = uploading[slot];
    const ref = slot === 'common' ? commonRef : otherRef;
    return (
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border-b border-slate-200">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-semibold text-slate-800 flex-1">{label}</span>
          {file && <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">✓ Uploaded</span>}
        </div>
        <div className="p-4">
          {file ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-emerald-100 rounded-lg flex items-center justify-center text-lg flex-shrink-0">📄</div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate">{file.name}</p>
                <p className="text-[10px] text-slate-400">{file.size} · {file.uploadedOn}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => ref.current?.click()} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-600 border border-indigo-300 rounded-lg hover:bg-indigo-50 cursor-pointer transition-all">🔄 Replace</button>
                <button onClick={() => setSlots(s => ({ ...s, [slot]: null }))} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer transition-all">✕ Remove</button>
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center gap-3 py-2"><span className="animate-spin text-xl">⟳</span><span className="text-xs text-slate-500">Uploading…</span></div>
          ) : (
            <button onClick={() => ref.current?.click()} className="w-full flex items-center justify-center gap-2 py-4 border-2 border-dashed border-slate-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50/40 transition-all cursor-pointer group">
              <span className="text-slate-400 group-hover:text-indigo-500 text-lg">📤</span>
              <div className="text-left">
                <span className="text-xs font-semibold text-slate-600 group-hover:text-indigo-600">Click to upload</span>
                <span className="text-[10px] text-slate-400 ml-2">{hint}</span>
              </div>
            </button>
          )}
          <input ref={ref} type="file" accept={accept} className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(slot, f); e.target.value = ''; }} />
        </div>
      </div>
    );
  };

  const allDraftsUploaded = draftFiles.length > 0 && draftFiles.every(d => d.file !== null);
  const allUploaded = allDraftsUploaded && slots.common && slots.other;
  const formFilled = form.projectName && form.reraNumber && form.totalUnits && form.totalFloors && form.regStartDate;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">1</div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Project Onboard Details</h1>
          <p className="text-sm text-slate-500">Enter project information and upload all required documents</p>
        </div>
      </div>

      {/* Success banner */}
      {submitted && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-5 py-4 flex items-center gap-4">
          <span className="text-3xl">🎉</span>
          <div>
            <p className="text-sm font-bold text-emerald-800">Project Onboarded Successfully!</p>
            <p className="text-xs text-emerald-600">"{form.projectName}" has been saved and submitted to the MARS team for processing.</p>
          </div>
          <button onClick={() => setSubmitted(false)} className="ml-auto text-emerald-400 hover:text-emerald-700 cursor-pointer text-xl">×</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left — form + uploads */}
        <div className="lg:col-span-2 space-y-5">

          {/* Project Details */}
          <Card className="p-6">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-indigo-100 rounded-full text-indigo-700 text-[10px] font-bold flex items-center justify-center">A</span>
              Project Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Project Name <span className="text-red-500">*</span></label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Skyline Heights Phase 2"
                  value={form.projectName}
                  onChange={e => setForm(f => ({ ...f, projectName: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">RERA Number <span className="text-red-500">*</span></label>
                <input
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  placeholder="e.g. P51800012345"
                  value={form.reraNumber}
                  onChange={e => setForm(f => ({ ...f, reraNumber: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Registration Start Date (Tentative) <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.regStartDate}
                  onChange={e => setForm(f => ({ ...f, regStartDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Total No. of Units <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. 240"
                  value={form.totalUnits}
                  onChange={e => setForm(f => ({ ...f, totalUnits: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Total No. of Floors <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. 22"
                  value={form.totalFloors}
                  onChange={e => setForm(f => ({ ...f, totalFloors: e.target.value }))}
                />
              </div>
            </div>
          </Card>

          {/* Document Uploads */}
          <Card className="p-6">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-indigo-100 rounded-full text-indigo-700 text-[10px] font-bold flex items-center justify-center">B</span>
              Document Uploads
            </h3>
            <div className="space-y-4">

              {/* a) Draft Agreement — multi-file */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 border-b border-slate-200">
                  <span className="text-lg">📝</span>
                  <span className="text-sm font-semibold text-slate-800 flex-1">a) Draft Agreement</span>
                  <span className="text-[10px] text-slate-400">Word files only · one per type</span>
                  {allDraftsUploaded && draftFiles.length > 0 && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">✓ {draftFiles.length} uploaded</span>
                  )}
                </div>
                <div className="p-4 space-y-3">
                  <p className="text-[11px] text-slate-500">Builders may have separate draft agreements per type (e.g. Residential, Commercial, Parking). Add one file per type.</p>

                  {draftFiles.map(d => (
                    <div key={d.id} className="border border-slate-200 rounded-lg p-3 bg-white">
                      <div className="flex items-center gap-2 mb-2.5">
                        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide w-16 flex-shrink-0">Type</span>
                        <select
                          value={d.label}
                          onChange={e => setDraftFiles(prev => prev.map(x => x.id === d.id ? { ...x, label: e.target.value } : x))}
                          className="flex-1 border border-slate-200 rounded-lg px-2 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                        >
                          {DRAFT_TYPES.map(t => <option key={t}>{t}</option>)}
                        </select>
                        {draftFiles.length > 1 && (
                          <button onClick={() => removeDraftSlot(d.id)} className="text-red-400 hover:text-red-600 cursor-pointer text-lg leading-none ml-1 flex-shrink-0" title="Remove this slot">×</button>
                        )}
                      </div>

                      {d.file ? (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-base flex-shrink-0">📄</div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">{d.file.name}</p>
                            <p className="text-[10px] text-slate-400">{d.file.size} · {d.file.uploadedOn}</p>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button
                              onClick={() => { const el = draftRefs.current[d.id]; el?.click(); }}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-600 border border-indigo-300 rounded-lg hover:bg-indigo-50 cursor-pointer transition-all"
                            >🔄 Replace</button>
                            <button
                              onClick={() => setDraftFiles(prev => prev.map(x => x.id === d.id ? { ...x, file: null } : x))}
                              className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-red-500 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer transition-all"
                            >✕ Remove</button>
                          </div>
                        </div>
                      ) : d.uploading ? (
                        <div className="flex items-center gap-2 py-1">
                          <span className="animate-spin text-base text-indigo-500">⟳</span>
                          <span className="text-xs text-slate-400">Uploading…</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => { const el = draftRefs.current[d.id]; el?.click(); }}
                          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-slate-300 rounded-lg hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer group text-xs"
                        >
                          <span className="text-slate-400 group-hover:text-indigo-500">📤</span>
                          <span className="font-semibold text-slate-500 group-hover:text-indigo-600">Upload {d.label} Draft</span>
                          <span className="text-[10px] text-slate-400">(.doc, .docx)</span>
                        </button>
                      )}
                      <input
                        type="file" accept=".doc,.docx" className="hidden"
                        ref={el => { draftRefs.current[d.id] = el; }}
                        onChange={e => { const f = e.target.files?.[0]; if (f) handleDraftFile(d.id, f); e.target.value = ''; }}
                      />
                    </div>
                  ))}

                  <button
                    onClick={addDraftSlot}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-indigo-300 rounded-lg hover:bg-indigo-50 text-indigo-600 text-xs font-semibold cursor-pointer transition-all"
                  >
                    + Add Another Draft Agreement Type
                  </button>
                </div>
              </div>

              {/* b) Common Annexures */}
              <SingleSlotBox slot="common" label="b) Common Annexures for Scheme Creation" accept=".zip,.rar" hint="ZIP or RAR · Max 200 MB" icon="📦" />

              {/* c) Other Annexures */}
              <SingleSlotBox slot="other" label="c) Other Annexures" accept=".pdf,.zip,.jpg" hint="PDF, ZIP or Image" icon="📂" />
            </div>
          </Card>
        </div>

        {/* Right — checklist & info */}
        <div className="space-y-4">
          {/* Progress checklist */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Onboarding Checklist</h3>
            <div className="space-y-3">
              {[
                { label: 'Project Name',               done: !!form.projectName },
                { label: 'RERA Number',                done: !!form.reraNumber },
                { label: 'Total Units & Floors',       done: !!(form.totalUnits && form.totalFloors) },
                { label: 'Registration Start Date',    done: !!form.regStartDate },
                { label: `Draft Agreement${draftFiles.length > 1 ? 's' : ''} Uploaded (${draftFiles.filter(d => d.file).length}/${draftFiles.length})`, done: allDraftsUploaded },
                { label: 'Common Annexures Uploaded',  done: !!slots.common },
                { label: 'Other Annexures Uploaded',   done: !!slots.other },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${item.done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                    {item.done ? '✓' : '○'}
                  </span>
                  <span className={`text-xs ${item.done ? 'text-slate-800 font-medium' : 'text-slate-400'}`}>{item.label}</span>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              {(() => {
                const checks = [!!form.projectName, !!form.reraNumber, !!(form.totalUnits && form.totalFloors), !!form.regStartDate, allDraftsUploaded, !!slots.common, !!slots.other];
                const done = checks.filter(Boolean).length;
                const pct = Math.round((done / checks.length) * 100);
                return (
                  <>
                    <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                      <span>Progress</span><span>{done}/{checks.length} complete</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${pct === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </>
                );
              })()}
            </div>
          </Card>

          {/* Required Annexures reference */}
          <Card className="overflow-hidden">
            <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-100">
              <p className="text-xs font-bold text-indigo-800">Master Annexures in ZIP</p>
              <p className="text-[10px] text-indigo-500">9 documents required</p>
            </div>
            <div className="divide-y divide-slate-100">
              {[
                'RERA Certificate',
                'Title Search Report',
                'Property Card',
                '7/12 Extract',
                'Sanction Layout Plans',
                'Company PAN Card',
                'Board Resolution',
                "Authorized Signatory Aadhaar Card",
                'One Physical Registered Document (Reference)',
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-slate-50">
                  <span className="w-4 h-4 bg-indigo-100 text-indigo-700 rounded-full text-[9px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                  <span className="text-[11px] text-slate-600">{a}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Single submit button */}
      <div className="flex items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-6 py-4 shadow-sm">
        <div>
          <p className="text-sm font-bold text-slate-800">Ready to onboard this project?</p>
          <p className="text-xs text-slate-500">
            {!formFilled && !allUploaded ? 'Complete all fields and upload all 3 documents to proceed.' :
             !formFilled ? 'Please fill all required project details.' :
             !allUploaded ? 'Please upload all 3 required documents.' :
             'All details filled and documents uploaded. Ready to submit!'}
          </p>
        </div>
        <button
          disabled={!formFilled || !allUploaded}
          onClick={() => { setSubmitted(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all flex-shrink-0
            ${formFilled && allUploaded
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg cursor-pointer'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
        >
          🏗 Submit Project Onboard Details
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CLIENT DATA ENTRY SECTION (shared helper)
// ─────────────────────────────────────────────────────────────

// Mock client data keyed by PAN
const MOCK_CLIENT_BY_PAN: Record<string, {
  name: string; pan: string; dob: string; mobile: string; email: string; aadhaar: string;
  coApplicant: string; coPan: string; coAadhaar: string;
  unit: string; wing: string; floor: string; config: string; area: string; facing: string;
  project: string; bookingId: string; bookingDate: string; bookingAmt: string; agreementValue: string;
  stampDuty: string; regFees: string; dhcCharges: string;
  paymentSchedule: { milestone: string; amount: string; dueDate: string; status: string }[];
  receipts: { receiptNo: string; date: string; amount: string; mode: string }[];
}> = {
  'ABCDE1234F': {
    name: 'Suresh Kumar Gupta', pan: 'ABCDE1234F', dob: '12-Mar-1978', mobile: '+91 98765 43210', email: 'suresh.gupta@email.com', aadhaar: '****-****-3210',
    coApplicant: 'Sunita Suresh Gupta', coPan: 'ABCDE5678G', coAadhaar: '****-****-5678',
    unit: 'A-1204', wing: 'A', floor: '12th', config: '2 BHK', area: '1,050 sq.ft', facing: 'East',
    project: 'Skyline Heights', bookingId: 'BK-10042', bookingDate: '05-Jan-2026', bookingAmt: '₹5,00,000', agreementValue: '₹1,25,00,000',
    stampDuty: '₹3,75,000', regFees: '₹30,000', dhcCharges: '₹12,500',
    paymentSchedule: [
      { milestone: 'Booking Amount',      amount: '₹5,00,000',  dueDate: '05-Jan-2026',  status: 'Paid' },
      { milestone: 'On Agreement',        amount: '₹25,00,000', dueDate: '15-Feb-2026',  status: 'Paid' },
      { milestone: 'On Plinth',           amount: '₹30,00,000', dueDate: '30-Apr-2026',  status: 'Paid' },
      { milestone: 'On Slab - 5th Floor', amount: '₹25,00,000', dueDate: '30-Jul-2026',  status: 'Pending' },
      { milestone: 'On Possession',       amount: '₹40,00,000', dueDate: '31-Dec-2026',  status: 'Pending' },
    ],
    receipts: [
      { receiptNo: 'RCP-10042-001', date: '05-Jan-2026', amount: '₹5,00,000',  mode: 'Cheque' },
      { receiptNo: 'RCP-10042-002', date: '18-Feb-2026', amount: '₹25,00,000', mode: 'NEFT' },
      { receiptNo: 'RCP-10042-003', date: '02-May-2026', amount: '₹30,00,000', mode: 'RTGS' },
    ],
  },
  'PQRST9876Z': {
    name: 'Priya Arvind Joshi', pan: 'PQRST9876Z', dob: '25-Jul-1985', mobile: '+91 91234 56789', email: 'priya.joshi@email.com', aadhaar: '****-****-7890',
    coApplicant: '—', coPan: '—', coAadhaar: '—',
    unit: 'C-304', wing: 'C', floor: '3rd', config: '1 BHK', area: '620 sq.ft', facing: 'West',
    project: 'Skyline Heights', bookingId: 'BK-10055', bookingDate: '10-Feb-2026', bookingAmt: '₹2,00,000', agreementValue: '₹72,00,000',
    stampDuty: '₹2,16,000', regFees: '₹30,000', dhcCharges: '₹7,200',
    paymentSchedule: [
      { milestone: 'Booking Amount', amount: '₹2,00,000',  dueDate: '10-Feb-2026', status: 'Paid' },
      { milestone: 'On Agreement',   amount: '₹15,00,000', dueDate: '20-Mar-2026', status: 'Paid' },
      { milestone: 'On Plinth',      amount: '₹20,00,000', dueDate: '30-Jun-2026', status: 'Pending' },
      { milestone: 'On Possession',  amount: '₹35,00,000', dueDate: '31-Mar-2027', status: 'Pending' },
    ],
    receipts: [
      { receiptNo: 'RCP-10055-001', date: '10-Feb-2026', amount: '₹2,00,000',  mode: 'Cheque' },
      { receiptNo: 'RCP-10055-002', date: '22-Mar-2026', amount: '₹15,00,000', mode: 'NEFT' },
    ],
  },
};

type ClientData = typeof MOCK_CLIENT_BY_PAN[string];

type WorkflowStage =
  | 'idle'            // client fetched, not yet sent
  | 'sent_to_mars'    // CRM sent data, MARS doing entry
  | 'mars_submitted'  // MARS submitted Template Draft + Index 2
  | 'crm_reviewing'   // CRM opened review
  | 'changes_requested' // CRM requested changes
  | 'approved'        // CRM approved, sent back to MARS
  | 'apt_scheduled';  // Appointment scheduled

const WORKFLOW_STEPS = [
  { id: 'sent_to_mars',       label: 'Sent to MARS',         icon: '📤' },
  { id: 'mars_submitted',     label: 'MARS Data Entry Done',  icon: '📝' },
  { id: 'crm_reviewing',      label: 'CRM Review',            icon: '🔍' },
  { id: 'approved',           label: 'CRM Approved',          icon: '✅' },
  { id: 'apt_scheduled',      label: 'Appointment Scheduled', icon: '📅' },
];

function WorkflowTracker({ stage }: { stage: WorkflowStage }) {
  const order: WorkflowStage[] = ['sent_to_mars', 'mars_submitted', 'crm_reviewing', 'approved', 'apt_scheduled'];
  const current = order.indexOf(stage === 'changes_requested' ? 'crm_reviewing' : stage);
  return (
    <div className="flex items-start gap-0 overflow-x-auto pb-1">
      {WORKFLOW_STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={s.id} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center gap-1.5 flex-shrink-0 min-w-[72px]">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-base font-bold shadow-sm transition-all
                ${done ? 'bg-emerald-500 text-white' : active ? 'bg-blue-600 text-white ring-4 ring-blue-100' : 'bg-slate-100 text-slate-400'}`}>
                {done ? '✓' : s.icon}
              </div>
              <span className={`text-[10px] font-semibold text-center leading-tight max-w-[72px] ${active ? 'text-blue-600' : done ? 'text-emerald-600' : 'text-slate-400'}`}>
                {s.label}
              </span>
            </div>
            {i < WORKFLOW_STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mb-5 ${done ? 'bg-emerald-400' : 'bg-slate-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ClientDataEntrySection() {
  const [pan, setPan] = useState('');
  const [loading, setLoading] = useState(false);
  const [client, setClient] = useState<ClientData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  // Workflow state
  const [stage, setStage] = useState<WorkflowStage>('idle');
  const [marsSimulating, setMarsSimulating] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [submittedRemarks, setSubmittedRemarks] = useState('');
  const [changesList, setChangesList] = useState<string[]>([]);
  const [aptForm, setAptForm] = useState({ date: '', time: '', venue: '', assignedTo: '', notes: '' });
  const [aptSaved, setAptSaved] = useState(false);

  const fetchClient = () => {
    setNotFound(false);
    setClient(null);
    setStage('idle');
    setRemarks('');
    setSubmittedRemarks('');
    setChangesList([]);
    setAptSaved(false);
    if (!pan.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const found = MOCK_CLIENT_BY_PAN[pan.trim().toUpperCase()];
      setLoading(false);
      if (found) setClient(found);
      else setNotFound(true);
    }, 900);
  };

  const sendToMARS = () => {
    setStage('sent_to_mars');
    setMarsSimulating(true);
    // Simulate MARS team completing data entry and submitting after 3s
    setTimeout(() => {
      setMarsSimulating(false);
      setStage('mars_submitted');
    }, 3000);
  };

  const requestChanges = () => {
    setSubmittedRemarks(remarks);
    setChangesList(remarks.split('\n').filter(l => l.trim()));
    setStage('changes_requested');
    // MARS re-submits after 2s
    setTimeout(() => setStage('mars_submitted'), 2500);
  };

  const approveDraft = () => {
    setStage('approved');
    // Short delay simulating send back to MARS
  };

  const tabs = [
    'Applicant & Co-Applicant',
    'Unit Details',
    'Booking Details',
    'Payment Schedule',
    'Payment Receipts',
    'Floor Plan',
    'Parking Plan',
    'Stamp Duty Details',
  ];

  const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between items-start text-xs border-b border-slate-50 pb-2">
      <span className="text-slate-500 flex-shrink-0 w-40">{label}</span>
      <span className="font-semibold text-slate-800 text-right">{value}</span>
    </div>
  );

  return (
    <div className="mt-6">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">👤</div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Client Data Entry Details</h2>
          <p className="text-xs text-slate-500">Fetch complete client profile by PAN and send to MARS team</p>
        </div>
      </div>

      {/* PAN fetch bar */}
      <Card className="p-5 mb-4">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Search by PAN Number</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
              <input
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500 tracking-widest"
                placeholder="e.g. ABCDE1234F"
                value={pan}
                onChange={e => { setPan(e.target.value); setNotFound(false); }}
                onKeyDown={e => e.key === 'Enter' && fetchClient()}
                maxLength={10}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Demo PANs: ABCDE1234F · PQRST9876Z</p>
          </div>
          <button
            onClick={fetchClient}
            disabled={loading || !pan.trim()}
            className={`px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-all flex items-center gap-2 flex-shrink-0
              ${loading || !pan.trim() ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'}`}
          >
            {loading ? (
              <><span className="animate-spin text-base">⟳</span> Fetching…</>
            ) : (
              <>⚡ Fetch Client Data</>
            )}
          </button>
        </div>

        {notFound && (
          <div className="mt-3 flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 font-medium">
            <span>❌</span> No client found for PAN <span className="font-mono font-bold">{pan.toUpperCase()}</span>. Please verify the PAN number.
          </div>
        )}
      </Card>

      {/* Client data panel */}
      {client && (
        <Card className="overflow-hidden">
          {/* Client identity banner */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {client.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
              </div>
              <div>
                <p className="text-white font-bold text-base">{client.name}</p>
                <p className="text-blue-200 text-xs">PAN: {client.pan} · {client.project} · Unit {client.unit}</p>
                <p className="text-blue-200 text-xs">{client.mobile} · {client.email}</p>
              </div>
            </div>
            <div className="bg-white/20 rounded-xl px-4 py-2 text-right flex-shrink-0">
              <p className="text-[10px] text-blue-200">Agreement Value</p>
              <p className="text-white font-bold text-sm">{client.agreementValue}</p>
              <p className="text-[10px] text-blue-200">Booking: {client.bookingId}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-2 pt-2 gap-1">
            {tabs.map((t, i) => (
              <button key={t} onClick={() => setActiveTab(i)}
                className={`px-3 py-2 text-xs font-semibold rounded-t-lg whitespace-nowrap cursor-pointer flex-shrink-0 transition-all
                  ${activeTab === i ? 'bg-white border border-b-white border-slate-200 text-blue-600 -mb-px' : 'text-slate-500 hover:text-slate-800'}`}>
                {t}
              </button>
            ))}
          </div>

          <div className="p-5">
            {/* Tab 0 — Applicant & Co-Applicant */}
            {activeTab === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-xs font-bold text-blue-600 uppercase tracking-wide mb-3 flex items-center gap-2"><span>👤</span> Applicant Details</h4>
                  <div className="space-y-2">
                    <Row label="Full Name"    value={client.name} />
                    <Row label="PAN Number"   value={client.pan} />
                    <Row label="Date of Birth" value={client.dob} />
                    <Row label="Aadhaar"      value={client.aadhaar} />
                    <Row label="Mobile"       value={client.mobile} />
                    <Row label="Email"        value={client.email} />
                  </div>
                  <div className="mt-4">
                    <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-2">KYC Documents</h5>
                    <div className="space-y-1.5">
                      {['PAN Card', 'Aadhaar Card', 'Photograph', 'Address Proof'].map(doc => (
                        <div key={doc} className="flex items-center justify-between px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                          <span className="text-xs text-slate-700">✅ {doc}</span>
                          <button className="text-[10px] text-blue-600 cursor-pointer">View</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-3 flex items-center gap-2"><span>👥</span> Co-Applicant Details</h4>
                  <div className="space-y-2">
                    <Row label="Full Name"    value={client.coApplicant} />
                    <Row label="PAN Number"   value={client.coPan} />
                    <Row label="Aadhaar"      value={client.coAadhaar} />
                  </div>
                  {client.coApplicant !== '—' && (
                    <div className="mt-4">
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Co-Applicant KYC</h5>
                      {['PAN Card', 'Aadhaar Card', 'Photograph'].map(doc => (
                        <div key={doc} className="flex items-center justify-between px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg mb-1.5">
                          <span className="text-xs text-slate-700">✅ {doc}</span>
                          <button className="text-[10px] text-blue-600 cursor-pointer">View</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 1 — Unit Details */}
            {activeTab === 1 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: 'Project',        value: client.project },
                  { label: 'Unit No.',       value: client.unit },
                  { label: 'Wing',           value: client.wing },
                  { label: 'Floor',          value: client.floor },
                  { label: 'Configuration',  value: client.config },
                  { label: 'Carpet Area',    value: client.area },
                  { label: 'Facing',         value: client.facing },
                  { label: 'Booking ID',     value: client.bookingId },
                ].map(f => (
                  <div key={f.label} className="bg-blue-50 border border-blue-100 rounded-xl p-3.5">
                    <p className="text-[10px] text-blue-500 mb-1">{f.label}</p>
                    <p className="text-sm font-bold text-slate-800">{f.value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 2 — Booking Details */}
            {activeTab === 2 && (
              <div className="space-y-2 max-w-md">
                {[
                  { label: 'Booking ID',       value: client.bookingId },
                  { label: 'Booking Date',     value: client.bookingDate },
                  { label: 'Project',          value: client.project },
                  { label: 'Unit No.',         value: client.unit },
                  { label: 'Configuration',    value: client.config },
                  { label: 'Carpet Area',      value: client.area },
                  { label: 'Agreement Value',  value: client.agreementValue },
                  { label: 'Booking Amount',   value: client.bookingAmt },
                ].map(f => <Row key={f.label} label={f.label} value={f.value} />)}
              </div>
            )}

            {/* Tab 3 — Payment Schedule */}
            {activeTab === 3 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      {['#', 'Milestone', 'Amount Due', 'Due Date', 'Status'].map(c => (
                        <th key={c} className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500 uppercase">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {client.paymentSchedule.map((row, i) => (
                      <tr key={i} className={row.status === 'Paid' ? 'bg-emerald-50/50' : ''}>
                        <td className="px-4 py-3 text-xs text-slate-400">{i + 1}</td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-800">{row.milestone}</td>
                        <td className="px-4 py-3 text-xs font-bold text-blue-600">{row.amount}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{row.dueDate}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${row.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab 4 — Payment Receipts */}
            {activeTab === 4 && (
              <div className="space-y-3">
                {client.receipts.map(r => (
                  <div key={r.receiptNo} className="flex items-center gap-4 p-4 border border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/30 transition-all">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🧾</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">{r.receiptNo}</p>
                      <p className="text-xs text-slate-500">{r.date} · {r.mode}</p>
                    </div>
                    <p className="text-sm font-bold text-blue-600">{r.amount}</p>
                    <button className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-300 rounded-lg hover:bg-blue-600 hover:text-white transition-all cursor-pointer">
                      ↓ PDF
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Tab 5 — Floor Plan */}
            {activeTab === 5 && (
              <div className="flex flex-col items-center justify-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300 gap-4">
                <span className="text-5xl">🏢</span>
                <p className="text-sm font-semibold text-slate-700">Floor Plan — {client.config} · {client.wing} Wing · {client.floor} Floor</p>
                <p className="text-xs text-slate-500">Unit {client.unit} · {client.area} · Facing {client.facing}</p>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-all">
                  ↓ Download Floor Plan PDF
                </button>
              </div>
            )}

            {/* Tab 6 — Parking Plan */}
            {activeTab === 6 && (
              <div className="flex flex-col items-center justify-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-300 gap-4">
                <span className="text-5xl">🅿️</span>
                <p className="text-sm font-semibold text-slate-700">Parking Allocation — Unit {client.unit}</p>
                <p className="text-xs text-slate-500">Covered Parking Slot: P-{client.unit.replace('-','')}-01 · Level B1</p>
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer transition-all">
                  ↓ Download Parking Plan PDF
                </button>
              </div>
            )}

            {/* Tab 7 — Stamp Duty Details */}
            {activeTab === 7 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  {[
                    { label: 'Agreement Value',     value: client.agreementValue },
                    { label: 'Stamp Duty (3%)',     value: client.stampDuty },
                    { label: 'Registration Fees',   value: client.regFees },
                    { label: 'DHC / Handling Chgs', value: client.dhcCharges },
                    { label: 'Total Payable',       value: `₹${(
                      [client.stampDuty, client.regFees, client.dhcCharges]
                        .map(v => parseInt(v.replace(/[₹,]/g, '')))
                        .reduce((a, b) => a + b, 0)
                    ).toLocaleString('en-IN')}` },
                  ].map(f => <Row key={f.label} label={f.label} value={f.value} />)}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 self-start">
                  <p className="text-xs font-bold text-amber-800 mb-2">📋 Stamp Duty Payment Status</p>
                  <p className="text-xs text-amber-700">Stamp duty challan to be generated via GRAS portal before SRO visit. ESBTR will be available post-payment.</p>
                </div>
              </div>
            )}
          </div>

          {/* ── Workflow Footer ── */}
          <div className="border-t border-slate-200">

            {/* Stage: idle — initial send */}
            {stage === 'idle' && (
              <div className="px-5 py-4 bg-slate-50 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700">Ready to send client data to MARS team?</p>
                  <p className="text-[10px] text-slate-400">All {tabs.length} sections will be submitted for data entry</p>
                </div>
                <button onClick={sendToMARS}
                  className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg cursor-pointer shadow-sm transition-all">
                  📤 Send to MARS Team
                </button>
              </div>
            )}

            {/* Workflow tracker — shown after sending */}
            {stage !== 'idle' && (
              <div className="px-5 pt-5 pb-3">
                <p className="text-xs font-bold text-slate-600 uppercase tracking-wide mb-4">Workflow Status</p>
                <WorkflowTracker stage={stage} />
              </div>
            )}

            {/* Stage: sent_to_mars — waiting for MARS */}
            {stage === 'sent_to_mars' && (
              <div className="px-5 pb-5">
                <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                  <span className={`text-xl ${marsSimulating ? 'animate-spin' : ''}`}>⟳</span>
                  <div>
                    <p className="text-sm font-bold text-blue-800">MARS team is doing data entry…</p>
                    <p className="text-xs text-blue-600">Template Draft and Index 2 will be submitted for your review shortly.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Stage: mars_submitted — CRM can review */}
            {(stage === 'mars_submitted' || stage === 'crm_reviewing') && (
              <div className="px-5 pb-5 space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
                  <span className="text-xl">📬</span>
                  <div>
                    <p className="text-sm font-bold text-amber-800">MARS team has submitted documents for CRM review</p>
                    <p className="text-xs text-amber-600">Please review the Template Draft and Index 2 before approving.</p>
                  </div>
                </div>

                {/* Document review cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { icon: '📄', label: 'Template Draft', file: `TemplateDraft_${client?.unit}_v1.docx`, size: '1.2 MB', color: 'border-blue-200 bg-blue-50' },
                    { icon: '📋', label: 'Index 2',        file: `Index2_${client?.unit}_draft.pdf`,      size: '340 KB', color: 'border-purple-200 bg-purple-50' },
                  ].map(doc => (
                    <div key={doc.label} className={`border rounded-xl p-4 ${doc.color}`}>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl">{doc.icon}</span>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-800">{doc.label}</p>
                          <p className="text-[10px] text-slate-500">{doc.file} · {doc.size}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="flex-1 py-1.5 text-xs font-semibold border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer">👁 Preview</button>
                        <button className="flex-1 py-1.5 text-xs font-semibold border border-blue-300 bg-white text-blue-600 rounded-lg hover:bg-blue-50 cursor-pointer">↓ Download</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    📝 Remarks / Changes Required
                    <span className="text-[10px] font-normal text-slate-400 ml-2">Enter each change on a new line</span>
                  </label>
                  <textarea
                    rows={3}
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder={"e.g.\n1. Correct spelling of applicant name\n2. Update stamp duty amount to ₹3,80,000"}
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => { if (remarks.trim()) requestChanges(); }}
                    disabled={!remarks.trim()}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-xl border transition-all cursor-pointer
                      ${remarks.trim() ? 'border-amber-400 bg-amber-50 text-amber-700 hover:bg-amber-100' : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'}`}
                  >
                    🔄 Request Changes
                  </button>
                  <button
                    onClick={approveDraft}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer shadow-sm"
                  >
                    ✅ Approve & Send to MARS
                  </button>
                </div>
              </div>
            )}

            {/* Stage: changes_requested */}
            {stage === 'changes_requested' && (
              <div className="px-5 pb-5 space-y-3">
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                  <p className="text-sm font-bold text-amber-800 mb-2">🔄 Changes sent to MARS team — awaiting re-submission</p>
                  {changesList.length > 0 && (
                    <ul className="space-y-1">
                      {changesList.map((c, i) => <li key={i} className="text-xs text-amber-700 flex gap-2"><span>•</span>{c}</li>)}
                    </ul>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 animate-pulse">
                  <span className="animate-spin">⟳</span> MARS team is revising documents…
                </div>
              </div>
            )}

            {/* Stage: approved */}
            {stage === 'approved' && (
              <div className="px-5 pb-5 space-y-4">
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-4 py-3 flex items-center gap-3">
                  <span className="text-2xl">✅</span>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">Draft Approved! Sent back to MARS team.</p>
                    <p className="text-xs text-emerald-600">MARS team will proceed with registration. Now schedule the client appointment.</p>
                  </div>
                </div>

                {/* Appointment scheduling */}
                <div className="border border-blue-200 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 bg-blue-50 border-b border-blue-200 flex items-center gap-2">
                    <span className="text-base">📅</span>
                    <p className="text-sm font-bold text-blue-800">Schedule Client Appointment</p>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Appointment Date *</label>
                        <input type="date" value={aptForm.date}
                          onChange={e => setAptForm(f => ({ ...f, date: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Time *</label>
                        <input type="time" value={aptForm.time}
                          onChange={e => setAptForm(f => ({ ...f, time: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Venue / Location *</label>
                        <input placeholder="e.g. SRO Thane, Main Office" value={aptForm.venue}
                          onChange={e => setAptForm(f => ({ ...f, venue: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Assigned Executive</label>
                        <input placeholder="e.g. Arjun Kapoor" value={aptForm.assignedTo}
                          onChange={e => setAptForm(f => ({ ...f, assignedTo: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Notes for Client</label>
                        <textarea rows={2} placeholder="e.g. Please bring original Aadhaar & PAN cards" value={aptForm.notes}
                          onChange={e => setAptForm(f => ({ ...f, notes: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                      </div>
                    </div>

                    {aptSaved && (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-lg px-4 py-3 flex items-center gap-3">
                        <span className="text-xl">🎉</span>
                        <div>
                          <p className="text-xs font-bold text-emerald-800">Appointment Scheduled & Updated!</p>
                          <p className="text-[10px] text-emerald-600">{aptForm.date} at {aptForm.time} · {aptForm.venue} · Assigned to {aptForm.assignedTo || 'Team'}</p>
                        </div>
                      </div>
                    )}

                    <button
                      disabled={!aptForm.date || !aptForm.time || !aptForm.venue}
                      onClick={() => { setAptSaved(true); setStage('apt_scheduled'); }}
                      className={`w-full py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer
                        ${aptForm.date && aptForm.time && aptForm.venue
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                    >
                      📅 Confirm Appointment & Update Application
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Stage: apt_scheduled — complete */}
            {stage === 'apt_scheduled' && (
              <div className="px-5 pb-5 space-y-3">
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl px-5 py-4 flex items-center gap-4">
                  <span className="text-3xl">🎉</span>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">All steps complete — Appointment confirmed!</p>
                    <p className="text-xs text-emerald-600">
                      {client?.name} · {aptForm.date} at {aptForm.time} · {aptForm.venue}
                    </p>
                    <p className="text-[10px] text-emerald-500 mt-0.5">Application updated. MARS team notified. Client will receive confirmation.</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { icon: '✅', label: 'Draft Approved',      color: 'bg-emerald-50 text-emerald-700' },
                    { icon: '📤', label: 'MARS Notified',       color: 'bg-blue-50 text-blue-700' },
                    { icon: '📅', label: 'Appointment Set',     color: 'bg-purple-50 text-purple-700' },
                  ].map(s => (
                    <div key={s.label} className={`rounded-xl py-3 px-2 ${s.color}`}>
                      <p className="text-xl mb-1">{s.icon}</p>
                      <p className="text-[10px] font-bold">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </Card>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────
// SECTION 3 — CLIENT DATA ENTRY DASHBOARD + SEARCH
// ─────────────────────────────────────────────────────────────

type DEStage = Exclude<WorkflowStage, 'idle'>;

const MOCK_DE_ENTRIES: {
  id: string; name: string; pan: string; project: string; unit: string; config: string;
  sentOn: string; assignedTo: string; stage: DEStage;
  aptDate?: string; aptVenue?: string;
}[] = [
  { id: 'DE-2026-001', name: 'Suresh Kumar Gupta',  pan: 'ABCDE1234F', project: 'Skyline Heights', unit: 'A-1204', config: '2 BHK', sentOn: '12-Aug-2026', assignedTo: 'Arjun Kapoor',  stage: 'apt_scheduled',   aptDate: '18-Aug-2026', aptVenue: 'SRO Thane' },
  { id: 'DE-2026-002', name: 'Priya Arvind Joshi',  pan: 'PQRST9876Z', project: 'Skyline Heights', unit: 'C-304',  config: '1 BHK', sentOn: '13-Aug-2026', assignedTo: 'Neha Sinha',   stage: 'mars_submitted' },
  { id: 'DE-2026-003', name: 'Ramesh Tukaram Patil', pan: 'RMLPT4321K', project: 'Green Valley',   unit: 'B-502',  config: '2 BHK', sentOn: '11-Aug-2026', assignedTo: 'Vikram Raut',  stage: 'approved' },
  { id: 'DE-2026-004', name: 'Kavita Dinesh Shah',  pan: 'KVTDS8765M', project: 'Green Valley',   unit: 'D-1101', config: '3 BHK', sentOn: '10-Aug-2026', assignedTo: 'Arjun Kapoor',  stage: 'changes_requested' },
  { id: 'DE-2026-005', name: 'Ajay Singh Rajput',  pan: 'AJSRP5544N', project: 'Marina Cove',    unit: 'E-601',  config: '2 BHK', sentOn: '14-Aug-2026', assignedTo: 'Neha Sinha',   stage: 'sent_to_mars' },
  { id: 'DE-2026-006', name: 'Meena Ravi Kumar',   pan: 'MNRVK2233P', project: 'Skyline Heights', unit: 'F-803',  config: '1 BHK', sentOn: '09-Aug-2026', assignedTo: 'Vikram Raut',  stage: 'apt_scheduled',   aptDate: '16-Aug-2026', aptVenue: 'Office - Andheri' },
];

const DE_STAGE_META: Record<DEStage, { label: string; color: string; dot: string; icon: string }> = {
  sent_to_mars:       { label: 'Sent to MARS',           color: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-500',    icon: '📤' },
  mars_submitted:     { label: 'Pending CRM Review',     color: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-500',   icon: '📬' },
  crm_reviewing:      { label: 'CRM Reviewing',          color: 'bg-indigo-100 text-indigo-700',dot: 'bg-indigo-500',  icon: '🔍' },
  changes_requested:  { label: 'Changes Requested',      color: 'bg-orange-100 text-orange-700',dot: 'bg-orange-500',  icon: '🔄' },
  approved:           { label: 'CRM Approved',           color: 'bg-emerald-100 text-emerald-700',dot:'bg-emerald-500', icon: '✅' },
  apt_scheduled:      { label: 'Appointment Scheduled',  color: 'bg-purple-100 text-purple-700',dot: 'bg-purple-500',  icon: '📅' },
};

export function ClientDataEntry() {
  const [view, setView] = useState<'dashboard' | 'new'>('dashboard');
  const [filterStage, setFilterStage] = useState<DEStage | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<typeof MOCK_DE_ENTRIES[0] | null>(null);

  const counts = {
    total:              MOCK_DE_ENTRIES.length,
    pending_review:     MOCK_DE_ENTRIES.filter(e => e.stage === 'mars_submitted').length,
    changes_requested:  MOCK_DE_ENTRIES.filter(e => e.stage === 'changes_requested').length,
    approved:           MOCK_DE_ENTRIES.filter(e => e.stage === 'approved').length,
    apt_scheduled:      MOCK_DE_ENTRIES.filter(e => e.stage === 'apt_scheduled').length,
    sent_to_mars:       MOCK_DE_ENTRIES.filter(e => e.stage === 'sent_to_mars').length,
  };

  const filtered = MOCK_DE_ENTRIES.filter(e =>
    (filterStage === 'all' || e.stage === filterStage) &&
    (search === '' || e.name.toLowerCase().includes(search.toLowerCase()) || e.pan.includes(search.toUpperCase()) || e.unit.includes(search.toUpperCase()))
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">3</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Client Data Entry</h1>
            <p className="text-sm text-slate-500">Track data entry submissions and workflow status</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setView('dashboard')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${view === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            📊 Dashboard
          </button>
          <button onClick={() => setView('new')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${view === 'new' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            + New Data Entry
          </button>
        </div>
      </div>

      {/* ── DASHBOARD VIEW ── */}
      {view === 'dashboard' && (
        <div className="space-y-5">

          {/* KPI row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Submitted',       value: counts.total,            color: 'bg-slate-50  border-slate-200',  tc: 'text-slate-700',   icon: '📋' },
              { label: 'Sent to MARS',          value: counts.sent_to_mars,     color: 'bg-blue-50   border-blue-200',   tc: 'text-blue-700',    icon: '📤' },
              { label: 'Pending CRM Review',    value: counts.pending_review,   color: 'bg-amber-50  border-amber-200',  tc: 'text-amber-700',   icon: '📬' },
              { label: 'Changes Requested',     value: counts.changes_requested,color: 'bg-orange-50 border-orange-200', tc: 'text-orange-700',  icon: '🔄' },
              { label: 'CRM Approved',          value: counts.approved,         color: 'bg-emerald-50 border-emerald-200',tc:'text-emerald-700',  icon: '✅' },
              { label: 'Appointment Scheduled', value: counts.apt_scheduled,    color: 'bg-purple-50 border-purple-200', tc: 'text-purple-700',  icon: '📅' },
            ].map(k => (
              <div key={k.label} className={`border rounded-xl p-3 ${k.color}`}>
                <p className="text-xl mb-1">{k.icon}</p>
                <p className={`text-2xl font-bold ${k.tc}`}>{k.value}</p>
                <p className="text-[10px] text-slate-500 leading-tight mt-0.5">{k.label}</p>
              </div>
            ))}
          </div>

          {/* Filter + Search */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
              <input
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search by name, PAN or unit…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'sent_to_mars', 'mars_submitted', 'changes_requested', 'approved', 'apt_scheduled'] as const).map(s => (
                <button key={s} onClick={() => setFilterStage(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${filterStage === s ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  {s === 'all' ? 'All' : DE_STAGE_META[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Entries table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {['Entry ID', 'Client Name', 'PAN', 'Project', 'Unit', 'Config', 'Sent On', 'Assigned To', 'Status', 'Action'].map(c => (
                      <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map(e => {
                    const meta = DE_STAGE_META[e.stage];
                    return (
                      <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-xs font-mono text-blue-600 font-semibold whitespace-nowrap">{e.id}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">{e.name}</td>
                        <td className="px-4 py-3 text-xs font-mono text-slate-500">{e.pan}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{e.project}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-700">{e.unit}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{e.config}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{e.sentOn}</td>
                        <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{e.assignedTo}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full ${meta.color}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button onClick={() => setSelectedEntry(e)}
                            className="px-3 py-1.5 text-xs font-semibold text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 cursor-pointer transition-all">
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="flex flex-col items-center py-12 text-center">
                  <span className="text-4xl mb-3">📭</span>
                  <p className="text-sm font-semibold text-slate-600">No entries match the current filter</p>
                </div>
              )}
            </div>
          </Card>

          {/* Workflow summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pending review — need action */}
            <Card className="overflow-hidden border-amber-200">
              <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">📬</span>
                  <p className="text-sm font-bold text-amber-800">Pending CRM Review</p>
                </div>
                <span className="text-xs font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full">{counts.pending_review}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {MOCK_DE_ENTRIES.filter(e => e.stage === 'mars_submitted').map(e => (
                  <div key={e.id} className="flex items-center gap-3 px-4 py-3 hover:bg-amber-50/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{e.name}</p>
                      <p className="text-[10px] text-slate-500">{e.project} · {e.unit} · {e.sentOn}</p>
                    </div>
                    <button onClick={() => setSelectedEntry(e)}
                      className="px-3 py-1.5 text-[11px] font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-lg cursor-pointer transition-all whitespace-nowrap">
                      🔍 Review
                    </button>
                  </div>
                ))}
                {counts.pending_review === 0 && <p className="px-4 py-4 text-xs text-slate-400 text-center">No pending reviews</p>}
              </div>
            </Card>

            {/* Appointment scheduled */}
            <Card className="overflow-hidden border-purple-200">
              <div className="px-4 py-3 bg-purple-50 border-b border-purple-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">📅</span>
                  <p className="text-sm font-bold text-purple-800">Upcoming Appointments</p>
                </div>
                <span className="text-xs font-bold bg-purple-500 text-white px-2 py-0.5 rounded-full">{counts.apt_scheduled}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {MOCK_DE_ENTRIES.filter(e => e.stage === 'apt_scheduled').map(e => (
                  <div key={e.id} className="flex items-center gap-3 px-4 py-3 hover:bg-purple-50/50">
                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-base flex-shrink-0">📅</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">{e.name}</p>
                      <p className="text-[10px] text-slate-500">{e.aptDate} · {e.aptVenue} · {e.unit}</p>
                    </div>
                    <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-1 rounded-full whitespace-nowrap">{e.aptDate}</span>
                  </div>
                ))}
                {counts.apt_scheduled === 0 && <p className="px-4 py-4 text-xs text-slate-400 text-center">No appointments scheduled</p>}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ── NEW DATA ENTRY VIEW ── */}
      {view === 'new' && <ClientDataEntrySection />}

      {/* ── DETAIL MODAL ── */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <div className={`px-6 py-4 rounded-t-xl flex items-start justify-between border-b border-slate-200 ${DE_STAGE_META[selectedEntry.stage].color.replace('text-', 'bg-').split(' ')[0]}/20`}>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5">{selectedEntry.id}</p>
                <h3 className="text-base font-bold text-slate-900">{selectedEntry.name}</h3>
                <p className="text-xs text-slate-500">{selectedEntry.project} · Unit {selectedEntry.unit} · {selectedEntry.config}</p>
              </div>
              <button onClick={() => setSelectedEntry(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer text-2xl leading-none ml-4">×</button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {/* Status badge */}
              <div className="flex items-center gap-3">
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${DE_STAGE_META[selectedEntry.stage].color}`}>
                  <span className={`w-2 h-2 rounded-full ${DE_STAGE_META[selectedEntry.stage].dot}`} />
                  {DE_STAGE_META[selectedEntry.stage].icon} {DE_STAGE_META[selectedEntry.stage].label}
                </span>
              </div>

              {/* Workflow tracker */}
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-3">Workflow Progress</p>
                <WorkflowTracker stage={selectedEntry.stage} />
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                {[
                  { label: 'Entry ID',     value: selectedEntry.id },
                  { label: 'PAN',          value: selectedEntry.pan },
                  { label: 'Project',      value: selectedEntry.project },
                  { label: 'Unit',         value: selectedEntry.unit },
                  { label: 'Configuration',value: selectedEntry.config },
                  { label: 'Sent On',      value: selectedEntry.sentOn },
                  { label: 'Assigned To',  value: selectedEntry.assignedTo },
                  ...(selectedEntry.aptDate ? [
                    { label: 'Apt. Date',  value: selectedEntry.aptDate },
                    { label: 'Apt. Venue', value: selectedEntry.aptVenue || '—' },
                  ] : []),
                ].map(f => (
                  <div key={f.label}>
                    <p className="text-[10px] text-slate-400">{f.label}</p>
                    <p className="text-xs font-semibold text-slate-800">{f.value}</p>
                  </div>
                ))}
              </div>

              {/* Stage-specific actions */}
              {selectedEntry.stage === 'mars_submitted' && (
                <div className="border border-amber-200 rounded-xl p-4 bg-amber-50 space-y-3">
                  <p className="text-xs font-bold text-amber-800">📬 Documents submitted by MARS — awaiting your review</p>
                  <div className="flex gap-2">
                    <button className="flex-1 py-2 text-xs font-semibold border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer">👁 Preview Draft</button>
                    <button className="flex-1 py-2 text-xs font-semibold border border-slate-300 bg-white rounded-lg hover:bg-slate-50 cursor-pointer">↓ Index 2</button>
                  </div>
                  <button onClick={() => setSelectedEntry(null)}
                    className="w-full py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer transition-all">
                    ✅ Open Full Review
                  </button>
                </div>
              )}

              {selectedEntry.stage === 'changes_requested' && (
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-orange-700">🔄 Changes requested — MARS team is revising documents</p>
                  <p className="text-[10px] text-orange-600 mt-1">Re-submission expected within 24 hours</p>
                </div>
              )}

              {selectedEntry.stage === 'apt_scheduled' && (
                <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                  <p className="text-xs font-bold text-purple-800 mb-2">📅 Appointment Confirmed</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-slate-400">Date</span><p className="font-semibold text-slate-800">{selectedEntry.aptDate}</p></div>
                    <div><span className="text-slate-400">Venue</span><p className="font-semibold text-slate-800">{selectedEntry.aptVenue}</p></div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200">
              <button onClick={() => setSelectedEntry(null)} className="w-full py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">Close</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION 2a — SUCCESSFULLY REGISTERED — kept below
// placeholder to avoid removing wrong block
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// SECTION 2a — SUCCESSFULLY REGISTERED (with PDF downloads)
// ─────────────────────────────────────────────────────────────
interface RegistrationBundle {
  id: string;
  clientName: string;
  crmId: string;
  marsId: string;
  project: string;
  unit: string;
  wing: string;
  floor: string;
  configuration: string;
  agreementValue: string;
  registeredOn: string;
  sroRef: string;
  sroName: string;
  registeredBy: string;
  stampDuty: string;
  regFees: string;
  pdfs: {
    receipt:  { fileName: string; size: string };
    index2:   { fileName: string; size: string };
    esbtr:    { fileName: string; size: string };
  };
}

const REGISTERED_BUNDLES: RegistrationBundle[] = [
  {
    id: 'REG-2026-001',
    clientName: 'Suresh Kumar Gupta', crmId: 'CRM-10042', marsId: 'MARS-001',
    project: 'Skyline Heights', unit: 'A-1204', wing: 'A', floor: '12th', configuration: '2 BHK',
    agreementValue: '₹1,25,00,000', registeredOn: '14-Aug-2026',
    sroRef: 'SRO/TH/2026/1042', sroName: 'SRO Thane', registeredBy: 'Arjun Kapoor',
    stampDuty: '₹3,75,000', regFees: '₹30,000',
    pdfs: {
      receipt: { fileName: 'Receipt_SRO_TH_2026_1042.pdf',   size: '320 KB' },
      index2:  { fileName: 'Index2_SRO_TH_2026_1042.pdf',    size: '1.1 MB' },
      esbtr:   { fileName: 'ESBTR_SRO_TH_2026_1042.pdf',     size: '280 KB' },
    },
  },
  {
    id: 'REG-2026-004',
    clientName: 'Priya Arvind Joshi', crmId: 'CRM-10055', marsId: 'MARS-004',
    project: 'Skyline Heights', unit: 'C-304', wing: 'C', floor: '3rd', configuration: '1 BHK',
    agreementValue: '₹72,00,000', registeredOn: '12-Aug-2026',
    sroRef: 'SRO/TH/2026/0991', sroName: 'SRO Thane', registeredBy: 'Neha Sinha',
    stampDuty: '₹2,16,000', regFees: '₹30,000',
    pdfs: {
      receipt: { fileName: 'Receipt_SRO_TH_2026_0991.pdf',   size: '315 KB' },
      index2:  { fileName: 'Index2_SRO_TH_2026_0991.pdf',    size: '980 KB' },
      esbtr:   { fileName: 'ESBTR_SRO_TH_2026_0991.pdf',     size: '260 KB' },
    },
  },
];

export function RegisteredDocuments() {
  const [selected, setSelected] = useState<RegistrationBundle | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">2a</div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Successfully Registered Documents</h1>
          <p className="text-sm text-slate-500">Download Receipt, Index II and ESBTR for each completed registration</p>
        </div>
      </div>

      {/* Summary banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4 flex items-center gap-4">
        <span className="text-3xl">🎉</span>
        <div>
          <p className="text-sm font-bold text-emerald-800">{REGISTERED_BUNDLES.length} Registration{REGISTERED_BUNDLES.length !== 1 ? 's' : ''} Successfully Completed</p>
          <p className="text-xs text-emerald-600">All documents are available for download below. Click on a record to access PDFs.</p>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {REGISTERED_BUNDLES.map(bundle => (
          <Card key={bundle.id} className="overflow-hidden border-emerald-200 hover:shadow-md transition-all">
            {/* Card header */}
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-5 py-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold text-emerald-200 mb-0.5">{bundle.id}</p>
                  <h3 className="text-base font-bold text-white">{bundle.clientName}</h3>
                  <p className="text-xs text-emerald-200 mt-0.5">{bundle.crmId} · {bundle.marsId}</p>
                </div>
                <div className="bg-white/20 rounded-xl px-3 py-1.5 text-right">
                  <p className="text-[10px] text-emerald-100">Registered On</p>
                  <p className="text-xs font-bold text-white">{bundle.registeredOn}</p>
                </div>
              </div>
            </div>

            {/* Details grid */}
            <div className="px-5 py-4">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4">
                {[
                  { label: 'Project',       value: bundle.project },
                  { label: 'Unit',          value: `${bundle.unit} · ${bundle.configuration}` },
                  { label: 'SRO',           value: bundle.sroName },
                  { label: 'SRO Ref',       value: bundle.sroRef },
                  { label: 'Agreement Value', value: bundle.agreementValue },
                  { label: 'Stamp Duty',    value: bundle.stampDuty },
                  { label: 'Reg. Fees',     value: bundle.regFees },
                  { label: 'Registered By', value: bundle.registeredBy },
                ].map(f => (
                  <div key={f.label}>
                    <p className="text-[10px] text-slate-400">{f.label}</p>
                    <p className="text-xs font-semibold text-slate-800 truncate">{f.value}</p>
                  </div>
                ))}
              </div>

              {/* Quick download buttons */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
                <p className="text-xs font-semibold text-emerald-800 mb-3">📥 Download Documents</p>
                <div className="flex flex-col gap-2">
                  <button className="flex items-center justify-between px-3 py-2 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-all cursor-pointer group">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🧾</span>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-800">Registration Receipt</p>
                        <p className="text-[10px] text-slate-400">{bundle.pdfs.receipt.fileName} · {bundle.pdfs.receipt.size}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 group-hover:text-emerald-700">↓ PDF</span>
                  </button>
                  <button className="flex items-center justify-between px-3 py-2 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-all cursor-pointer group">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📋</span>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-800">Index II</p>
                        <p className="text-[10px] text-slate-400">{bundle.pdfs.index2.fileName} · {bundle.pdfs.index2.size}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 group-hover:text-emerald-700">↓ PDF</span>
                  </button>
                  <button className="flex items-center justify-between px-3 py-2 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-all cursor-pointer group">
                    <div className="flex items-center gap-2">
                      <span className="text-base">💰</span>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-800">ESBTR (Stamp Duty Receipt)</p>
                        <p className="text-[10px] text-slate-400">{bundle.pdfs.esbtr.fileName} · {bundle.pdfs.esbtr.size}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 group-hover:text-emerald-700">↓ PDF</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelected(bundle)}
                className="w-full py-2 text-xs font-semibold text-emerald-700 border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-all cursor-pointer"
              >
                View Full Details & All Downloads
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Full Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto">
            {/* Modal header */}
            <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-6 py-5 rounded-t-2xl flex items-start justify-between">
              <div>
                <p className="text-xs font-bold text-emerald-200 mb-1">Registration Certificate · {selected.id}</p>
                <h3 className="text-lg font-bold text-white">{selected.clientName}</h3>
                <p className="text-xs text-emerald-200 mt-0.5">{selected.project} · Unit {selected.unit}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-white/60 hover:text-white cursor-pointer text-2xl leading-none ml-4">×</button>
            </div>

            <div className="px-6 py-5 space-y-5">
              {/* Registration details */}
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Registration Details</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                  {[
                    { label: 'Registration ID',   value: selected.id },
                    { label: 'Registered On',     value: selected.registeredOn },
                    { label: 'SRO Name',          value: selected.sroName },
                    { label: 'SRO Reference No.', value: selected.sroRef },
                    { label: 'Registered By',     value: selected.registeredBy },
                    { label: 'Agreement Value',   value: selected.agreementValue },
                    { label: 'Stamp Duty Paid',   value: selected.stampDuty },
                    { label: 'Reg. Fees Paid',    value: selected.regFees },
                  ].map(f => (
                    <div key={f.label}>
                      <p className="text-[10px] text-slate-400">{f.label}</p>
                      <p className="text-xs font-semibold text-slate-800">{f.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Property Details</h4>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                  {[
                    { label: 'Project',        value: selected.project },
                    { label: 'Unit No.',       value: selected.unit },
                    { label: 'Wing',           value: selected.wing },
                    { label: 'Floor',          value: selected.floor },
                    { label: 'Configuration',  value: selected.configuration },
                    { label: 'CRM ID',         value: selected.crmId },
                    { label: 'MARS ID',        value: selected.marsId },
                  ].map(f => (
                    <div key={f.label}>
                      <p className="text-[10px] text-slate-400">{f.label}</p>
                      <p className="text-xs font-semibold text-slate-800">{f.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* PDF Downloads — the main feature */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">📥 Download Registration Documents</h4>
                <div className="space-y-3">
                  <PdfDownloadRow
                    icon="🧾"
                    label="Registration Receipt"
                    fileName={selected.pdfs.receipt.fileName}
                  />
                  <PdfDownloadRow
                    icon="📋"
                    label="Index II (Property Index)"
                    fileName={selected.pdfs.index2.fileName}
                  />
                  <PdfDownloadRow
                    icon="💰"
                    label="ESBTR — Electronic Stamp Duty Receipt"
                    fileName={selected.pdfs.esbtr.fileName}
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 flex gap-3">
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                  onClick={() => alert('Downloading all 3 documents as ZIP…')}
                >
                  ↓ Download All as ZIP
                </Button>
                <Button variant="secondary" className="flex-1 text-xs" onClick={() => setSelected(null)}>Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION 2b — PENDING DOCUMENTS
// ─────────────────────────────────────────────────────────────
export function PendingDocuments({ onNavigate }: { onNavigate: (p: CRMPage) => void }) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'rejected'>('all');
  const docs = PROJECT_DOCUMENTS.filter(d =>
    filter === 'all' ? ['pending', 'rejected'].includes(d.status) : d.status === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">2b</div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Pending Documents</h1>
          <p className="text-sm text-slate-500">Documents awaiting upload, verification or re-submission</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {([
          { v: 'all', label: 'All Pending', count: PROJECT_DOCUMENTS.filter(d => ['pending','rejected'].includes(d.status)).length },
          { v: 'pending', label: '⏳ Pending Upload', count: PROJECT_DOCUMENTS.filter(d => d.status === 'pending').length },
          { v: 'rejected', label: '❌ Rejected', count: PROJECT_DOCUMENTS.filter(d => d.status === 'rejected').length },
        ] as const).map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ${filter === f.v ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Doc ID','Client','Project','Unit','Document Type','File','Status','Remarks','Action'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {docs.map(doc => (
                <tr key={doc.id} className={`hover:bg-slate-50 ${doc.status === 'rejected' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">{doc.id}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">{doc.clientName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{doc.project}</td>
                  <td className="px-4 py-3 text-xs font-medium">{doc.unit}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{doc.docType}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-[120px] truncate">{doc.fileName || '—'}</td>
                  <td className="px-4 py-3"><DocStatusBadge status={doc.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-[160px]">
                    <span className="truncate block" title={doc.remarks}>{doc.remarks || '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="primary"
                      size="sm"
                      className={`whitespace-nowrap ${doc.status === 'rejected' ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`}
                      onClick={() => onNavigate('project_onboard')}
                    >
                      {doc.status === 'rejected' ? '🔄 Re-upload' : '📤 Upload'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {docs.length === 0 && (
          <div className="flex flex-col items-center py-14">
            <span className="text-5xl mb-3">🎉</span>
            <p className="text-sm font-semibold text-slate-600">No pending or rejected documents!</p>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SECTION 2c — SUBMITTED TO SRO
// ─────────────────────────────────────────────────────────────
export function SubmittedToSRO() {
  const docs = PROJECT_DOCUMENTS.filter(d => d.status === 'submitted_sro');
  const [detail, setDetail] = useState<ProjectDocument | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-1">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">2c</div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Submitted to SRO</h1>
          <p className="text-sm text-slate-500">Documents submitted to the Sub-Registrar Office — awaiting registration</p>
        </div>
      </div>

      {/* Pipeline tracker */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-800 mb-4">SRO Registration Pipeline</h3>
        <div className="flex items-start gap-0 overflow-x-auto pb-1">
          {[
            { label: 'Documents Ready',  count: PROJECT_DOCUMENTS.filter(d => d.uploadedOn).length, color: 'bg-blue-600',    done: true },
            { label: 'Submitted to SRO', count: docs.length,                                        color: 'bg-indigo-600',  done: true },
            { label: 'Under Processing', count: docs.length,                                        color: 'bg-amber-500',  done: false },
            { label: 'Registered',       count: PROJECT_DOCUMENTS.filter(d => d.status === 'registered').length, color: 'bg-emerald-600', done: true },
          ].map((stage, i, arr) => (
            <div key={stage.label} className="flex items-center flex-1 min-w-0">
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div className={`w-10 h-10 rounded-full ${stage.color} flex items-center justify-center text-white font-bold text-sm shadow`}>
                  {stage.done ? (i === 1 ? stage.count : '✓') : '…'}
                </div>
                <span className="text-[10px] font-medium text-slate-600 text-center leading-tight max-w-[72px]">{stage.label}</span>
              </div>
              {i < arr.length - 1 && <div className="flex-1 h-0.5 bg-slate-200 mx-2 mb-4 flex-shrink" />}
            </div>
          ))}
        </div>
      </Card>

      {/* Document cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {docs.map(doc => (
          <Card key={doc.id} className="p-5 border-indigo-200 hover:shadow-md transition-all">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🏛</div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900">{doc.docType}</h3>
                <p className="text-xs text-slate-500">{doc.clientName}</p>
                <p className="text-xs text-slate-400">{doc.project} · {doc.unit}</p>
              </div>
              <DocStatusBadge status={doc.status} />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-400">SRO Reference</p>
                <p className="text-xs font-bold text-indigo-700">{doc.sroRef}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-400">Submitted On</p>
                <p className="text-xs font-semibold text-slate-800">{doc.sroSubmittedOn}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-400">File</p>
                <p className="text-xs text-slate-600 truncate">{doc.fileName}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2.5">
                <p className="text-[10px] text-slate-400">File Size</p>
                <p className="text-xs font-medium text-slate-800">{doc.fileSize}</p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-3">
              <p className="text-xs font-semibold text-amber-700">⏳ Under SRO processing — expected 1–3 business days</p>
            </div>

            {doc.remarks && <p className="text-[10px] text-slate-400 mb-3 italic">"{doc.remarks}"</p>}

            <button
              onClick={() => setDetail(doc)}
              className="w-full py-2 text-xs font-semibold text-indigo-700 border border-indigo-300 rounded-lg hover:bg-indigo-50 cursor-pointer transition-all"
            >
              View Submission Details
            </button>
          </Card>
        ))}

        {docs.length === 0 && (
          <div className="col-span-2 flex flex-col items-center py-16 text-center">
            <span className="text-5xl mb-4">🏛</span>
            <p className="text-base font-semibold text-slate-600">No documents currently in SRO pipeline</p>
          </div>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">SRO Submission — {detail.docType}</h3>
              <button onClick={() => setDetail(null)} className="text-slate-400 text-xl cursor-pointer">×</button>
            </div>
            <div className="px-6 py-5 space-y-2.5">
              {[
                { label: 'SRO Reference No.', value: detail.sroRef },
                { label: 'Client',            value: detail.clientName },
                { label: 'CRM ID',            value: detail.crmId },
                { label: 'MARS ID',           value: detail.marsId },
                { label: 'Project',           value: detail.project },
                { label: 'Unit',              value: detail.unit },
                { label: 'Document Type',     value: detail.docType },
                { label: 'File Name',         value: detail.fileName },
                { label: 'File Size',         value: detail.fileSize },
                { label: 'Submitted On',      value: detail.sroSubmittedOn },
                { label: 'Processing Status', value: 'Under SRO Registration' },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs border-b border-slate-50 pb-1.5">
                  <span className="text-slate-400">{f.label}</span>
                  <span className="font-semibold text-slate-800 text-right max-w-[55%]">{f.value}</span>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-slate-200">
              <Button variant="secondary" onClick={() => setDetail(null)} className="w-full">Close</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// APPOINTMENTS
// ─────────────────────────────────────────────────────────────
export function CRMAppointments() {
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'confirmed' | 'completed'>('all');
  const filtered = CRM_APPOINTMENTS.filter(a => filter === 'all' || a.status === filter);
  const statusV: Record<CRMAppointment['status'], 'success' | 'primary' | 'warning' | 'danger' | 'gray'> = {
    confirmed: 'success', scheduled: 'primary', completed: 'gray', cancelled: 'danger', rescheduled: 'warning',
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Appointments"
        subtitle="Schedule and manage client registration appointments"
        actions={<Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setShowNew(true)}>+ Schedule Appointment</Button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Scheduled',  count: CRM_APPOINTMENTS.filter(a => a.status === 'scheduled').length,  color: 'bg-blue-50',    tc: 'text-blue-700' },
          { label: 'Confirmed',  count: CRM_APPOINTMENTS.filter(a => a.status === 'confirmed').length,  color: 'bg-emerald-50', tc: 'text-emerald-700' },
          { label: 'Completed',  count: CRM_APPOINTMENTS.filter(a => a.status === 'completed').length,  color: 'bg-slate-50',   tc: 'text-slate-600' },
          { label: 'Cancelled',  count: CRM_APPOINTMENTS.filter(a => a.status === 'cancelled').length,  color: 'bg-red-50',     tc: 'text-red-600' },
        ].map(s => (
          <Card key={s.label} className={`p-4 ${s.color}`}>
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.tc}`}>{s.count}</p>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        {(['all','scheduled','confirmed','completed'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-all ${filter === f ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(apt => (
          <Card key={apt.id} className="p-5 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">{apt.clientName}</h3>
                <p className="text-xs text-slate-500">{apt.crmId} · {apt.project} · {apt.unit}</p>
              </div>
              <Badge variant={statusV[apt.status]}>{apt.status}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {[
                { label: 'Type', value: apt.type },
                { label: 'Date & Time', value: `${apt.date} ${apt.time}` },
                { label: 'Venue', value: apt.venue },
                { label: 'Assigned To', value: apt.assignedTo },
              ].map(f => (
                <div key={f.label} className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-[10px] text-slate-400">{f.label}</p>
                  <p className="text-xs font-medium text-slate-800">{f.value}</p>
                </div>
              ))}
            </div>
            {apt.notes && <p className="text-[10px] text-slate-500 italic mb-3">"{apt.notes}"</p>}
            <div className="flex gap-2 pt-2 border-t border-slate-100">
              {apt.status === 'scheduled' && <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">Confirm</Button>}
              {apt.status === 'confirmed' && <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">Mark Complete</Button>}
              {!['cancelled','completed'].includes(apt.status) && <Button variant="secondary" size="sm">Reschedule</Button>}
              {!['cancelled','completed'].includes(apt.status) && <Button variant="danger" size="sm">Cancel</Button>}
            </div>
          </Card>
        ))}
      </div>

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">Schedule New Appointment</h3>
              <button onClick={() => setShowNew(false)} className="text-slate-400 text-xl cursor-pointer">×</button>
            </div>
            <div className="px-6 py-4 space-y-4">
              {['Client Name','CRM ID','Project','Unit Number','Assigned To','Venue'].map(f => (
                <div key={f}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">{f}</label>
                  <input className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Appointment Type</label>
                <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                  {['Document Verification','SRO Visit','Party Execution','Agreement Review','Registration','Other'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input type="date" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                  <input type="time" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea rows={2} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setShowNew(false)}>Schedule Appointment</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ADMIN — USER MANAGEMENT (project assign + role)
// ─────────────────────────────────────────────────────────────
export function UserManagement() {
  const [users, setUsers] = useState(CRM_PORTAL_USERS.map(u => ({ ...u, assignedProjects: [...u.assignedProjects] })));
  const [showAdd, setShowAdd] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', phone: '', role: 'crm_executive' as CRMPortalUser['role'], projects: [] as string[] });

  const toggleProject = (uid: string, proj: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id !== uid) return u;
      if (proj === 'All') return { ...u, assignedProjects: ['All'] };
      const cur = u.assignedProjects.filter(p => p !== 'All');
      const next = cur.includes(proj) ? cur.filter(p => p !== proj) : [...cur, proj];
      return { ...u, assignedProjects: next.length ? next : ['All'] };
    }));
  };

  const toggleActive = (uid: string) =>
    setUsers(prev => prev.map(u => u.id === uid ? { ...u, active: !u.active } : u));

  const saveUser = (uid: string) => {
    setSaved(uid);
    setTimeout(() => setSaved(null), 2000);
  };

  const ROLE_BADGE: Record<CRMPortalUser['role'], string> = {
    crm_admin: 'bg-rose-100 text-rose-700',
    crm_executive: 'bg-blue-100 text-blue-700',
    crm_viewer: 'bg-slate-100 text-slate-600',
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">👥</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">User Management</h1>
            <p className="text-sm text-slate-500">Assign projects and roles to CRM team members</p>
          </div>
        </div>
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 cursor-pointer shadow-sm transition-all">
          + Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total Users',   value: users.length,                               color: 'bg-slate-50 border-slate-200', tc: 'text-slate-700' },
          { label: 'Admins',        value: users.filter(u => u.role === 'crm_admin').length, color: 'bg-rose-50 border-rose-200', tc: 'text-rose-700' },
          { label: 'Executives',    value: users.filter(u => u.role === 'crm_executive').length, color: 'bg-blue-50 border-blue-200', tc: 'text-blue-700' },
          { label: 'Active',        value: users.filter(u => u.active).length,          color: 'bg-emerald-50 border-emerald-200', tc: 'text-emerald-700' },
        ].map(k => (
          <div key={k.label} className={`border rounded-xl p-4 ${k.color}`}>
            <p className={`text-2xl font-bold ${k.tc}`}>{k.value}</p>
            <p className="text-xs text-slate-500 mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* User table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">CRM Team Members</h3>
          <span className="text-xs text-slate-400">{users.length} users</span>
        </div>
        <div className="divide-y divide-slate-100">
          {users.map(u => (
            <div key={u.id} className={`px-5 py-4 ${!u.active ? 'opacity-60' : ''}`}>
              <div className="flex items-start gap-4 flex-wrap">
                {/* Avatar + info */}
                <div className="flex items-center gap-3 min-w-48">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0
                    ${u.role === 'crm_admin' ? 'bg-rose-600' : u.role === 'crm_executive' ? 'bg-teal-600' : 'bg-cyan-600'}`}>
                    {u.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                    <p className="text-[10px] text-slate-400">{u.email}</p>
                    <p className="text-[10px] text-slate-400">{u.phone}</p>
                  </div>
                </div>

                {/* Role selector */}
                <div className="flex-shrink-0">
                  <p className="text-[10px] text-slate-400 mb-1">Role</p>
                  {u.role === 'crm_admin' ? (
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${ROLE_BADGE[u.role]}`}>{CRM_ROLE_LABELS[u.role]}</span>
                  ) : (
                    <select
                      value={u.role}
                      onChange={e => setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role: e.target.value as CRMPortalUser['role'] } : x))}
                      className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                    >
                      <option value="crm_executive">CRM Executive</option>
                      <option value="crm_viewer">CRM Viewer</option>
                    </select>
                  )}
                </div>

                {/* Project assignment */}
                <div className="flex-1 min-w-64">
                  <p className="text-[10px] text-slate-400 mb-1.5">Assigned Projects</p>
                  {u.role === 'crm_admin' ? (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">All Projects (Admin)</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {['All', ...ALL_CRM_PROJECTS].map(proj => {
                        const active = u.assignedProjects.includes(proj) || (proj !== 'All' && u.assignedProjects.includes('All'));
                        const isAll = proj === 'All';
                        return (
                          <button key={proj} onClick={() => toggleProject(u.id, proj)}
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border cursor-pointer transition-all
                              ${active
                                ? isAll ? 'bg-slate-700 text-white border-slate-700' : 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                            {isAll ? '🌐 All' : proj.split(' ')[0]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Status + actions */}
                <div className="flex items-center gap-3 flex-shrink-0 ml-auto">
                  {u.role !== 'crm_admin' && (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <div onClick={() => toggleActive(u.id)}
                        className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer ${u.active ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${u.active ? 'left-4' : 'left-0.5'}`} />
                      </div>
                      <span className="text-xs text-slate-500">{u.active ? 'Active' : 'Inactive'}</span>
                    </label>
                  )}
                  {u.role !== 'crm_admin' && (
                    <button onClick={() => saveUser(u.id)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-all
                        ${saved === u.id ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-600 text-white hover:bg-rose-700'}`}>
                      {saved === u.id ? '✓ Saved' : 'Save'}
                    </button>
                  )}
                </div>
              </div>

              {/* Project doc stats per user */}
              {u.role !== 'crm_admin' && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-[10px] text-slate-400 mb-2">Document Activity</p>
                  <div className="flex gap-4 flex-wrap">
                    {['registered', 'pending', 'submitted_sro', 'rejected'].map(status => {
                      const count = PROJECT_DOCUMENTS.filter(d => d.assignedTo === u.name && d.status === status).length;
                      const styles: Record<string, string> = {
                        registered: 'text-emerald-700 bg-emerald-50', pending: 'text-amber-700 bg-amber-50',
                        submitted_sro: 'text-blue-700 bg-blue-50', rejected: 'text-red-600 bg-red-50',
                      };
                      const labels: Record<string, string> = { registered: 'Registered', pending: 'Pending', submitted_sro: 'At SRO', rejected: 'Rejected' };
                      return (
                        <div key={status} className={`flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg ${styles[status]}`}>
                          <span className="text-base leading-none font-bold">{count}</span>
                          <span className="font-normal">{labels[status]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Add User Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Add New CRM User</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer text-2xl leading-none">×</button>
            </div>
            <div className="px-6 py-5 space-y-4">
              {[
                { label: 'Full Name', key: 'name', type: 'text', placeholder: 'e.g. Ankita Sharma' },
                { label: 'Email Address', key: 'email', type: 'email', placeholder: 'ankita@buildercrm.com' },
                { label: 'Phone Number', key: 'phone', type: 'text', placeholder: '98XXXXXXXX' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{f.label}</label>
                  <input type={f.type} placeholder={f.placeholder}
                    value={(newUser as unknown as Record<string, string>)[f.key]}
                    onChange={e => setNewUser(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value as CRMPortalUser['role'] }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500">
                  <option value="crm_executive">CRM Executive</option>
                  <option value="crm_viewer">CRM Viewer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Assign Projects</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_CRM_PROJECTS.map(proj => (
                    <button key={proj} onClick={() => setNewUser(p => ({
                      ...p, projects: p.projects.includes(proj) ? p.projects.filter(x => x !== proj) : [...p.projects, proj]
                    }))}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer transition-all
                        ${newUser.projects.includes(proj) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                      {proj}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <button onClick={() => setShowAdd(false)} className="flex-1 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button onClick={() => {
                setUsers(p => [...p, {
                  id: `CU${String(p.length + 1).padStart(3, '0')}`, ...newUser,
                  password: 'crm123', avatar: newUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
                  assignedProjects: newUser.projects.length ? newUser.projects : ['All'],
                  active: true, joinedOn: '22-Aug-2026',
                }]);
                setNewUser({ name: '', email: '', phone: '', role: 'crm_executive', projects: [] });
                setShowAdd(false);
              }}
                className="flex-1 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer transition-all">
                Create User
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ADMIN — ROLE MANAGEMENT
// ─────────────────────────────────────────────────────────────
export function RoleManagement() {
  const [roles, setRoles] = useState<CRMRoleDefinition[]>(CRM_ROLE_DEFINITIONS.map(r => ({ ...r, permissions: { ...r.permissions } })));
  const [editing, setEditing] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newRole, setNewRole] = useState({ name: '', roleKey: 'crm_executive' as CRMPortalUser['role'], color: 'bg-blue-100 text-blue-700', permissions: Object.fromEntries(CRM_PERMISSIONS.map(p => [p.key, false])) });
  const [saved, setSaved] = useState<string | null>(null);

  const permGroups = Array.from(new Set(CRM_PERMISSIONS.map(p => p.group)));

  const saveRole = (id: string) => {
    setSaved(id);
    setEditing(null);
    setTimeout(() => setSaved(null), 2000);
  };

  const COLOR_OPTIONS = [
    { label: 'Rose',    value: 'bg-rose-100 text-rose-700' },
    { label: 'Blue',    value: 'bg-blue-100 text-blue-700' },
    { label: 'Emerald', value: 'bg-emerald-100 text-emerald-700' },
    { label: 'Amber',   value: 'bg-amber-100 text-amber-700' },
    { label: 'Purple',  value: 'bg-purple-100 text-purple-700' },
    { label: 'Slate',   value: 'bg-slate-100 text-slate-700' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">🔑</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Role Management</h1>
            <p className="text-sm text-slate-500">Create and configure role permissions for CRM team</p>
          </div>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 cursor-pointer shadow-sm transition-all">
          + Create Role
        </button>
      </div>

      {/* Role cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {roles.map(role => {
          const isEditing = editing === role.id;
          const permsEnabled = Object.values(role.permissions).filter(Boolean).length;
          const permsTotal = CRM_PERMISSIONS.length;
          const userCount = CRM_PORTAL_USERS.filter(u => u.role === role.roleKey).length;

          return (
            <Card key={role.id} className="overflow-hidden">
              {/* Card header */}
              <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between gap-2">
                <div>
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${role.color}`}>{role.name}</span>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-[10px] text-slate-500">👤 {userCount} user{userCount !== 1 ? 's' : ''}</span>
                    <span className="text-[10px] text-slate-500">🔓 {permsEnabled}/{permsTotal} permissions</span>
                  </div>
                </div>
                {role.roleKey !== 'crm_admin' && (
                  <button onClick={() => setEditing(isEditing ? null : role.id)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer transition-all flex-shrink-0
                      ${isEditing ? 'bg-slate-100 border-slate-300 text-slate-600' : 'border-rose-200 text-rose-600 hover:bg-rose-50'}`}>
                    {isEditing ? 'Cancel' : '✏️ Edit'}
                  </button>
                )}
              </div>

              {/* Permission list */}
              <div className="px-5 py-4 space-y-3">
                {permGroups.map(group => (
                  <div key={group}>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">{group}</p>
                    <div className="space-y-1">
                      {CRM_PERMISSIONS.filter(p => p.group === group).map(perm => {
                        const enabled = role.permissions[perm.key] ?? false;
                        return (
                          <div key={perm.key} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-600">{perm.label}</span>
                            {isEditing ? (
                              <div
                                onClick={() => setRoles(prev => prev.map(r =>
                                  r.id === role.id ? { ...r, permissions: { ...r.permissions, [perm.key]: !r.permissions[perm.key] } } : r
                                ))}
                                className={`w-8 h-4 rounded-full relative transition-colors cursor-pointer flex-shrink-0 ${enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                                <span className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-all ${enabled ? 'left-4' : 'left-0.5'}`} />
                              </div>
                            ) : (
                              <span className={`text-[10px] font-semibold flex-shrink-0 ${enabled ? 'text-emerald-600' : 'text-slate-300'}`}>
                                {enabled ? '✓' : '✕'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">Created {role.createdOn} by {role.createdBy}</span>
                {isEditing && (
                  <button onClick={() => saveRole(role.id)}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer transition-all">
                    Save Role
                  </button>
                )}
                {saved === role.id && !isEditing && (
                  <span className="text-xs font-semibold text-emerald-600">✓ Saved</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create Role Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Create New Role</h3>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer text-2xl leading-none">×</button>
            </div>
            <div className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role Name</label>
                <input placeholder="e.g. CRM Coordinator"
                  value={newRole.name} onChange={e => setNewRole(p => ({ ...p, name: e.target.value }))}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Badge Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map(c => (
                    <button key={c.value} onClick={() => setNewRole(p => ({ ...p, color: c.value }))}
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${c.value} border-2 cursor-pointer transition-all
                        ${newRole.color === c.value ? 'border-slate-600 scale-105' : 'border-transparent'}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-3">Permissions</label>
                <div className="space-y-4">
                  {permGroups.map(group => (
                    <div key={group}>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{group}</p>
                      <div className="space-y-2">
                        {CRM_PERMISSIONS.filter(p => p.group === group).map(perm => (
                          <div key={perm.key} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-600">{perm.label}</span>
                            <div
                              onClick={() => setNewRole(p => ({ ...p, permissions: { ...p.permissions, [perm.key]: !p.permissions[perm.key] } }))}
                              className={`w-9 h-5 rounded-full relative transition-colors cursor-pointer flex-shrink-0 ${newRole.permissions[perm.key] ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${newRole.permissions[perm.key] ? 'left-4' : 'left-0.5'}`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex gap-3">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2 text-sm font-semibold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">Cancel</button>
              <button onClick={() => {
                setRoles(p => [...p, {
                  id: `ROLE-${String(p.length + 1).padStart(3, '0')}`,
                  name: newRole.name || 'New Role', roleKey: newRole.roleKey, color: newRole.color,
                  permissions: { ...newRole.permissions }, createdBy: 'Arjun Kapoor', createdOn: '22-Aug-2026',
                }]);
                setShowCreate(false);
                setNewRole({ name: '', roleKey: 'crm_executive', color: 'bg-blue-100 text-blue-700', permissions: Object.fromEntries(CRM_PERMISSIONS.map(p => [p.key, false])) });
              }}
                className="flex-1 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer transition-all">
                Create Role
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
