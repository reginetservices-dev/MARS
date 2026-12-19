export interface CRMPortalUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'crm_admin' | 'crm_executive' | 'crm_viewer';
  avatar: string;
  assignedProjects: string[];  // array of project names; ['All'] means all projects
  active: boolean;
  phone?: string;
  joinedOn?: string;
}

// ── Kept for backwards compat (sidebar uses user.assignedProjects[0] label)
export const CRM_ROLE_LABELS: Record<CRMPortalUser['role'], string> = {
  crm_admin: 'CRM Admin',
  crm_executive: 'CRM Executive',
  crm_viewer: 'CRM Viewer',
};

// ── Role permission definitions
export interface CRMRoleDefinition {
  id: string;
  name: string;
  roleKey: CRMPortalUser['role'];
  color: string;
  permissions: Record<string, boolean>;
  createdBy: string;
  createdOn: string;
}

export const CRM_PERMISSIONS = [
  { key: 'project_onboard',    label: 'Project Onboard Details',   group: 'Projects' },
  { key: 'upload_documents',   label: 'Upload Documents',           group: 'Projects' },
  { key: 'view_registered',    label: 'View Registered Docs',       group: 'Documents' },
  { key: 'view_pending',       label: 'View Pending Docs',          group: 'Documents' },
  { key: 'view_sro',           label: 'View SRO Submitted',         group: 'Documents' },
  { key: 'client_data_entry',  label: 'Client Data Entry',          group: 'Clients' },
  { key: 'send_to_mars',       label: 'Send to MARS Team',          group: 'Clients' },
  { key: 'crm_review',         label: 'CRM Document Review',        group: 'Clients' },
  { key: 'crm_approve',        label: 'CRM Approval',               group: 'Clients' },
  { key: 'appointments',       label: 'Appointments',               group: 'Operations' },
  { key: 'user_management',    label: 'User Management',            group: 'Admin' },
  { key: 'role_management',    label: 'Role Management',            group: 'Admin' },
  { key: 'view_all_projects',  label: 'View All Projects',          group: 'Admin' },
  { key: 'reports',            label: 'Reports & Analytics',        group: 'Admin' },
] as const;

export type CRMPermissionKey = typeof CRM_PERMISSIONS[number]['key'];

export const CRM_ROLE_DEFINITIONS: CRMRoleDefinition[] = [
  {
    id: 'ROLE-001', name: 'CRM Admin', roleKey: 'crm_admin', color: 'bg-rose-100 text-rose-700',
    createdBy: 'System', createdOn: '01-Jan-2026',
    permissions: {
      project_onboard: true, upload_documents: true,
      view_registered: true, view_pending: true, view_sro: true,
      client_data_entry: true, send_to_mars: true, crm_review: true, crm_approve: true,
      appointments: true, user_management: true, role_management: true,
      view_all_projects: true, reports: true,
    },
  },
  {
    id: 'ROLE-002', name: 'CRM Executive', roleKey: 'crm_executive', color: 'bg-blue-100 text-blue-700',
    createdBy: 'Arjun Kapoor', createdOn: '15-Jan-2026',
    permissions: {
      project_onboard: true, upload_documents: true,
      view_registered: true, view_pending: true, view_sro: true,
      client_data_entry: true, send_to_mars: true, crm_review: true, crm_approve: false,
      appointments: true, user_management: false, role_management: false,
      view_all_projects: false, reports: false,
    },
  },
  {
    id: 'ROLE-003', name: 'CRM Viewer', roleKey: 'crm_viewer', color: 'bg-slate-100 text-slate-700',
    createdBy: 'Arjun Kapoor', createdOn: '15-Jan-2026',
    permissions: {
      project_onboard: false, upload_documents: false,
      view_registered: true, view_pending: true, view_sro: true,
      client_data_entry: false, send_to_mars: false, crm_review: false, crm_approve: false,
      appointments: true, user_management: false, role_management: false,
      view_all_projects: false, reports: false,
    },
  },
];

// ── Users — expanded with more executives per project
export const CRM_PORTAL_USERS: CRMPortalUser[] = [
  {
    id: 'CU001', name: 'Arjun Kapoor', email: 'arjun@buildercrm.com', password: 'crm123',
    role: 'crm_admin', avatar: 'AK', assignedProjects: ['All'], active: true,
    phone: '9821001001', joinedOn: '01-Jan-2026',
  },
  {
    id: 'CU002', name: 'Neha Sinha', email: 'neha@buildercrm.com', password: 'crm123',
    role: 'crm_executive', avatar: 'NS', assignedProjects: ['Skyline Heights'], active: true,
    phone: '9821001002', joinedOn: '15-Jan-2026',
  },
  {
    id: 'CU003', name: 'Vivek Sharma', email: 'vivek@buildercrm.com', password: 'crm123',
    role: 'crm_viewer', avatar: 'VS', assignedProjects: ['Green Valley'], active: true,
    phone: '9821001003', joinedOn: '20-Jan-2026',
  },
  {
    id: 'CU004', name: 'Priya Menon', email: 'priya@buildercrm.com', password: 'crm123',
    role: 'crm_executive', avatar: 'PM', assignedProjects: ['Green Valley', 'Marina Cove'], active: true,
    phone: '9821001004', joinedOn: '01-Feb-2026',
  },
  {
    id: 'CU005', name: 'Rahul Desai', email: 'rahul@buildercrm.com', password: 'crm123',
    role: 'crm_executive', avatar: 'RD', assignedProjects: ['Marina Cove'], active: true,
    phone: '9821001005', joinedOn: '15-Feb-2026',
  },
  {
    id: 'CU006', name: 'Sunita Rao', email: 'sunita@buildercrm.com', password: 'crm123',
    role: 'crm_viewer', avatar: 'SR', assignedProjects: ['Skyline Heights', 'Green Valley'], active: false,
    phone: '9821001006', joinedOn: '01-Mar-2026',
  },
];

export const ALL_CRM_PROJECTS = ['Skyline Heights', 'Green Valley', 'Marina Cove'];

export type DocStatus = 'registered' | 'pending' | 'submitted_sro' | 'rejected' | 'draft';

export interface ProjectDocument {
  id: string;
  clientName: string;
  crmId: string;
  marsId: string;
  project: string;
  unit: string;
  docType: string;
  fileName: string;
  fileSize: string;
  uploadedBy: string;
  uploadedOn: string;
  status: DocStatus;
  assignedTo?: string;
  sroRef?: string;
  sroSubmittedOn?: string;
  registeredOn?: string;
  remarks?: string;
  downloadable: boolean;
}

export const PROJECT_DOCUMENTS: ProjectDocument[] = [
  // ── Skyline Heights — Registered
  {
    id: 'DOC-001', clientName: 'Suresh Kumar Gupta', crmId: 'CRM-10042', marsId: 'MARS-001',
    project: 'Skyline Heights', unit: 'A-1204', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_A1204_Gupta.pdf', fileSize: '2.4 MB',
    uploadedBy: 'Neha Sinha', uploadedOn: '10-Aug-2026', status: 'registered', assignedTo: 'Neha Sinha',
    sroRef: 'SRO/TH/2026/1042', sroSubmittedOn: '12-Aug-2026', registeredOn: '14-Aug-2026',
    remarks: 'Registration completed at SRO Thane.', downloadable: true,
  },
  {
    id: 'DOC-002', clientName: 'Suresh Kumar Gupta', crmId: 'CRM-10042', marsId: 'MARS-001',
    project: 'Skyline Heights', unit: 'A-1204', docType: 'Index II',
    fileName: 'IndexII_A1204_Gupta.pdf', fileSize: '1.1 MB',
    uploadedBy: 'Neha Sinha', uploadedOn: '14-Aug-2026', status: 'registered', assignedTo: 'Neha Sinha',
    sroRef: 'SRO/TH/2026/1042', sroSubmittedOn: '14-Aug-2026', registeredOn: '14-Aug-2026',
    remarks: 'Index II received from SRO.', downloadable: true,
  },
  {
    id: 'DOC-009', clientName: 'Meena Ravi Kumar', crmId: 'CRM-10104', marsId: 'MARS-006',
    project: 'Skyline Heights', unit: 'F-803', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_F803_Kumar.pdf', fileSize: '2.2 MB',
    uploadedBy: 'Neha Sinha', uploadedOn: '08-Aug-2026', status: 'registered', assignedTo: 'Neha Sinha',
    sroRef: 'SRO/TH/2026/0988', sroSubmittedOn: '09-Aug-2026', registeredOn: '11-Aug-2026',
    remarks: 'Registered successfully.', downloadable: true,
  },
  // ── Skyline Heights — Submitted to SRO
  {
    id: 'DOC-010', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', marsId: 'MARS-005',
    project: 'Skyline Heights', unit: 'E-601', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_E601_Rajput.pdf', fileSize: '2.0 MB',
    uploadedBy: 'Neha Sinha', uploadedOn: '13-Aug-2026', status: 'submitted_sro', assignedTo: 'Neha Sinha',
    sroRef: 'SRO/TH/2026/1101', sroSubmittedOn: '14-Aug-2026',
    remarks: 'Submitted. Awaiting SRO registration.', downloadable: false,
  },
  // ── Skyline Heights — Pending
  {
    id: 'DOC-005', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', marsId: 'MARS-003',
    project: 'Skyline Heights', unit: 'B-1803', docType: 'Sale Agreement',
    fileName: '', fileSize: '',
    uploadedBy: '', uploadedOn: '', status: 'pending', assignedTo: 'Neha Sinha',
    remarks: 'Awaiting client document submission.', downloadable: false,
  },
  {
    id: 'DOC-006', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', marsId: 'MARS-003',
    project: 'Skyline Heights', unit: 'B-1803', docType: 'Payment Receipt',
    fileName: 'PaymentReceipt_B1803_Rajput.pdf', fileSize: '320 KB',
    uploadedBy: 'Neha Sinha', uploadedOn: '13-Aug-2026', status: 'pending', assignedTo: 'Neha Sinha',
    remarks: 'Payment receipt uploaded. Waiting for agreement.', downloadable: false,
  },
  // ── Skyline Heights — Rejected
  {
    id: 'DOC-008', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', marsId: 'MARS-003',
    project: 'Skyline Heights', unit: 'B-1803', docType: 'Allotment Letter',
    fileName: 'AllotmentLetter_B1803_v1.pdf', fileSize: '750 KB',
    uploadedBy: 'Neha Sinha', uploadedOn: '10-Aug-2026', status: 'rejected', assignedTo: 'Neha Sinha',
    remarks: 'Rejected: signature mismatch. Re-upload required.', downloadable: false,
  },

  // ── Green Valley — Submitted to SRO
  {
    id: 'DOC-003', clientName: 'Meera Ramesh Nair', crmId: 'CRM-10067', marsId: 'MARS-002',
    project: 'Green Valley', unit: 'B-802', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_B802_Nair.pdf', fileSize: '2.1 MB',
    uploadedBy: 'Priya Menon', uploadedOn: '12-Aug-2026', status: 'submitted_sro', assignedTo: 'Priya Menon',
    sroRef: 'SRO/PN/2026/0892', sroSubmittedOn: '13-Aug-2026',
    remarks: 'Submitted to SRO Pune. Awaiting registration.', downloadable: false,
  },
  {
    id: 'DOC-004', clientName: 'Meera Ramesh Nair', crmId: 'CRM-10067', marsId: 'MARS-002',
    project: 'Green Valley', unit: 'B-802', docType: 'Power of Attorney',
    fileName: 'POA_B802_Nair.pdf', fileSize: '890 KB',
    uploadedBy: 'Priya Menon', uploadedOn: '12-Aug-2026', status: 'submitted_sro', assignedTo: 'Priya Menon',
    sroRef: 'SRO/PN/2026/0892', sroSubmittedOn: '13-Aug-2026',
    remarks: 'Submitted along with Sale Agreement.', downloadable: false,
  },
  // ── Green Valley — Registered
  {
    id: 'DOC-011', clientName: 'Ramesh Tukaram Patil', crmId: 'CRM-10078', marsId: 'MARS-007',
    project: 'Green Valley', unit: 'B-502', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_B502_Patil.pdf', fileSize: '2.3 MB',
    uploadedBy: 'Priya Menon', uploadedOn: '05-Aug-2026', status: 'registered', assignedTo: 'Priya Menon',
    sroRef: 'SRO/PN/2026/0800', sroSubmittedOn: '06-Aug-2026', registeredOn: '08-Aug-2026',
    remarks: 'Registered at SRO Pune.', downloadable: true,
  },
  // ── Green Valley — Pending
  {
    id: 'DOC-007', clientName: 'Meera Ramesh Nair', crmId: 'CRM-10067', marsId: 'MARS-002',
    project: 'Green Valley', unit: 'B-802', docType: 'Aadhaar Card',
    fileName: 'Aadhaar_Nair.pdf', fileSize: '1.2 MB',
    uploadedBy: 'Priya Menon', uploadedOn: '11-Aug-2026', status: 'pending', assignedTo: 'Priya Menon',
    remarks: 'Aadhaar uploaded. Verification pending.', downloadable: false,
  },
  {
    id: 'DOC-012', clientName: 'Kavita Dinesh Shah', crmId: 'CRM-10089', marsId: 'MARS-008',
    project: 'Green Valley', unit: 'D-1101', docType: 'Sale Agreement',
    fileName: '', fileSize: '',
    uploadedBy: '', uploadedOn: '', status: 'pending', assignedTo: 'Priya Menon',
    remarks: 'Awaiting client document.', downloadable: false,
  },

  // ── Marina Cove — Registered
  {
    id: 'DOC-013', clientName: 'Rohit Sunil Jain', crmId: 'CRM-10115', marsId: 'MARS-009',
    project: 'Marina Cove', unit: 'M-201', docType: 'Sale Agreement',
    fileName: 'SaleAgreement_M201_Jain.pdf', fileSize: '2.6 MB',
    uploadedBy: 'Rahul Desai', uploadedOn: '01-Aug-2026', status: 'registered', assignedTo: 'Rahul Desai',
    sroRef: 'SRO/MU/2026/2201', sroSubmittedOn: '02-Aug-2026', registeredOn: '04-Aug-2026',
    remarks: 'Registered at SRO Bandra.', downloadable: true,
  },
  // ── Marina Cove — Submitted to SRO
  {
    id: 'DOC-014', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', marsId: 'MARS-005',
    project: 'Marina Cove', unit: 'E-601', docType: 'Index II',
    fileName: 'IndexII_E601_Rajput.pdf', fileSize: '1.0 MB',
    uploadedBy: 'Rahul Desai', uploadedOn: '14-Aug-2026', status: 'submitted_sro', assignedTo: 'Rahul Desai',
    sroRef: 'SRO/MU/2026/2309', sroSubmittedOn: '14-Aug-2026',
    remarks: 'Awaiting SRO registration.', downloadable: false,
  },
  // ── Marina Cove — Pending
  {
    id: 'DOC-015', clientName: 'Priya Arvind Joshi', crmId: 'CRM-10056', marsId: 'MARS-010',
    project: 'Marina Cove', unit: 'C-304', docType: 'Sale Agreement',
    fileName: '', fileSize: '',
    uploadedBy: '', uploadedOn: '', status: 'pending', assignedTo: 'Rahul Desai',
    remarks: 'Awaiting document submission.', downloadable: false,
  },
];

export interface CRMAppointment {
  id: string;
  clientName: string;
  crmId: string;
  project: string;
  unit: string;
  type: 'Document Verification' | 'SRO Visit' | 'Party Execution' | 'Agreement Review' | 'Registration' | 'Other';
  date: string;
  time: string;
  venue: string;
  assignedTo: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  notes: string;
}

export const CRM_APPOINTMENTS: CRMAppointment[] = [
  { id: 'CAPT-001', clientName: 'Suresh Kumar Gupta', crmId: 'CRM-10042', project: 'Skyline Heights', unit: 'A-1204', type: 'Registration', date: '15-Aug-2026', time: '10:00 AM', venue: 'SRO Office, Thane', assignedTo: 'Neha Sinha', status: 'confirmed', notes: 'All documents ready. Client confirmed attendance.' },
  { id: 'CAPT-002', clientName: 'Meera Ramesh Nair', crmId: 'CRM-10067', project: 'Green Valley', unit: 'B-802', type: 'Document Verification', date: '14-Aug-2026', time: '02:00 PM', venue: 'MARS Office, Mumbai', assignedTo: 'Priya Menon', status: 'scheduled', notes: 'Aadhaar verification pending at office.' },
  { id: 'CAPT-003', clientName: 'Suresh Kumar Gupta', crmId: 'CRM-10042', project: 'Skyline Heights', unit: 'A-1204', type: 'Party Execution', date: '12-Aug-2026', time: '11:00 AM', venue: 'SRO Office, Thane', assignedTo: 'Neha Sinha', status: 'completed', notes: 'Party execution done. Registration completed.' },
  { id: 'CAPT-004', clientName: 'Ajay Singh Rajput', crmId: 'CRM-10091', project: 'Skyline Heights', unit: 'B-1803', type: 'Agreement Review', date: '18-Aug-2026', time: '03:30 PM', venue: 'MARS Office, Mumbai', assignedTo: 'Neha Sinha', status: 'scheduled', notes: 'Draft agreement to be reviewed by client.' },
];

export interface ProjectDraft {
  id: string;
  name: string;
  developer: string;
  reraNumber: string;
  location: string;
  type: string;
  totalUnits: number;
  status: 'draft' | 'review' | 'approved' | 'live';
  createdBy: string;
  createdOn: string;
  lastModified: string;
  completionPct: number;
  documents: { name: string; status: 'uploaded' | 'pending' }[];
}

export const PROJECT_DRAFTS: ProjectDraft[] = [
  {
    id: 'PRJD-001', name: 'Marina Cove', developer: 'Prestige Group', reraNumber: 'P51900059812',
    location: 'Bandra West, Mumbai', type: 'Luxury Residential', totalUnits: 96,
    status: 'review', createdBy: 'Arjun Kapoor', createdOn: '01-Aug-2026', lastModified: '13-Aug-2026',
    completionPct: 75,
    documents: [
      { name: 'RERA Certificate', status: 'uploaded' },
      { name: 'Project Layout', status: 'uploaded' },
      { name: 'Master Annexure', status: 'pending' },
      { name: 'Rate Card', status: 'uploaded' },
      { name: 'Field Mapping Excel', status: 'pending' },
    ],
  },
  {
    id: 'PRJD-002', name: 'Sunrise Park', developer: 'Shapoorji Pallonji', reraNumber: '',
    location: 'Navi Mumbai', type: 'Residential', totalUnits: 320,
    status: 'draft', createdBy: 'Neha Sinha', createdOn: '10-Aug-2026', lastModified: '10-Aug-2026',
    completionPct: 30,
    documents: [
      { name: 'RERA Certificate', status: 'pending' },
      { name: 'Project Layout', status: 'uploaded' },
      { name: 'Master Annexure', status: 'pending' },
      { name: 'Rate Card', status: 'pending' },
      { name: 'Field Mapping Excel', status: 'pending' },
    ],
  },
];
