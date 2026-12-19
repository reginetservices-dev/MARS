export type Role = 'super_admin' | 'admin' | 'project_manager' | 'project_coordinator' | 'team_user' | 'accountant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  project?: string;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  userName: string;
  role: string;
  date: string;
  checkIn: string | null;
  checkInIp: string | null;
  checkOut: string | null;
  checkOutIp: string | null;
  workingHours: string | null;
  status: 'checked_in' | 'checked_out' | 'incomplete' | 'not_checked_in';
}

export interface CRMClient {
  crmId: string;
  name: string;
  firstName: string;
  middleName: string;
  lastName: string;
  mobile: string;
  email: string;
  pan: string;
  aadhaar: string;
  dob: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  bookingId: string;
  bookingDate: string;
  bookingStatus: string;
  agreementValue: string;
  bookingAmount: string;
  paymentStatus: string;
  project: string;
  developer: string;
  building: string;
  wing: string;
  floor: string;
  unit: string;
  configuration: string;
  carpetArea: string;
  saleableArea: string;
}

export interface MARSClient {
  marsId: string;
  crmId: string;
  name: string;
  mobile: string;
  email: string;
  pan: string;
  project: string;
  unit: string;
  agreementValue: string;
  status: string;
  syncStatus: string;
  lastSync: string;
}

export interface Registration {
  id: string;
  clientName: string;
  marsClientId: string;
  project: string;
  unit: string;
  agreementValue: string;
  regCharges: string;
  dhcCharges: string;
  totalAmount: string;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'reconciled';
  regStatus: 'draft' | 'documents_pending' | 'payment_pending' | 'appointment_scheduled' | 'completed';
  date: string;
}

export interface Project {
  id: string;
  name: string;
  developer: string;
  reraNumber: string;
  location: string;
  type: string;
  launchDate: string;
  completionDate: string;
  status: 'active' | 'upcoming' | 'completed';
  totalUnits: number;
  registeredUnits: number;
  crmConnected: boolean;
}

export interface Appointment {
  id: string;
  clientName: string;
  project: string;
  unit: string;
  type: string;
  date: string;
  startTime: string;
  endTime: string;
  assignedTo: string;
  status: 'scheduled' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled';
  location: string;
}

export const MOCK_USERS: User[] = [
  { id: 'U001', name: 'Vikram Mehta', email: 'vikram@mars.com', role: 'super_admin', avatar: 'VM' },
  { id: 'U002', name: 'Priya Sharma', email: 'priya@mars.com', role: 'admin', avatar: 'PS' },
  { id: 'U003', name: 'Rohit Verma', email: 'rohit@mars.com', role: 'project_manager', avatar: 'RV', project: 'Skyline Heights' },
  { id: 'U004', name: 'Anita Patel', email: 'anita@mars.com', role: 'project_coordinator', avatar: 'AP', project: 'Skyline Heights' },
  { id: 'U005', name: 'Rahul Desai', email: 'rahul@mars.com', role: 'team_user', avatar: 'RD' },
  { id: 'U006', name: 'Sunita Joshi', email: 'sunita@mars.com', role: 'accountant', avatar: 'SJ' },
];

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  project_manager: 'Project Manager',
  project_coordinator: 'Project Coordinator',
  team_user: 'Team User',
  accountant: 'Accountant',
};

export const MOCK_PROJECTS: Project[] = [
  { id: 'P001', name: 'Skyline Heights', developer: 'Lodha Group', reraNumber: 'P51900047271', location: 'Thane West', type: 'Residential', launchDate: '2024-01-15', completionDate: '2026-12-31', status: 'active', totalUnits: 240, registeredUnits: 87, crmConnected: true },
  { id: 'P002', name: 'Green Valley', developer: 'Godrej Properties', reraNumber: 'P51900038421', location: 'Pune', type: 'Residential', launchDate: '2024-06-01', completionDate: '2027-06-30', status: 'active', totalUnits: 180, registeredUnits: 42, crmConnected: true },
  { id: 'P003', name: 'Marina Cove', developer: 'Prestige Group', reraNumber: 'P51900059812', location: 'Mumbai', type: 'Luxury', launchDate: '2025-01-01', completionDate: '2028-01-31', status: 'upcoming', totalUnits: 96, registeredUnits: 0, crmConnected: false },
];

export const MOCK_CRM_CLIENTS: CRMClient[] = [
  {
    crmId: 'CRM-10042', name: 'Suresh Kumar Gupta', firstName: 'Suresh', middleName: 'Kumar', lastName: 'Gupta',
    mobile: '9876543210', email: 'suresh.gupta@gmail.com', pan: 'ABCPG1234D', aadhaar: '1234 5678 9012',
    dob: '1985-03-14', address: '42, Shivaji Nagar, Sector 7', city: 'Mumbai', state: 'Maharashtra', pincode: '400001',
    bookingId: 'BKG-78421', bookingDate: '2025-08-10', bookingStatus: 'Confirmed',
    agreementValue: '₹1,25,00,000', bookingAmount: '₹12,50,000', paymentStatus: 'Booking Paid',
    project: 'Skyline Heights', developer: 'Lodha Group', building: 'Tower A', wing: 'A', floor: '12', unit: 'A-1204', configuration: '2 BHK', carpetArea: '754 sq.ft', saleableArea: '920 sq.ft'
  },
  {
    crmId: 'CRM-10067', name: 'Meera Ramesh Nair', firstName: 'Meera', middleName: 'Ramesh', lastName: 'Nair',
    mobile: '9123456789', email: 'meera.nair@outlook.com', pan: 'BFQPN5678H', aadhaar: '9876 5432 1098',
    dob: '1990-07-22', address: '15, Palm Grove, Andheri East', city: 'Mumbai', state: 'Maharashtra', pincode: '400069',
    bookingId: 'BKG-78503', bookingDate: '2025-09-01', bookingStatus: 'Confirmed',
    agreementValue: '₹85,00,000', bookingAmount: '₹8,50,000', paymentStatus: 'Booking Paid',
    project: 'Green Valley', developer: 'Godrej Properties', building: 'Block B', wing: 'B', floor: '8', unit: 'B-802', configuration: '1 BHK', carpetArea: '520 sq.ft', saleableArea: '640 sq.ft'
  },
  {
    crmId: 'CRM-10091', name: 'Ajay Singh Rajput', firstName: 'Ajay', middleName: 'Singh', lastName: 'Rajput',
    mobile: '9988776655', email: 'ajay.rajput@yahoo.com', pan: 'CHQPR9012K', aadhaar: '5566 7788 9900',
    dob: '1978-11-05', address: '7, Lotus Tower, Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050',
    bookingId: 'BKG-78615', bookingDate: '2025-10-15', bookingStatus: 'Confirmed',
    agreementValue: '₹2,10,00,000', bookingAmount: '₹21,00,000', paymentStatus: 'Booking Paid',
    project: 'Skyline Heights', developer: 'Lodha Group', building: 'Tower B', wing: 'B', floor: '18', unit: 'B-1803', configuration: '3 BHK', carpetArea: '1100 sq.ft', saleableArea: '1350 sq.ft'
  },
];

export const MOCK_MARS_CLIENTS: MARSClient[] = [
  { marsId: 'MARS-001', crmId: 'CRM-10042', name: 'Suresh Kumar Gupta', mobile: '9876543210', email: 'suresh.gupta@gmail.com', pan: 'ABCPG1234D', project: 'Skyline Heights', unit: 'A-1204', agreementValue: '₹1,25,00,000', status: 'Active', syncStatus: 'Synced', lastSync: '14-Aug-2026 10:30 AM' },
  { marsId: 'MARS-002', crmId: 'CRM-10067', name: 'Meera Ramesh Nair', mobile: '9123456789', email: 'meera.nair@outlook.com', pan: 'BFQPN5678H', project: 'Green Valley', unit: 'B-802', agreementValue: '₹85,00,000', status: 'Active', syncStatus: 'Synced', lastSync: '13-Aug-2026 03:15 PM' },
  { marsId: 'MARS-003', crmId: 'CRM-10091', name: 'Ajay Singh Rajput', mobile: '9988776655', email: 'ajay.rajput@yahoo.com', pan: 'CHQPR9012K', project: 'Skyline Heights', unit: 'B-1803', agreementValue: '₹2,10,00,000', status: 'Active', syncStatus: 'Synced', lastSync: '12-Aug-2026 11:00 AM' },
];

export const MOCK_REGISTRATIONS: Registration[] = [
  { id: 'REG-2026-001', clientName: 'Suresh Kumar Gupta', marsClientId: 'MARS-001', project: 'Skyline Heights', unit: 'A-1204', agreementValue: '₹1,25,00,000', regCharges: '₹3,75,000', dhcCharges: '₹12,500', totalAmount: '₹1,29,37,500', paymentStatus: 'paid', regStatus: 'appointment_scheduled', date: '2026-08-10' },
  { id: 'REG-2026-002', clientName: 'Meera Ramesh Nair', marsClientId: 'MARS-002', project: 'Green Valley', unit: 'B-802', agreementValue: '₹85,00,000', regCharges: '₹2,55,000', dhcCharges: '₹8,500', totalAmount: '₹87,63,500', paymentStatus: 'partial', regStatus: 'documents_pending', date: '2026-08-12' },
  { id: 'REG-2026-003', clientName: 'Ajay Singh Rajput', marsClientId: 'MARS-003', project: 'Skyline Heights', unit: 'B-1803', agreementValue: '₹2,10,00,000', regCharges: '₹6,30,000', dhcCharges: '₹21,000', totalAmount: '₹2,16,51,000', paymentStatus: 'pending', regStatus: 'draft', date: '2026-08-14' },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'APT-001', clientName: 'Suresh Kumar Gupta', project: 'Skyline Heights', unit: 'A-1204', type: 'Registration', date: '2026-08-15', startTime: '10:00 AM', endTime: '11:30 AM', assignedTo: 'Rahul Desai', status: 'confirmed', location: 'SRO Office, Thane' },
  { id: 'APT-002', clientName: 'Meera Ramesh Nair', project: 'Green Valley', unit: 'B-802', type: 'Document Verification', date: '2026-08-14', startTime: '02:00 PM', endTime: '03:00 PM', assignedTo: 'Anita Patel', status: 'scheduled', location: 'MARS Office' },
  { id: 'APT-003', clientName: 'Priya Sharma', project: 'Skyline Heights', unit: 'C-304', type: 'Payment Discussion', date: '2026-08-14', startTime: '04:00 PM', endTime: '04:30 PM', assignedTo: 'Rahul Desai', status: 'scheduled', location: 'MARS Office' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: 'ATT-001', userId: 'U005', userName: 'Rahul Desai', role: 'Team User', date: '14-Aug-2026', checkIn: '09:42 AM', checkInIp: '103.xxx.xxx.45', checkOut: null, checkOutIp: null, workingHours: null, status: 'checked_in' },
  { id: 'ATT-002', userId: 'U004', userName: 'Anita Patel', role: 'Project Coordinator', date: '14-Aug-2026', checkIn: '09:15 AM', checkInIp: '103.xxx.xxx.12', checkOut: '06:30 PM', checkOutIp: '103.xxx.xxx.12', workingHours: '09h 15m', status: 'checked_out' },
  { id: 'ATT-003', userId: 'U003', userName: 'Rohit Verma', role: 'Project Manager', date: '14-Aug-2026', checkIn: '10:00 AM', checkInIp: '103.xxx.xxx.78', checkOut: null, checkOutIp: null, workingHours: null, status: 'checked_in' },
  { id: 'ATT-004', userId: 'U006', userName: 'Sunita Joshi', role: 'Accountant', date: '14-Aug-2026', checkIn: null, checkInIp: null, checkOut: null, checkOutIp: null, workingHours: null, status: 'not_checked_in' },
  // History records
  { id: 'ATT-005', userId: 'U005', userName: 'Rahul Desai', role: 'Team User', date: '13-Aug-2026', checkIn: '09:30 AM', checkInIp: '103.xxx.xxx.45', checkOut: '06:18 PM', checkOutIp: '103.xxx.xxx.45', workingHours: '08h 48m', status: 'checked_out' },
  { id: 'ATT-006', userId: 'U005', userName: 'Rahul Desai', role: 'Team User', date: '12-Aug-2026', checkIn: '09:55 AM', checkInIp: '103.xxx.xxx.45', checkOut: '05:45 PM', checkOutIp: '103.xxx.xxx.45', workingHours: '07h 50m', status: 'checked_out' },
  { id: 'ATT-007', userId: 'U005', userName: 'Rahul Desai', role: 'Team User', date: '11-Aug-2026', checkIn: '10:10 AM', checkInIp: '103.xxx.xxx.89', checkOut: null, checkOutIp: null, workingHours: null, status: 'incomplete' },
];

export const ACTIVITY_LOG = [
  { id: 1, dateTime: '14-Aug-2026 11:45 AM', user: 'Rahul Desai', role: 'Team User', activity: 'CRM Client Fetch', recordId: 'CRM-10042', ip: '103.xxx.xxx.45', device: 'Windows / Chrome', status: 'Success' },
  { id: 2, dateTime: '14-Aug-2026 10:30 AM', user: 'Rahul Desai', role: 'Team User', activity: 'Check-In', recordId: 'ATT-001', ip: '103.xxx.xxx.45', device: 'Windows / Chrome', status: 'Success' },
  { id: 3, dateTime: '14-Aug-2026 09:42 AM', user: 'Rahul Desai', role: 'Team User', activity: 'Login', recordId: 'U005', ip: '103.xxx.xxx.45', device: 'Windows / Chrome', status: 'Success' },
  { id: 4, dateTime: '13-Aug-2026 06:18 PM', user: 'Rahul Desai', role: 'Team User', activity: 'Check-Out', recordId: 'ATT-005', ip: '103.xxx.xxx.45', device: 'Windows / Chrome', status: 'Success' },
  { id: 5, dateTime: '13-Aug-2026 02:30 PM', user: 'Anita Patel', role: 'Project Coordinator', activity: 'Document Upload', recordId: 'MARS-001', ip: '103.xxx.xxx.12', device: 'Mac / Safari', status: 'Success' },
  { id: 6, dateTime: '13-Aug-2026 11:00 AM', user: 'Vikram Mehta', role: 'Super Admin', activity: 'Client Created', recordId: 'MARS-003', ip: '103.xxx.xxx.99', device: 'Windows / Edge', status: 'Success' },
];

export const CHART_REGISTRATION_TREND = [
  { month: 'Mar', registrations: 14, target: 20 },
  { month: 'Apr', registrations: 22, target: 20 },
  { month: 'May', registrations: 18, target: 25 },
  { month: 'Jun', registrations: 31, target: 25 },
  { month: 'Jul', registrations: 27, target: 30 },
  { month: 'Aug', registrations: 19, target: 30 },
];

export const CHART_REVENUE = [
  { month: 'Mar', revenue: 28, expense: 12 },
  { month: 'Apr', revenue: 45, expense: 18 },
  { month: 'May', revenue: 38, expense: 15 },
  { month: 'Jun', revenue: 62, expense: 22 },
  { month: 'Jul', revenue: 54, expense: 20 },
  { month: 'Aug', revenue: 38, expense: 14 },
];

export const CHART_PROJECT_STATUS = [
  { name: 'Completed', value: 87, color: '#10B981' },
  { name: 'In Progress', value: 42, color: '#2563EB' },
  { name: 'Pending', value: 28, color: '#F59E0B' },
  { name: 'Cancelled', value: 5, color: '#EF4444' },
];
