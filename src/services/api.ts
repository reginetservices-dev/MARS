// ============================================================
// MARS API SERVICE
// ============================================================

// Backend API URL
const API_BASE_URL = 'http://127.0.0.1:3000';

// ============================================================
// LOGIN
// ============================================================

export interface LoginResponse {
  message: string;
  accessToken: string;

  user: {
    id: number;
    employeeCode: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    status: string;

    role: {
      id: number;
      name: string;
    };
  };
}

// ------------------------------------------------------------
// LOGIN API
// ------------------------------------------------------------

export async function login(
  employeeCode: string,
  password: string,
): Promise<LoginResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
      },

      body: JSON.stringify({
        employeeCode,
        password,
      }),
    });
  } catch {
    throw new Error(
      'Unable to connect to the MARS backend server. Please make sure the backend is running on port 3000.',
    );
  }

  let data: any;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      'Invalid response received from login server.',
    );
  }

  if (!response.ok) {
    throw new Error(
      data?.message || 'Login failed.',
    );
  }

  return data as LoginResponse;
}

// ============================================================
// ACCESS TOKEN
// ============================================================

const ACCESS_TOKEN_KEY = 'mars_access_token';

// ------------------------------------------------------------
// GET ACCESS TOKEN
// ------------------------------------------------------------

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

// ------------------------------------------------------------
// SAVE ACCESS TOKEN
// ------------------------------------------------------------

export function saveAccessToken(token: string): void {
  localStorage.setItem(
    ACCESS_TOKEN_KEY,
    token,
  );
}

// ------------------------------------------------------------
// CLEAR ACCESS TOKEN
// ------------------------------------------------------------

export function clearAccessToken(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

// ============================================================
// LOGOUT
// ============================================================

export function logout(): void {
  clearAccessToken();
}

// ============================================================
// API HELPER
// ============================================================

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add existing headers
  if (options.headers) {
    const existingHeaders = new Headers(
      options.headers,
    );

    existingHeaders.forEach((value, key) => {
      headers[key] = value;
    });
  }

  // Add JWT token
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        headers,
      },
    );
  } catch {
    throw new Error(
      'Unable to connect to the MARS backend server. Please make sure the backend is running on port 3000.',
    );
  }

  // ----------------------------------------------------------
  // HANDLE EMPTY RESPONSE
  // ----------------------------------------------------------

  if (response.status === 204) {
    return undefined as T;
  }

  // ----------------------------------------------------------
  // PARSE RESPONSE
  // ----------------------------------------------------------

  let data: any;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      'Invalid response received from server.',
    );
  }

  // ----------------------------------------------------------
  // HANDLE API ERRORS
  // ----------------------------------------------------------

  if (!response.ok) {
    if (response.status === 401) {
      clearAccessToken();

      throw new Error(
        'Your session has expired. Please login again.',
      );
    }

    if (response.status === 403) {
      throw new Error(
        'You do not have permission to perform this action.',
      );
    }

    if (response.status === 404) {
      throw new Error(
        data?.message || 'Requested resource was not found.',
      );
    }

    throw new Error(
      data?.message ||
        data?.error ||
        'API request failed.',
    );
  }

  return data as T;
}

// ============================================================
// DASHBOARD TYPES
// ============================================================

// ------------------------------------------------------------
// DASHBOARD APPOINTMENT
// ------------------------------------------------------------

export interface DashboardAppointment {
  id: number;

  title: string;

  appointmentDate: string;

  status: string;

  notes: string | null;

  client: {
    id: number;
    clientCode: string;
    firstName: string;
    lastName: string | null;
    email?: string | null;
    phone: string | null;
  };

  project: {
    id: number;
    projectCode: string;
    name: string;
    location?: string | null;
  };
}

// ------------------------------------------------------------
// DASHBOARD ATTENDANCE
// ------------------------------------------------------------

export interface DashboardAttendance {
  id: number;

  userId: number;

  projectId: number;

  type: string;

  timestamp: string;

  latitude: number | null;

  longitude: number | null;

  distanceFromProject: number | null;

  ipAddress: string | null;

  userAgent?: string | null;

  user?: {
    id: number;
    employeeCode: string;
    firstName: string;
    lastName: string | null;
  };

  project?: {
    id: number;
    projectCode: string;
    name: string;
  };
}

// ------------------------------------------------------------
// DASHBOARD PROJECT
// ------------------------------------------------------------

export interface DashboardProject {
  id: number;

  projectCode: string;

  name: string;

  location: string | null;

  reraNumber: string | null;

  status: string;

  createdAt: string;
}

// ------------------------------------------------------------
// DASHBOARD CLIENT
// ------------------------------------------------------------

export interface DashboardClient {
  id: number;

  clientCode: string;

  firstName: string;

  lastName: string | null;

  email: string | null;

  phone: string | null;

  address?: string | null;

  projectId?: number;

  project?: {
    id: number;
    projectCode: string;
    name: string;
  };

  createdAt?: string;
}

// ------------------------------------------------------------
// DASHBOARD REGISTRATION
// ------------------------------------------------------------

export interface DashboardRegistration {
  id: number;

  clientName?: string;

  project?: string;

  unit?: string;

  agreementValue?: number | string;

  totalAmount?: number | string;

  paymentStatus?: string;

  regStatus?: string;

  date?: string;

  createdAt?: string;
}

// ------------------------------------------------------------
// DASHBOARD FINANCIAL AMOUNT
// ------------------------------------------------------------

export interface DashboardAmount {
  today: number;

  monthly: number;
}

// ============================================================
// COMPLETE DASHBOARD RESPONSE
// ============================================================

export interface DashboardData {
  // ----------------------------------------------------------
  // KPI
  // ----------------------------------------------------------

  totalProjects: number;

  activeProjects: number;

  totalUsers: number;

  totalClients: number;

  checkedIn: number;

  appointmentsToday: number;

  // ----------------------------------------------------------
  // DASHBOARD LISTS
  // ----------------------------------------------------------

  appointments: DashboardAppointment[];

  attendance: DashboardAttendance[];

  recentProjects: DashboardProject[];

  recentClients: DashboardClient[];

  registrations: DashboardRegistration[];

  // ----------------------------------------------------------
  // FINANCIAL INFORMATION
  // ----------------------------------------------------------

  revenue: DashboardAmount;

  expenses: DashboardAmount;

  netProfit: DashboardAmount;
}

// ============================================================
// GET DASHBOARD
// ============================================================

export async function getDashboard(): Promise<DashboardData> {
  const token = getAccessToken();

  if (!token) {
    throw new Error(
      'Authentication token not found. Please login again.',
    );
  }

  return apiRequest<DashboardData>(
    '/dashboard',
    {
      method: 'GET',
    },
  );
}

// ============================================================
// PROJECTS
// ============================================================

export interface Project {
  id: number;

  projectCode: string;

  name: string;

  location: string | null;

  latitude: number | string | null;

  longitude: number | string | null;

  locationRadius: number;

  reraNumber: string | null;

  reraRegistered: string | null;

  status: string;

  createdAt: string;

  updatedAt: string;
}

// ------------------------------------------------------------
// CREATE PROJECT REQUEST
// ------------------------------------------------------------

export interface CreateProjectRequest {
  projectCode: string;

  name: string;

  location?: string;

  latitude?: number;

  longitude?: number;

  locationRadius?: number;

  reraNumber?: string;

  reraRegistered?: string;
}

// ------------------------------------------------------------
// UPDATE PROJECT REQUEST
// ------------------------------------------------------------

export interface UpdateProjectRequest {
  name?: string;

  location?: string;

  latitude?: number;

  longitude?: number;

  locationRadius?: number;

  reraNumber?: string;

  reraRegistered?: string;

  status?: string;
}

// ------------------------------------------------------------
// PROJECTS RESPONSE
// ------------------------------------------------------------

export interface ProjectsResponse {
  value: Project[];

  Count: number;
}

// ------------------------------------------------------------
// GET ALL PROJECTS
// ------------------------------------------------------------

export async function getProjects(): Promise<Project[]> {
  const response =
    await apiRequest<ProjectsResponse>(
      '/projects',
      {
        method: 'GET',
      },
    );

  return response.value;
}

// ------------------------------------------------------------
// GET PROJECT BY ID
// ------------------------------------------------------------

export async function getProject(
  id: number,
): Promise<Project> {
  return apiRequest<Project>(
    `/projects/${id}`,
    {
      method: 'GET',
    },
  );
}

// ------------------------------------------------------------
// CREATE PROJECT
// ------------------------------------------------------------

export async function createProject(
  data: CreateProjectRequest,
): Promise<Project> {
  return apiRequest<Project>(
    '/projects',
    {
      method: 'POST',

      body: JSON.stringify(data),
    },
  );
}

// ------------------------------------------------------------
// UPDATE PROJECT
// ------------------------------------------------------------

export async function updateProject(
  id: number,
  data: UpdateProjectRequest,
): Promise<Project> {
  return apiRequest<Project>(
    `/projects/${id}`,
    {
      method: 'PATCH',

      body: JSON.stringify(data),
    },
  );
}

// ------------------------------------------------------------
// DELETE PROJECT
// ------------------------------------------------------------

export async function deleteProject(
  id: number,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/projects/${id}`,
    {
      method: 'DELETE',
    },
  );
}

// ------------------------------------------------------------
// ASSIGN USER TO PROJECT
// ------------------------------------------------------------

export async function assignUserToProject(
  projectId: number,
  userId: number,
): Promise<any> {
  return apiRequest(
    `/projects/${projectId}/assign-user`,
    {
      method: 'POST',

      body: JSON.stringify({
        userId,
      }),
    },
  );
}

// ============================================================
// CLIENTS
// ============================================================

export interface Client {
  id: number;

  clientCode: string;

  firstName: string;

  lastName: string | null;

  email: string | null;

  phone: string | null;

  address: string | null;

  projectId: number;

  project?: {
    id: number;

    projectCode: string;

    name: string;

    location?: string | null;
  };

  createdAt: string;

  updatedAt: string;
}

// ------------------------------------------------------------
// CLIENTS RESPONSE
// ------------------------------------------------------------

export interface ClientsResponse {
  value: Client[];

  Count: number;
}

// ------------------------------------------------------------
// GET ALL CLIENTS
// ------------------------------------------------------------

export async function getClients(): Promise<Client[]> {
  const response =
    await apiRequest<ClientsResponse>(
      '/clients',
      {
        method: 'GET',
      },
    );

  return response.value;
}

// ------------------------------------------------------------
// GET CLIENT BY ID
// ------------------------------------------------------------

export async function getClient(
  id: number,
): Promise<Client> {
  return apiRequest<Client>(
    `/clients/${id}`,
    {
      method: 'GET',
    },
  );
}

// ============================================================
// CRM
// ============================================================

// ------------------------------------------------------------
// CRM SYNC RESPONSE
// ------------------------------------------------------------

export interface CRMSyncResponse {
  success: boolean;

  endpointId: number;

  statusCode: number;

  totalFetched: number;

  created: number;

  updated: number;

  skipped: number;

  failed: number;

  message: string;
}

// ------------------------------------------------------------
// SYNC CRM ENDPOINT
// ------------------------------------------------------------

export async function syncCRMEndpoint(
  endpointId: number,
): Promise<CRMSyncResponse> {
  return apiRequest<CRMSyncResponse>(
    `/crm/endpoints/${endpointId}/sync`,
    {
      method: 'POST',
    },
  );
}

// ============================================================
// APPOINTMENTS
// ============================================================

// ------------------------------------------------------------
// APPOINTMENT STATUS
// ------------------------------------------------------------

export type AppointmentStatus =
  | 'SCHEDULED'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED';

// ------------------------------------------------------------
// APPOINTMENT CLIENT
// ------------------------------------------------------------

export interface AppointmentClient {
  id: number;

  clientCode: string;

  firstName: string;

  lastName: string | null;

  email?: string | null;

  phone: string | null;
}

// ------------------------------------------------------------
// APPOINTMENT PROJECT
// ------------------------------------------------------------

export interface AppointmentProject {
  id: number;

  projectCode: string;

  name: string;

  location?: string | null;
}

// ------------------------------------------------------------
// APPOINTMENT
// ------------------------------------------------------------

export interface Appointment {
  id: number;

  title: string;

  appointmentDate: string;

  status: AppointmentStatus;

  notes: string | null;

  clientId: number;

  projectId: number;

  createdById: number;

  client?: AppointmentClient;

  project?: AppointmentProject;

  createdAt: string;

  updatedAt: string;
}

// ------------------------------------------------------------
// APPOINTMENTS RESPONSE
// ------------------------------------------------------------

export interface AppointmentsResponse {
  value: Appointment[];

  Count: number;
}

// ------------------------------------------------------------
// CREATE APPOINTMENT REQUEST
// ------------------------------------------------------------

export interface CreateAppointmentRequest {
  title: string;

  appointmentDate: string;

  status?: AppointmentStatus;

  notes?: string;

  clientId: number;

  projectId: number;
}

// ------------------------------------------------------------
// UPDATE APPOINTMENT REQUEST
// ------------------------------------------------------------

export interface UpdateAppointmentRequest {
  title?: string;

  appointmentDate?: string;

  status?: AppointmentStatus;

  notes?: string;

  clientId?: number;

  projectId?: number;
}

// ------------------------------------------------------------
// GET ALL APPOINTMENTS
// ------------------------------------------------------------

export async function getAppointments(): Promise<Appointment[]> {
  const response =
    await apiRequest<AppointmentsResponse>(
      '/appointments',
      {
        method: 'GET',
      },
    );

  return response.value;
}

// ------------------------------------------------------------
// GET APPOINTMENT BY ID
// ------------------------------------------------------------

export async function getAppointment(
  id: number,
): Promise<Appointment> {
  return apiRequest<Appointment>(
    `/appointments/${id}`,
    {
      method: 'GET',
    },
  );
}

// ------------------------------------------------------------
// CREATE APPOINTMENT
// ------------------------------------------------------------

export async function createAppointment(
  data: CreateAppointmentRequest,
): Promise<Appointment> {
  return apiRequest<Appointment>(
    '/appointments',
    {
      method: 'POST',

      body: JSON.stringify(data),
    },
  );
}

// ------------------------------------------------------------
// UPDATE APPOINTMENT
// ------------------------------------------------------------

export async function updateAppointment(
  id: number,
  data: UpdateAppointmentRequest,
): Promise<Appointment> {
  return apiRequest<Appointment>(
    `/appointments/${id}`,
    {
      method: 'PATCH',

      body: JSON.stringify(data),
    },
  );
}

// ------------------------------------------------------------
// DELETE APPOINTMENT
// ------------------------------------------------------------

export async function deleteAppointment(
  id: number,
): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(
    `/appointments/${id}`,
    {
      method: 'DELETE',
    },
  );
}

// ============================================================
// END OF API SERVICE
// ============================================================