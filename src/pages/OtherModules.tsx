import { useEffect, useState } from 'react';

import {
  MOCK_APPOINTMENTS,
} from '../data/mockData';

import {
  Button,
  Card,
  Badge,
  SectionHeader,
} from '../components/ui';

import { type User } from '../data/mockData';

import {
  apiRequest,
  getClients,
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type Client,
  type CreateProjectRequest,
  type UpdateProjectRequest,
} from '../services/api';

// ============================================================
// PROJECTS MODULE
// ============================================================

export function ProjectsModule({
  onNavigate,
}: {
  onNavigate: (p: string) => void;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [view, setView] = useState<'list' | 'onboard' | 'edit'>('list');

  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

  const [error, setError] = useState('');

  const [form, setForm] = useState({
  projectCode: '',
  name: '',
  location: '',
  latitude: '',
  longitude: '',
  locationRadius: '200',
  reraNumber: '',
  reraRegistered: '',
  status: 'DRAFT',
});

  // ----------------------------------------------------------
// LOAD PROJECTS
// ----------------------------------------------------------

async function loadProjects() {
  try {
    setLoading(true);
    setError('');

    const data = await getProjects();

    setProjects(
      Array.isArray(data)
        ? data
        : Array.isArray(data?.value)
          ? data.value
          : [],
    );
  } catch (err) {
    console.error('Failed to load projects:', err);

    setProjects([]);

    setError(
      err instanceof Error
        ? err.message
        : 'Failed to load projects from the MARS backend.',
    );
  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  loadProjects();
}, []);

  // ----------------------------------------------------------
  // FORM HANDLER
  // ----------------------------------------------------------

  function updateForm(
    field: keyof typeof form,
    value: string,
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // ----------------------------------------------------------
  // RESET FORM
  // ----------------------------------------------------------

  function resetForm() {
    setForm({
      projectCode: '',
      name: '',
      location: '',
      latitude: '',
      longitude: '',
      locationRadius: '200',
      reraNumber: '',
      reraRegistered: '',
      status: 'DRAFT',
    });

    setSelectedProject(null);
  }

  // ----------------------------------------------------------
  // OPEN NEW PROJECT
  // ----------------------------------------------------------

  function openNewProject() {
    resetForm();
    setView('onboard');
  }

  // ----------------------------------------------------------
  // OPEN EDIT PROJECT
  // ----------------------------------------------------------

  function openEditProject(project: Project) {
    setSelectedProject(project);

    setForm({
      projectCode: project.projectCode || '',
      name: project.name || '',
      location: project.location || '',
      latitude:
        project.latitude !== null &&
        project.latitude !== undefined
          ? String(project.latitude)
          : '',
      longitude:
        project.longitude !== null &&
        project.longitude !== undefined
          ? String(project.longitude)
          : '',
      locationRadius:
        project.locationRadius !== null &&
        project.locationRadius !== undefined
          ? String(project.locationRadius)
          : '200',
      reraNumber: project.reraNumber || '',
      reraRegistered: project.reraRegistered || '',
      status: project.status || 'DRAFT',
    });

    setView('edit');
  }

  // ----------------------------------------------------------
  // CREATE PROJECT
  // ----------------------------------------------------------

  async function handleCreateProject() {
    if (!form.projectCode.trim()) {
      setError('Project Code is required.');
      return;
    }

    if (!form.name.trim()) {
      setError('Project Name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload: CreateProjectRequest = {
        projectCode: form.projectCode.trim(),
        name: form.name.trim(),
        location: form.location.trim() || undefined,

        latitude:
          form.latitude.trim() !== ''
            ? Number(form.latitude)
            : undefined,

        longitude:
          form.longitude.trim() !== ''
            ? Number(form.longitude)
            : undefined,

        locationRadius:
          form.locationRadius.trim() !== ''
            ? Number(form.locationRadius)
            : undefined,

        reraNumber:
          form.reraNumber.trim() || undefined,

        reraRegistered:
          form.reraRegistered.trim() || undefined,
      };

      await createProject(payload);

      await loadProjects();

      resetForm();
      setView('list');
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to create project.',
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------------
  // UPDATE PROJECT
  // ----------------------------------------------------------

  async function handleUpdateProject() {
    if (!selectedProject) {
      return;
    }

    if (!form.name.trim()) {
      setError('Project Name is required.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload: UpdateProjectRequest = {
        name: form.name.trim(),
        location: form.location.trim() || undefined,

        latitude:
          form.latitude.trim() !== ''
            ? Number(form.latitude)
            : undefined,

        longitude:
          form.longitude.trim() !== ''
            ? Number(form.longitude)
            : undefined,

        locationRadius:
          form.locationRadius.trim() !== ''
            ? Number(form.locationRadius)
            : undefined,

        reraNumber:
          form.reraNumber.trim() || undefined,

        reraRegistered:
          form.reraRegistered.trim() || undefined,

        status: form.status,
      };

      await updateProject(
        selectedProject.id,
        payload,
      );

      await loadProjects();

      resetForm();
      setView('list');
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to update project.',
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------------
  // DELETE PROJECT
  // ----------------------------------------------------------

  async function handleDeleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError('');

      await deleteProject(project.id);

      await loadProjects();
    } catch (err: any) {
      setError(
        err?.message ||
          'Unable to delete project.',
      );
    }
  }

  // ----------------------------------------------------------
  // PROJECT FORM
  // ----------------------------------------------------------

  if (
    view === 'onboard' ||
    view === 'edit'
  ) {
    const isEdit = view === 'edit';

    return (
      <div className="space-y-6">
        <SectionHeader
          title={
            isEdit
              ? 'Edit Project'
              : 'Project Onboarding'
          }
          subtitle={
            isEdit
              ? 'Update project information'
              : 'Create and configure a new project'
          }
        />

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Card>
          <div className="px-6 py-5 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setView('list');
                }}
                className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                â† Back
              </button>

              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {isEdit
                    ? 'Project Details'
                    : 'New Project'}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  Enter the project information below.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">

            {/* BASIC DETAILS */}

            <div>
              <h4 className="text-sm font-semibold text-slate-800 mb-4">
                Basic Information
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Project Code *
                  </label>

                  <input
                    value={form.projectCode}
                    onChange={(e) =>
                      updateForm(
                        'projectCode',
                        e.target.value,
                      )
                    }
                    disabled={isEdit}
                    placeholder="e.g. PRJ-001"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Project Name *
                  </label>

                  <input
                    value={form.name}
                    onChange={(e) =>
                      updateForm(
                        'name',
                        e.target.value,
                      )
                    }
                    placeholder="Enter project name"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Location
                  </label>

                  <input
                    value={form.location}
                    onChange={(e) =>
                      updateForm(
                        'location',
                        e.target.value,
                      )
                    }
                    placeholder="Project location"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    RERA Number
                  </label>

                  <input
                    value={form.reraNumber}
                    onChange={(e) =>
                      updateForm(
                        'reraNumber',
                        e.target.value,
                      )
                    }
                    placeholder="Enter RERA number"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    RERA Registered Date
                  </label>

                  <input
                    type="date"
                    value={form.reraRegistered}
                    onChange={(e) =>
                      updateForm(
                        'reraRegistered',
                        e.target.value,
                      )
                    }
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {isEdit && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Status
                    </label>

                    <select
                      value={form.status}
                      onChange={(e) =>
                        updateForm(
                          'status',
                          e.target.value,
                        )
                      }
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active">
                        Active
                      </option>

                      <option value="upcoming">
                        Upcoming
                      </option>

                      <option value="inactive">
                        Inactive
                      </option>

                      <option value="completed">
                        Completed
                      </option>
                    </select>
                  </div>
                )}

              </div>
            </div>

            {/* LOCATION / GEO FENCING */}

            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-sm font-semibold text-slate-800 mb-1">
                Location & Attendance Geofencing
              </h4>

              <p className="text-xs text-slate-500 mb-4">
                These coordinates can be used for employee
                check-in/check-out validation.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Latitude
                  </label>

                  <input
                    type="number"
                    step="any"
                    value={form.latitude}
                    onChange={(e) =>
                      updateForm(
                        'latitude',
                        e.target.value,
                      )
                    }
                    placeholder="18.5204"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Longitude
                  </label>

                  <input
                    type="number"
                    step="any"
                    value={form.longitude}
                    onChange={(e) =>
                      updateForm(
                        'longitude',
                        e.target.value,
                      )
                    }
                    placeholder="73.8567"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Location Radius (meters)
                  </label>

                  <input
                    type="number"
                    value={form.locationRadius}
                    onChange={(e) =>
                      updateForm(
                        'locationRadius',
                        e.target.value,
                      )
                    }
                    placeholder="100"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

              </div>
            </div>

            {/* DOCUMENTS */}

            {!isEdit && (
              <div className="border-t border-slate-100 pt-6">
                <h4 className="text-sm font-semibold text-slate-800 mb-1">
                  Project Documents
                </h4>

                <p className="text-xs text-slate-500 mb-4">
                  Document upload can be connected to the
                  backend document module.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                  {[
                    'RERA Certificate',
                    'Project Approval',
                    'Master Annexure',
                  ].map((document) => (
                    <div
                      key={document}
                      className="border-2 border-dashed border-slate-200 rounded-xl p-5 text-center hover:border-blue-300 hover:bg-blue-50/30 transition"
                    >
                      <div className="text-2xl mb-2">
                        ðŸ“„
                      </div>

                      <p className="text-xs font-semibold text-slate-700">
                        {document}
                      </p>

                      <p className="text-[10px] text-slate-400 mt-1">
                        Click or drag & drop
                      </p>
                    </div>
                  ))}

                </div>
              </div>
            )}

            {/* CRM */}

            <div className="border-t border-slate-100 pt-6">
              <h4 className="text-sm font-semibold text-slate-800 mb-1">
                CRM Connection
              </h4>

              <p className="text-xs text-slate-500 mb-4">
                CRM integration can be configured after the
                project is created.
              </p>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    Builder CRM
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    Connect client and registration data
                    from the builder CRM.
                  </p>
                </div>

                <Badge variant="gray">
                  Not Connected
                </Badge>
              </div>
            </div>

          </div>

          {/* ACTIONS */}

          <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                resetForm();
                setView('list');
              }}
            >
              Cancel
            </Button>

            <Button
              variant="primary"
              onClick={
                isEdit
                  ? handleUpdateProject
                  : handleCreateProject
              }
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Update Project'
                  : 'Create Project'}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ----------------------------------------------------------
  // PROJECT LIST
  // ----------------------------------------------------------

  return (
    <div className="space-y-6">

      <SectionHeader
        title="Projects"
        subtitle="Manage projects, RERA information and attendance geofencing"
        actions={
          <Button
            variant="primary"
            onClick={openNewProject}
          >
            + New Project
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* KPI */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <Card>
          <div className="p-5">
            <p className="text-xs text-slate-500">
              Total Projects
            </p>

            <p className="text-2xl font-bold text-slate-900 mt-1">
              {projects.length}
            </p>
          </div>
        </Card>

        <Card>
          <div className="p-5">
            <p className="text-xs text-slate-500">
              Active Projects
            </p>

            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {
                projects.filter(
                  (project) =>
                    project.status === 'active',
                ).length
              }
            </p>
          </div>
        </Card>

        <Card>
          <div className="p-5">
            <p className="text-xs text-slate-500">
              Upcoming Projects
            </p>

            <p className="text-2xl font-bold text-amber-600 mt-1">
              {
                projects.filter(
                  (project) =>
                    project.status === 'upcoming',
                ).length
              }
            </p>
          </div>
        </Card>

        <Card>
          <div className="p-5">
            <p className="text-xs text-slate-500">
              RERA Registered
            </p>

            <p className="text-2xl font-bold text-blue-600 mt-1">
              {
                projects.filter(
                  (project) =>
                    !!project.reraNumber,
                ).length
              }
            </p>
          </div>
        </Card>

      </div>

        {/* PROJECT TABLE */}

<Card className="overflow-hidden">

  <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

    <div>
      <h3 className="text-sm font-semibold text-slate-800">
        All Projects
      </h3>

      <p className="text-xs text-slate-500 mt-1">
        Projects loaded from the MARS backend.
      </p>
    </div>

    <Button
      type="button"
      variant="secondary"
      size="sm"
      onClick={loadProjects}
      disabled={loading}
    >
      {loading ? 'Refreshing...' : 'Refresh'}
    </Button>

  </div>

  {loading ? (

    <div className="p-10 text-center">
      <p className="text-sm text-slate-500">
        Loading projects...
      </p>
    </div>

  ) : projects.length === 0 ? (

    <div className="p-10 text-center">

      <div className="text-4xl mb-3">
        🏢
      </div>

      <h3 className="text-sm font-semibold text-slate-800">
        No projects found
      </h3>

      <p className="text-xs text-slate-500 mt-1">
        Create your first project to get started.
      </p>

      <div className="mt-4">
        <Button
          type="button"
          variant="primary"
          onClick={openNewProject}
        >
          + Create Project
        </Button>
      </div>

    </div>

  ) : (

    <div className="overflow-x-auto">

      <table className="w-full text-sm">

        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">

            {[
              'Project Code',
              'Project',
              'Location',
              'RERA',
              'Geofence',
              'Status',
              'Created',
              'Action',
            ].map((column) => (
              <th
                key={column}
                className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap"
              >
                {column}
              </th>
            ))}

          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">

          {projects.map((project) => (
            <tr
              key={project.id}
              className="hover:bg-slate-50"
            >

              <td className="px-4 py-4">
                <span className="font-mono text-xs text-blue-600">
                  {project.projectCode}
                </span>
              </td>

              <td className="px-4 py-4">

                <p className="text-xs font-semibold text-slate-800">
                  {project.name}
                </p>

                <p className="text-[10px] text-slate-400 mt-1">
                  ID: {project.id}
                </p>

              </td>

              <td className="px-4 py-4 text-xs text-slate-600">
                {project.location || '-'}
              </td>

              <td className="px-4 py-4">

                {project.reraNumber ? (

                  <div>

                    <p className="text-xs font-medium text-slate-700">
                      {project.reraNumber}
                    </p>

                    {project.reraRegistered && (
                      <p className="text-[10px] text-slate-400 mt-1">
                        {project.reraRegistered}
                      </p>
                    )}

                  </div>

                ) : (

                  <Badge variant="gray">
                    Not Added
                  </Badge>

                )}

              </td>

              <td className="px-4 py-4">

                {project.latitude !== null &&
                project.longitude !== null ? (

                  <div>

                    <Badge variant="success">
                      Configured
                    </Badge>

                    <p className="text-[10px] text-slate-400 mt-1">
                      {project.locationRadius} m
                    </p>

                  </div>

                ) : (

                  <Badge variant="gray">
                    Not Set
                  </Badge>

                )}

              </td>

              <td className="px-4 py-4">

                <Badge
                  variant={
                    project.status === 'active' || project.status === 'ACTIVE'
                      ? 'success'
                      : project.status === 'upcoming'
                        ? 'warning'
                        : 'gray'
                  }
                >
                  {project.status}
                </Badge>

              </td>

              <td className="px-4 py-4 text-xs text-slate-500 whitespace-nowrap">

                {project.createdAt
                  ? new Date(project.createdAt).toLocaleDateString('en-IN')
                  : '-'}

              </td>

              <td className="px-4 py-4">

                <div className="flex gap-3">

                  <button
                    type="button"
                    onClick={() => openEditProject(project)}
                    className="text-xs text-blue-600 hover:underline cursor-pointer"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project)}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>

                </div>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>

  )}

</Card>

    </div>
  );
}

// ============================================================
// APPOINTMENTS MODULE
// ============================================================


interface Appointment {
  id: number;
  title: string;
  appointmentDate: string;
  status:
    | 'SCHEDULED'
    | 'CONFIRMED'
    | 'COMPLETED'
    | 'CANCELLED'
    | 'RESCHEDULED';
  notes?: string | null;

  clientId: number;
  projectId: number;
  createdById: number;

  createdAt: string;
  updatedAt: string;

  client?: Client;
  project?: Project;

  createdBy?: {
    id: number;
    employeeCode?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface AppointmentListResponse {
  value: Appointment[];
  Count: number;
}

interface CreateAppointmentPayload {
  title: string;
  appointmentDate: string;
  status: string;
  notes?: string;
  clientId: number;
  projectId: number;
  createdById: number;
}

interface UpdateAppointmentPayload {
  title?: string;
  appointmentDate?: string;
  status?: string;
  notes?: string;
  clientId?: number;
  projectId?: number;
}

export function AppointmentsModule({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (p: string) => void;
}) {
    // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [appointments, setAppointments] = useState<Appointment[]>(
    [],
  );

  const [clients, setClients] = useState<Client[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

const safeProjects = Array.isArray(projects)
  ? projects
  : [];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  const [showNew, setShowNew] = useState(false);

  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null);

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  // Current calendar month
  const [currentDate, setCurrentDate] =
    useState(new Date(2026, 7, 1));

  // ----------------------------------------------------------
  // FORM
  // ----------------------------------------------------------

  const [form, setForm] = useState({
    title: '',
    date: '',
    time: '10:00',
    status: 'SCHEDULED',
    notes: '',
    clientId: '',
    projectId: '',
    createdById: '1',
  });

  // ----------------------------------------------------------
  // LOAD APPOINTMENTS
  // ----------------------------------------------------------

  async function loadAppointments() {
    try {
      setLoading(true);
      setError('');

      const response =
        await apiRequest<AppointmentListResponse>(
          '/appointments',
          {
            method: 'GET',
          },
        );

      setAppointments(response.value || []);
    } catch (err: any) {
      console.error(
        'Failed to load appointments:',
        err,
      );

      setError(
        err?.message ||
          'Unable to load appointments from the MARS backend.',
      );
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------------------------------------
  // LOAD CLIENTS + PROJECTS
  // ----------------------------------------------------------

  async function loadMasterData() {
    try {
      const [clientData, projectData] =
        await Promise.all([
          getClients(),
          getProjects(),
        ]);

      setClients(clientData || []);
      setProjects(projectData || []);
    } catch (err: any) {
      console.error(
        'Failed to load appointment master data:',
        err,
      );
    }
  }

  // ----------------------------------------------------------
  // INITIAL LOAD
  // ----------------------------------------------------------

  useEffect(() => {
    loadAppointments();
    loadMasterData();
  }, []);

  // ----------------------------------------------------------
  // CALENDAR HELPERS
  // ----------------------------------------------------------

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString(
    'en-IN',
    {
      month: 'long',
      year: 'numeric',
    },
  );

  const firstDay = new Date(
    year,
    month,
    1,
  ).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0,
  ).getDate();

  const calendarCells: (
    | number
    | null
  )[] = [];

  // Sunday = 0
  for (let i = 0; i < firstDay; i++) {
    calendarCells.push(null);
  }

  for (
    let day = 1;
    day <= daysInMonth;
    day++
  ) {
    calendarCells.push(day);
  }

  while (calendarCells.length % 7 !== 0) {
    calendarCells.push(null);
  }

  // ----------------------------------------------------------
  // DATE HELPERS
  // ----------------------------------------------------------

  function getDateKey(
    date: Date,
  ) {
    return `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`;
  }

  function getAppointmentDateKey(
    appointment: Appointment,
  ) {
    const date = new Date(
      appointment.appointmentDate,
    );

    return getDateKey(date);
  }

  function getAppointmentsForDay(
    day: number,
  ) {
    const date = new Date(
      year,
      month,
      day,
    );

    const key = getDateKey(date);

    return appointments.filter(
      (appointment) =>
        getAppointmentDateKey(
          appointment,
        ) === key,
    );
  }

  function isToday(day: number) {
    const today = new Date();

    return (
      today.getFullYear() === year &&
      today.getMonth() === month &&
      today.getDate() === day
    );
  }

  function formatTime(
    dateString: string,
  ) {
    return new Date(
      dateString,
    ).toLocaleTimeString(
      'en-IN',
      {
        hour: '2-digit',
        minute: '2-digit',
      },
    );
  }

  // ----------------------------------------------------------
  // STATUS
  // ----------------------------------------------------------

  function getStatusBadge(
    status: Appointment['status'],
  ) {
    const statusMap: Record<
      Appointment['status'],
      'success' | 'primary' | 'warning' | 'danger' | 'gray'
    > = {
      SCHEDULED: 'primary',
      CONFIRMED: 'success',
      COMPLETED: 'gray',
      CANCELLED: 'danger',
      RESCHEDULED: 'warning',
    };

    return statusMap[status] || 'gray';
  }

  // ----------------------------------------------------------
  // RESET FORM
  // ----------------------------------------------------------

  function resetForm() {
    setForm({
      title: '',
      date: '',
      time: '10:00',
      status: 'SCHEDULED',
      notes: '',
      clientId: '',
      projectId: '',
      createdById: '1',
    });

    setEditingAppointment(null);
  }

  // ----------------------------------------------------------
  // OPEN CREATE
  // ----------------------------------------------------------

  function openCreate() {
    resetForm();

    setShowNew(true);
    setSelectedAppointment(null);
  }

  // ----------------------------------------------------------
  // OPEN EDIT
  // ----------------------------------------------------------

  function openEdit(
    appointment: Appointment,
  ) {
    const date = new Date(
      appointment.appointmentDate,
    );

    const dateValue =
      `${date.getFullYear()}-${String(
        date.getMonth() + 1,
      ).padStart(2, '0')}-${String(
        date.getDate(),
      ).padStart(2, '0')}`;

    const timeValue =
      `${String(
        date.getHours(),
      ).padStart(2, '0')}:${String(
        date.getMinutes(),
      ).padStart(2, '0')}`;

    setForm({
      title: appointment.title || '',
      date: dateValue,
      time: timeValue,
      status: appointment.status,
      notes: appointment.notes || '',
      clientId: String(
        appointment.clientId,
      ),
      projectId: String(
        appointment.projectId,
      ),
      createdById: String(
        appointment.createdById || 1,
      ),
    });

    setEditingAppointment(
      appointment,
    );

    setSelectedAppointment(null);
    setShowNew(true);
  }

  // ----------------------------------------------------------
  // CREATE / UPDATE
  // ----------------------------------------------------------

  async function handleSave() {
    if (!form.title.trim()) {
      setError(
        'Appointment title is required.',
      );
      return;
    }

    if (!form.date) {
      setError(
        'Appointment date is required.',
      );
      return;
    }

    if (!form.time) {
      setError(
        'Appointment time is required.',
      );
      return;
    }

    if (!form.clientId) {
      setError(
        'Please select a client.',
      );
      return;
    }

    if (!form.projectId) {
      setError(
        'Please select a project.',
      );
      return;
    }

    try {
      setSaving(true);
      setError('');

      const appointmentDate =
        new Date(
          `${form.date}T${form.time}:00`,
        ).toISOString();

      if (editingAppointment) {
        const payload: UpdateAppointmentPayload =
          {
            title: form.title.trim(),
            appointmentDate,
            status: form.status,
            notes:
              form.notes.trim() ||
              undefined,
            clientId:
              Number(form.clientId),
            projectId:
              Number(form.projectId),
          };

        await apiRequest(
          `/appointments/${editingAppointment.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(
              payload,
            ),
          },
        );
      } else {
        const payload: CreateAppointmentPayload =
          {
            title: form.title.trim(),
            appointmentDate,
            status: form.status,
            notes:
              form.notes.trim() ||
              undefined,
            clientId:
              Number(form.clientId),
            projectId:
              Number(form.projectId),
            createdById:
              Number(form.createdById) ||
              1,
          };

        await apiRequest(
          '/appointments',
          {
            method: 'POST',
            body: JSON.stringify(
              payload,
            ),
          },
        );
      }

      await loadAppointments();

      setShowNew(false);
      resetForm();
    } catch (err: any) {
      console.error(
        'Failed to save appointment:',
        err,
      );

      setError(
        err?.message ||
          'Unable to save appointment.',
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------------
  // DELETE
  // ----------------------------------------------------------

  async function handleDelete(
    appointment: Appointment,
  ) {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete "${appointment.title}"?`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setError('');

      await apiRequest(
        `/appointments/${appointment.id}`,
        {
          method: 'DELETE',
        },
      );

      setSelectedAppointment(null);

      await loadAppointments();
    } catch (err: any) {
      console.error(
        'Failed to delete appointment:',
        err,
      );

      setError(
        err?.message ||
          'Unable to delete appointment.',
      );
    }
  }

  // ----------------------------------------------------------
  // PREVIOUS MONTH
  // ----------------------------------------------------------

  function previousMonth() {
    setCurrentDate(
      new Date(
        year,
        month - 1,
        1,
      ),
    );
  }

  // ----------------------------------------------------------
  // NEXT MONTH
  // ----------------------------------------------------------

  function nextMonth() {
    setCurrentDate(
      new Date(
        year,
        month + 1,
        1,
      ),
    );
  }

  // ----------------------------------------------------------
  // TODAY
  // ----------------------------------------------------------

  function goToToday() {
    const today = new Date();

    setCurrentDate(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
      ),
    );
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div className="space-y-6">

      {/* ==================================================== */}
      {/* HEADER */}
      {/* ==================================================== */}

      <SectionHeader
        title="Appointments"
        subtitle="Manage client appointments"
        actions={
          <Button
            variant="primary"
            onClick={openCreate}
          >
            + New Appointment
          </Button>
        }
      />

      {/* ==================================================== */}
      {/* ERROR */}
      {/* ==================================================== */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>

          <button
            type="button"
            onClick={() =>
              setError('')
            }
            className="font-bold"
          >
            Ã—
          </button>
        </div>
      )}

      {/* ==================================================== */}
      {/* CALENDAR */}
      {/* ==================================================== */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* -------------------------------------------------- */}
        {/* CALENDAR */}
        {/* -------------------------------------------------- */}

        <Card className="xl:col-span-2 overflow-hidden">

          {/* Calendar Header */}

          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

            <div>
              <h3 className="text-base font-semibold text-slate-800">
                {monthName}
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                {appointments.length}{' '}
                appointment
                {appointments.length !==
                1
                  ? 's'
                  : ''}{' '}
                scheduled
              </p>
            </div>

            <div className="flex items-center gap-2">

              <Button
                variant="secondary"
                size="sm"
                onClick={goToToday}
              >
                Today
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={
                  previousMonth
                }
              >
                â†
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={
                  nextMonth
                }
              >
                â†’
              </Button>

            </div>

          </div>

          {/* Calendar */}

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading appointments...
            </div>
          ) : (
            <div className="p-4">

              {/* Week Days */}

              <div className="grid grid-cols-7 mb-2">

                {[
                  'Sun',
                  'Mon',
                  'Tue',
                  'Wed',
                  'Thu',
                  'Fri',
                  'Sat',
                ].map(
                  (day) => (
                    <div
                      key={day}
                      className="text-center text-[11px] font-semibold text-slate-400 uppercase py-2"
                    >
                      {day}
                    </div>
                  ),
                )}

              </div>

              {/* Calendar Cells */}

              <div className="grid grid-cols-7 border-l border-t border-slate-200">

                {calendarCells.map(
                  (
                    day,
                    index,
                  ) => {

                    const dayAppointments =
                      day
                        ? getAppointmentsForDay(
                            day,
                          )
                        : [];

                    return (
                      <div
                        key={index}
                        className={`min-h-[115px] border-r border-b border-slate-200 p-2 ${
                          day
                            ? 'bg-white'
                            : 'bg-slate-50'
                        }`}
                      >

                        {day && (
                          <>
                            {/* Date */}

                            <div className="flex justify-between items-center mb-2">

                              <span
                                className={`text-xs font-semibold ${
                                  isToday(
                                    day,
                                  )
                                    ? 'bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center'
                                    : 'text-slate-600'
                                }`}
                              >
                                {day}
                              </span>

                              {dayAppointments.length >
                                0 && (
                                <span className="text-[9px] text-slate-400">
                                  {
                                    dayAppointments.length
                                  }
                                </span>
                              )}

                            </div>

                            {/* Appointments */}

                            <div className="space-y-1">

                              {dayAppointments
                                .slice(
                                  0,
                                  3,
                                )
                                .map(
                                  (
                                    appointment,
                                  ) => (
                                    <button
                                      key={
                                        appointment.id
                                      }
                                      type="button"
                                      onClick={() =>
                                        setSelectedAppointment(
                                          appointment,
                                        )
                                      }
                                      className="w-full text-left rounded-md border border-blue-100 bg-blue-50 hover:bg-blue-100 px-2 py-1.5 transition"
                                    >

                                      <div className="text-[10px] font-semibold text-blue-700 truncate">
                                        {
                                          formatTime(
                                            appointment.appointmentDate,
                                          )
                                        }
                                      </div>

                                      <div className="text-[10px] text-slate-700 truncate">
                                        {
                                          appointment.client
                                            ? `${appointment.client.firstName} ${appointment.client.lastName || ''}`.trim()
                                            : appointment.title
                                        }
                                      </div>

                                    </button>
                                  ),
                                )}

                              {dayAppointments.length >
                                3 && (
                                <div className="text-[9px] text-slate-400 px-1">
                                  +
                                  {dayAppointments.length -
                                    3}{' '}
                                  more
                                </div>
                              )}

                            </div>

                          </>
                        )}

                      </div>
                    );
                  },
                )}

              </div>

            </div>
          )}

        </Card>

        {/* ================================================== */}
        {/* UPCOMING APPOINTMENTS */}
        {/* ================================================== */}

        <Card className="overflow-hidden">

          <div className="px-5 py-4 border-b border-slate-200">

            <h3 className="text-sm font-semibold text-slate-800">
              Upcoming Appointments
            </h3>

            <p className="text-xs text-slate-400 mt-1">
              Latest scheduled meetings
            </p>

          </div>

          <div className="divide-y divide-slate-100">

            {appointments
              .filter(
                (appointment) =>
                  appointment.status !==
                    'CANCELLED' &&
                  new Date(
                    appointment.appointmentDate,
                  ).getTime() >=
                    Date.now(),
              )
              .sort(
                (a, b) =>
                  new Date(
                    a.appointmentDate,
                  ).getTime() -
                  new Date(
                    b.appointmentDate,
                  ).getTime(),
              )
              .slice(0, 8)
              .map(
                (appointment) => (
                  <button
                    key={
                      appointment.id
                    }
                    type="button"
                    onClick={() =>
                      setSelectedAppointment(
                        appointment,
                      )
                    }
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 transition"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0">

                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {
                            appointment.title
                          }
                        </p>

                        <p className="text-[11px] text-slate-500 mt-1">
                          {appointment.client
                            ? `${appointment.client.firstName} ${appointment.client.lastName || ''}`.trim()
                            : 'Client'}
                        </p>

                        <p className="text-[10px] text-slate-400 mt-1">
                          {new Date(
                            appointment.appointmentDate,
                          ).toLocaleDateString(
                            'en-IN',
                            {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            },
                          )}{' '}
                          â€¢{' '}
                          {formatTime(
                            appointment.appointmentDate,
                          )}
                        </p>

                      </div>

                      <Badge
                        variant={getStatusBadge(
                          appointment.status,
                        )}
                      >
                        {
                          appointment.status
                        }
                      </Badge>

                    </div>

                  </button>
                ),
              )}

            {appointments.filter(
              (appointment) =>
                appointment.status !==
                  'CANCELLED' &&
                new Date(
                  appointment.appointmentDate,
                ).getTime() >=
                  Date.now(),
            ).length ===
              0 && (
              <div className="p-8 text-center">

                <div className="text-3xl mb-3">
                  ðŸ“…
                </div>

                <p className="text-sm font-medium text-slate-700">
                  No upcoming appointments
                </p>

                <p className="text-xs text-slate-400 mt-1">
                  Create an appointment to get started.
                </p>

              </div>
            )}

          </div>

        </Card>

      </div>

      {/* ==================================================== */}
      {/* APPOINTMENT DETAILS */}
      {/* ==================================================== */}

      {selectedAppointment && (
        <Card>

          <div className="px-6 py-5 border-b border-slate-200 flex items-start justify-between">

            <div>

              <h3 className="text-base font-semibold text-slate-800">
                {
                  selectedAppointment.title
                }
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                Appointment ID:{' '}
                {
                  selectedAppointment.id
                }
              </p>

            </div>

            <Badge
              variant={getStatusBadge(
                selectedAppointment.status,
              )}
            >
              {
                selectedAppointment.status
              }
            </Badge>

          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

            <div>
              <p className="text-xs text-slate-400">
                Client
              </p>

              <p className="text-sm font-semibold text-slate-800 mt-1">
                {selectedAppointment.client
                  ? `${selectedAppointment.client.firstName} ${selectedAppointment.client.lastName || ''}`.trim()
                  : '-'}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                {selectedAppointment.client
                  ?.phone || '-'}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Project
              </p>

              <p className="text-sm font-semibold text-slate-800 mt-1">
                {
                  selectedAppointment
                    .project
                    ?.name
                }
              </p>

              <p className="text-xs text-slate-500 mt-1">
                {
                  selectedAppointment
                    .project
                    ?.projectCode
                }
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Date & Time
              </p>

              <p className="text-sm font-semibold text-slate-800 mt-1">
                {new Date(
                  selectedAppointment.appointmentDate,
                ).toLocaleDateString(
                  'en-IN',
                  {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  },
                )}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                {formatTime(
                  selectedAppointment.appointmentDate,
                )}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">
                Created By
              </p>

              <p className="text-sm font-semibold text-slate-800 mt-1">
                {selectedAppointment.createdBy
                  ? `${selectedAppointment.createdBy.firstName || ''} ${selectedAppointment.createdBy.lastName || ''}`.trim()
                  : '-'}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                {
                  selectedAppointment
                    .createdBy
                    ?.employeeCode
                }
              </p>
            </div>

          </div>

          {selectedAppointment.notes && (
            <div className="px-6 pb-5">

              <p className="text-xs text-slate-400 mb-1">
                Notes
              </p>

              <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">
                {
                  selectedAppointment.notes
                }
              </p>

            </div>
          )}

          <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">

            <Button
              variant="secondary"
              onClick={() =>
                openEdit(
                  selectedAppointment,
                )
              }
            >
              Edit
            </Button>

            <Button
              variant="secondary"
              onClick={() =>
                handleDelete(
                  selectedAppointment,
                )
              }
            >
              Delete
            </Button>

            <Button
              variant="ghost"
              onClick={() =>
                setSelectedAppointment(
                  null,
                )
              }
            >
              Close
            </Button>

          </div>

        </Card>
      )}

      {/* ==================================================== */}
      {/* NEW / EDIT APPOINTMENT MODAL */}
      {/* ==================================================== */}

      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">

          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">

            {/* Modal Header */}

            <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">

              <div>

                <h3 className="text-base font-semibold text-slate-800">
                  {editingAppointment
                    ? 'Edit Appointment'
                    : 'New Appointment'}
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  Schedule a client meeting
                </p>

              </div>

              <button
                type="button"
                onClick={() => {
                  setShowNew(false);
                  resetForm();
                }}
                className="text-xl text-slate-400 hover:text-slate-700"
              >
                Ã—
              </button>

            </div>

            {/* Modal Body */}

            <div className="p-6 space-y-5">

              {/* Title */}

              <div>

                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Appointment Title *
                </label>

                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      title:
                        e.target.value,
                    })
                  }
                  placeholder="e.g. Client Registration Meeting"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              {/* Client + Project */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Client *
                  </label>

                  <select
                    value={
                      form.clientId
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        clientId:
                          e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >

                    <option value="">
                      Select Client
                    </option>

                    {clients.map(
                      (client) => (
                        <option
                          key={
                            client.id
                          }
                          value={
                            client.id
                          }
                        >
                          {client.firstName}{' '}
                          {client.lastName ||
                            ''}{' '}
                          {client.clientCode
                            ? `(${client.clientCode})`
                            : ''}
                        </option>
                      ),
                    )}

                  </select>

                </div>

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Project *
                  </label>

                  <select
                    value={
                      form.projectId
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        projectId:
                          e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >

                    <option value="">
                      Select Project
                    </option>

                    {projects.map(
                      (project) => (
                        <option
                          key={
                            project.id
                          }
                          value={
                            project.id
                          }
                        >
                          {
                            project.name
                          }{' '}
                          (
                          {
                            project.projectCode
                          }
                          )
                        </option>
                      ),
                    )}

                  </select>

                </div>

              </div>

              {/* Date + Time + Status */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Date *
                  </label>

                  <input
                    type="date"
                    value={
                      form.date
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        date:
                          e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Time *
                  </label>

                  <input
                    type="time"
                    value={
                      form.time
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        time:
                          e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <div>

                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Status
                  </label>

                  <select
                    value={
                      form.status
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status:
                          e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >

                    <option value="SCHEDULED">
                      Scheduled
                    </option>

                    <option value="CONFIRMED">
                      Confirmed
                    </option>

                    <option value="COMPLETED">
                      Completed
                    </option>

                    <option value="CANCELLED">
                      Cancelled
                    </option>

                    <option value="RESCHEDULED">
                      Rescheduled
                    </option>

                  </select>

                </div>

              </div>

              {/* Notes */}

              <div>

                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Notes
                </label>

                <textarea
                  value={
                    form.notes
                  }
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notes:
                        e.target.value,
                    })
                  }
                  rows={4}
                  placeholder="Enter appointment notes..."
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

            </div>

            {/* Modal Footer */}

            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">

              <Button
                variant="secondary"
                onClick={() => {
                  setShowNew(false);
                  resetForm();
                }}
                disabled={saving}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                onClick={
                  handleSave
                }
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingAppointment
                    ? 'Update Appointment'
                    : 'Create Appointment'}
              </Button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

// ============================================================
// REPORTS MODULE
// ============================================================
// ============================================================
// REPORTS MODULE
// ============================================================

export function ReportsModule() {

  const reports = [
    {
      name: 'Project Report',
      icon: 'ðŸ¢',
      desc: 'Overview of all project activities and registrations',
    },

    {
      name: 'Client Report',
      icon: 'ðŸ‘¤',
      desc: 'Complete client data including CRM sync status',
    },

    {
      name: 'CRM Client Report',
      icon: 'ðŸ”—',
      desc: 'Builder CRM fetch history and sync statistics',
    },

    {
      name: 'Registration Report',
      icon: 'ðŸ“‹',
      desc: 'All registrations with payment and document status',
    },

    {
      name: 'Payment Report',
      icon: 'ðŸ’°',
      desc: 'Payment collection, UTR reconciliation and balance',
    },

    {
      name: 'Appointment Report',
      icon: 'ðŸ“…',
      desc: 'Appointment scheduling and completion statistics',
    },

    {
      name: 'User Attendance Report',
      icon: 'ðŸ•',
      desc: 'Employee check-in, check-out and attendance records',
    },

    {
      name: 'Expense Report',
      icon: 'ðŸ’³',
      desc: 'Project-wise expenses and reconciliation',
    },

  ];

  return (
    <div className="space-y-6">

      <SectionHeader
        title="Reports"
        subtitle="Generate and view MARS reports"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        {reports.map((report) => (

          <Card
            key={report.name}
            className="hover:shadow-md transition-shadow"
          >

            <div className="p-5">

              <div className="flex items-start gap-4">

                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-xl">
                  {report.icon}
                </div>

                <div className="flex-1">

                  <h3 className="text-sm font-semibold text-slate-800">
                    {report.name}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1 leading-5">
                    {report.desc}
                  </p>

                </div>

              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">

                <Button
                  variant="secondary"
                  size="sm"
                >
                  Generate Report
                </Button>

              </div>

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
      <SectionHeader
        title="Audit Log"
        subtitle="Track system activities and user actions"
      />

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-800">
            System Audit Trail
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {[
                  'Date & Time',
                  'User',
                  'Action',
                  'Module',
                  'Description',
                  'IP Address',
                ].map((column) => (
                  <th
                    key={column}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {[
                {
                  date: '14 Aug 2026 10:32 AM',
                  user: 'Admin',
                  action: 'LOGIN',
                  module: 'Authentication',
                  description: 'User logged into MARS',
                  ip: '127.0.0.1',
                },
                {
                  date: '14 Aug 2026 10:45 AM',
                  user: 'Project Manager',
                  action: 'CREATE',
                  module: 'Projects',
                  description: 'Created new project',
                  ip: '127.0.0.1',
                },
                {
                  date: '14 Aug 2026 11:05 AM',
                  user: 'Coordinator',
                  action: 'UPDATE',
                  module: 'Registration',
                  description: 'Updated registration details',
                  ip: '127.0.0.1',
                },
              ].map((log, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.date}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">
                    {log.user}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        log.action === 'CREATE'
                          ? 'success'
                          : log.action === 'UPDATE'
                          ? 'primary'
                          : 'gray'
                      }
                    >
                      {log.action}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.module}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {log.description}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">
                    {log.ip}
                  </td>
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
      <SectionHeader
        title="Activity Log"
        subtitle="Recent activity across the MARS application"
      />

      <Card>
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-800">
            Recent Activities
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {ACTIVITY_LOG && ACTIVITY_LOG.length > 0 ? (
            ACTIVITY_LOG.map((activity: any, index: number) => (
              <div
                key={activity.id ?? index}
                className="px-5 py-4 flex items-start gap-3 hover:bg-slate-50"
              >
                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
                  {index + 1}
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">
                    {activity.action ??
                      activity.description ??
                      'System activity'}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {activity.userName ??
                      activity.user ??
                      activity.actor ??
                      'System User'}
                  </p>

                  {(activity.timestamp || activity.date) && (
                    <p className="text-[10px] text-slate-400 mt-1">
                      {activity.timestamp ?? activity.date}
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="px-5 py-10 text-center text-sm text-slate-400">
              No activity records found.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}


// =========== USERS ===========
export function UsersModule() {
  const [showNewUser, setShowNewUser] = useState(false);

  const users = [
    {
      id: 1,
      name: 'Admin User',
      employeeCode: 'EMP001',
      role: 'Admin',
      email: 'admin@mars.com',
      status: 'Active',
    },
    {
      id: 2,
      name: 'Project Manager',
      employeeCode: 'EMP002',
      role: 'Project Manager',
      email: 'pm@mars.com',
      status: 'Active',
    },
    {
      id: 3,
      name: 'Project Coordinator',
      employeeCode: 'EMP003',
      role: 'Project Coordinator',
      email: 'coordinator@mars.com',
      status: 'Active',
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Users"
        subtitle="Manage MARS users and role access"
        actions={
          <Button
            variant="primary"
            onClick={() => setShowNewUser(true)}
          >
            + Add User
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {[
                  'Employee Code',
                  'Name',
                  'Role',
                  'Email',
                  'Status',
                  'Action',
                ].map((column) => (
                  <th
                    key={column}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">
                    {user.employeeCode}
                  </td>

                  <td className="px-4 py-3 text-xs font-medium text-slate-800">
                    {user.name}
                  </td>

                  <td className="px-4 py-3 text-xs text-slate-600">
                    {user.role}
                  </td>

                  <td className="px-4 py-3 text-xs text-slate-600">
                    {user.email}
                  </td>

                  <td className="px-4 py-3">
                    <Badge variant="success">{user.status}</Badge>
                  </td>

                  <td className="px-4 py-3">
                    <button className="text-xs text-blue-600 hover:underline">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {showNewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-lg">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Add New User
              </h3>

              <button
                onClick={() => setShowNewUser(false)}
                className="text-slate-400 hover:text-slate-600 text-xl"
              >
                Ã—
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {[
                'Employee Code',
                'First Name',
                'Last Name',
                'Email',
                'Phone',
              ].map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    {field}
                  </label>

                  <input
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={field}
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Role
                </label>

                <select className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                  <option>Admin</option>
                  <option>Project Manager</option>
                  <option>Project Coordinator</option>
                  <option>Team User</option>
                  <option>Accountant</option>
                </select>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowNewUser(false)}
              >
                Cancel
              </Button>

              <Button
                variant="primary"
                onClick={() => setShowNewUser(false)}
              >
                Create User
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}


// =========== SETTINGS ===========
export function SettingsModule() {
  const [activeTab, setActiveTab] = useState('General');

  const tabs = [
    'General',
    'Users & Roles',
    'Notifications',
    'CRM Integration',
    'Security',
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Settings"
        subtitle="Configure MARS application settings"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <Card className="p-2">
          <div className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  activeTab === tab
                    ? 'bg-blue-50 text-blue-700 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <div className="px-6 py-5 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-900">
              {activeTab}
            </h3>
          </div>

          <div className="px-6 py-6 space-y-5">
            {activeTab === 'General' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Application Name
                  </label>
                  <input
                    value="MARS"
                    readOnly
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Company Name
                  </label>
                  <input
                    placeholder="Enter company name"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <Button variant="primary">
                  Save Changes
                </Button>
              </>
            )}

            {activeTab === 'Users & Roles' && (
              <div className="text-sm text-slate-600">
                Configure role permissions and user access from the
                Users module.
              </div>
            )}

            {activeTab === 'Notifications' && (
              <div className="space-y-3">
                {[
                  'Email Notifications',
                  'Appointment Notifications',
                  'Payment Notifications',
                  'Registration Notifications',
                ].map((item) => (
                  <label
                    key={item}
                    className="flex items-center justify-between border border-slate-200 rounded-lg p-4"
                  >
                    <span className="text-sm text-slate-700">
                      {item}
                    </span>

                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4"
                    />
                  </label>
                ))}
              </div>
            )}

            {activeTab === 'CRM Integration' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    CRM API URL
                  </label>

                  <input
                    placeholder="https://crm.example.com/api"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    CRM API Key
                  </label>

                  <input
                    type="password"
                    placeholder="Enter API key"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <Button variant="primary">
                  Save CRM Configuration
                </Button>
              </div>
            )}

            {activeTab === 'Security' && (
              <div className="space-y-4">
                {[
                  'Require strong passwords',
                  'Enable session timeout',
                  'Enable audit logging',
                  'Restrict concurrent sessions',
                ].map((item) => (
                  <label
                    key={item}
                    className="flex items-center justify-between border border-slate-200 rounded-lg p-4"
                  >
                    <span className="text-sm text-slate-700">
                      {item}
                    </span>

                    <input
                      type="checkbox"
                      defaultChecked
                      className="w-4 h-4"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}




