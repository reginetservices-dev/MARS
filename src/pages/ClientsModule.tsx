import { useEffect, useMemo, useState } from 'react';
import {
  getClients,
  type Client,
  apiRequest,
} from '../services/api';

import {
  Button,
  Badge,
  SectionHeader,
  Input,
  Avatar,
  Card,
} from '../components/ui';

interface ClientsModuleProps {
  onNavigate: (page: string) => void;
}

// ============================================================
// CLIENT LIST
// ============================================================

function ClientList({
  onSelect,
}: {
  onSelect: (client: Client) => void;
}) {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  // ==========================================================
  // LOAD CLIENTS
  // ==========================================================

  async function loadClients() {
    try {
      setLoading(true);
      setError(null);

      const data = await getClients();

      setClients(data);
    } catch (err) {
      console.error('Failed to load clients:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load clients.',
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    loadClients();
  }, []);

  // ==========================================================
  // FETCH / SYNC FROM CRM
  // ==========================================================

  async function handleFetchFromCRM() {
    try {
      setSyncing(true);
      setError(null);
      setSuccessMessage(null);

      const result = await apiRequest<{
        success: boolean;
        endpointId: number;
        statusCode: number;
        totalFetched: number;
        created: number;
        updated: number;
        skipped: number;
        failed: number;
        message: string;
      }>('/crm/endpoints/1/sync', {
        method: 'POST',
      });

      if (!result.success) {
        throw new Error(
          result.message || 'CRM synchronization failed.',
        );
      }

      await loadClients();

      setSuccessMessage(
        `CRM sync completed. Fetched: ${result.totalFetched}, ` +
          `Created: ${result.created}, ` +
          `Updated: ${result.updated}, ` +
          `Skipped: ${result.skipped}, ` +
          `Failed: ${result.failed}.`,
      );

      window.setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (err) {
      console.error('CRM sync failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'CRM synchronization failed.',
      );
    } finally {
      setSyncing(false);
    }
  }

  // ==========================================================
  // SEARCH
  // ==========================================================

  const filteredClients = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) {
      return clients;
    }

    return clients.filter((client) => {
      const fullName =
        `${client.firstName} ${client.lastName ?? ''}`.toLowerCase();

      const clientCode =
        client.clientCode?.toLowerCase() || '';

      const email =
        client.email?.toLowerCase() || '';

      const phone =
        client.phone?.toLowerCase() || '';

      const address =
        client.address?.toLowerCase() || '';

      const projectName =
        client.project?.name?.toLowerCase() || '';

      const projectCode =
        client.project?.projectCode?.toLowerCase() || '';

      return (
        fullName.includes(searchValue) ||
        clientCode.includes(searchValue) ||
        email.includes(searchValue) ||
        phone.includes(searchValue) ||
        address.includes(searchValue) ||
        projectName.includes(searchValue) ||
        projectCode.includes(searchValue)
      );
    });
  }, [clients, search]);

  // ==========================================================
  // INITIALS
  // ==========================================================

  function getInitials(client: Client) {
    const first =
      client.firstName?.charAt(0).toUpperCase() || '';

    const last =
      client.lastName?.charAt(0).toUpperCase() || '';

    return `${first}${last}` || 'CL';
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div className="space-y-5">

      {/* ====================================================== */}
      {/* HEADER */}
      {/* ====================================================== */}

      <SectionHeader
        title="MARS Clients"
        subtitle={`${clients.length} clients in system`}
        actions={
          <Button
            variant="primary"
            icon="↻"
            onClick={handleFetchFromCRM}
            disabled={syncing}
          >
            {syncing
              ? 'Syncing CRM...'
              : 'Fetch from CRM'}
          </Button>
        }
      />

      {/* ====================================================== */}
      {/* SUCCESS */}
      {/* ====================================================== */}

      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <div className="flex items-center gap-2">
            <span className="font-semibold">
              ✓ Success
            </span>

            <span>{successMessage}</span>
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* ERROR */}
      {/* ====================================================== */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center justify-between gap-3">

            <div>
              <div className="font-semibold">
                Unable to load clients
              </div>

              <div className="mt-1">
                {error}
              </div>
            </div>

            <button
              type="button"
              onClick={loadClients}
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
            >
              Retry
            </button>

          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* SEARCH */}
      {/* ====================================================== */}

      <div className="flex gap-3">

        <Input
          placeholder="Search by name, client ID, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          icon="⌕"
          className="flex-1"
        />

        <Button variant="secondary">
          Filters
        </Button>

        <Button variant="secondary">
          Export
        </Button>

      </div>

      {/* ====================================================== */}
      {/* LOADING */}
      {/* ====================================================== */}

      {loading && (
        <Card className="p-10 text-center">
          <div className="text-sm text-slate-500">
            Loading clients...
          </div>
        </Card>
      )}

      {/* ====================================================== */}
      {/* EMPTY STATE */}
      {/* ====================================================== */}

      {!loading &&
        !error &&
        filteredClients.length === 0 && (
          <Card className="p-10 text-center">

            <div className="text-4xl mb-4">
              👤
            </div>

            <h3 className="text-base font-semibold text-slate-800 mb-2">
              {search
                ? 'No clients found'
                : 'No clients available'}
            </h3>

            <p className="text-sm text-slate-500 mb-4">
              {search
                ? 'Try changing your search criteria.'
                : 'Fetch customers from your Builder CRM to create MARS clients.'}
            </p>

            {!search && (
              <Button
                variant="primary"
                onClick={handleFetchFromCRM}
                disabled={syncing}
              >
                {syncing
                  ? 'Syncing CRM...'
                  : 'Fetch from CRM'}
              </Button>
            )}

          </Card>
        )}

      {/* ====================================================== */}
      {/* CLIENT GRID */}
      {/* ====================================================== */}

      {!loading &&
        filteredClients.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">

            {filteredClients.map((client) => {

              const fullName =
                `${client.firstName} ${client.lastName ?? ''}`.trim();

              return (
                <div
                  key={client.id}
                  className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer"
                  onClick={() => onSelect(client)}
                >

                  {/* CLIENT HEADER */}

                  <div className="flex items-start gap-3 mb-4">

                    <Avatar
                      initials={getInitials(client)}
                      size="md"
                      color="bg-blue-600"
                    />

                    <div className="flex-1 min-w-0">

                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {fullName}
                      </h3>

                      <p className="text-xs text-slate-500">
                        {client.clientCode}
                      </p>

                    </div>

                    <Badge variant="success">
                      Synced
                    </Badge>

                  </div>

                  {/* CLIENT INFORMATION */}

                  <div className="space-y-2">

                    <div className="flex justify-between gap-4 text-xs">

                      <span className="text-slate-500">
                        Project
                      </span>

                      <span className="font-medium text-slate-800 text-right">
                        {client.project?.name ||
                          `Project ${client.projectId}`}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4 text-xs">

                      <span className="text-slate-500">
                        Project Code
                      </span>

                      <span className="font-medium text-slate-800">
                        {client.project?.projectCode || '-'}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4 text-xs">

                      <span className="text-slate-500">
                        Phone
                      </span>

                      <span className="font-medium text-slate-800">
                        {client.phone || '-'}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4 text-xs">

                      <span className="text-slate-500">
                        Email
                      </span>

                      <span className="font-medium text-slate-800 truncate max-w-[180px]">
                        {client.email || '-'}
                      </span>

                    </div>

                    <div className="flex justify-between gap-4 text-xs">

                      <span className="text-slate-500">
                        Address
                      </span>

                      <span className="font-medium text-slate-800 text-right max-w-[180px]">
                        {client.address || '-'}
                      </span>

                    </div>

                  </div>

                  {/* FOOTER */}

                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">

                    <span className="text-[10px] text-slate-400">
                      Added:{' '}
                      {client.createdAt
                        ? new Date(
                            client.createdAt,
                          ).toLocaleDateString()
                        : '-'}
                    </span>

                    <button
                      type="button"
                      className="text-xs text-blue-600 font-medium cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(client);
                      }}
                    >
                      View Profile →
                    </button>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      {/* ====================================================== */}
      {/* RESULT COUNT */}
      {/* ====================================================== */}

      {!loading && clients.length > 0 && (
        <div className="text-xs text-slate-400">
          Showing {filteredClients.length} of{' '}
          {clients.length} clients
        </div>
      )}

    </div>
  );
}

// ============================================================
// CLIENT PROFILE
// ============================================================

function ClientProfile({
  client,
  onBack,
  onNavigate,
}: {
  client: Client;
  onBack: () => void;
  onNavigate: (page: string) => void;
}) {
  const [activeTab, setActiveTab] =
    useState('overview');

  const fullName =
    `${client.firstName} ${client.lastName ?? ''}`.trim();

  const initials =
    `${client.firstName?.charAt(0) || ''}${client.lastName?.charAt(0) || ''}`
      .toUpperCase() || 'CL';

  const tabs = [
    'Overview',
    'Booking',
    'Documents',
    'Registration',
    'Payments',
    'Appointments',
  ];

  // ==========================================================
  // TAB CONTENT
  // ==========================================================

  function renderOverview() {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <Card className="p-5">

          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Personal Information
          </h3>

          <div className="space-y-3">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Client Name
              </span>

              <span className="font-medium text-slate-800">
                {fullName}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Client Code
              </span>

              <span className="font-medium text-slate-800">
                {client.clientCode}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Email
              </span>

              <span className="font-medium text-slate-800">
                {client.email || '-'}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Phone
              </span>

              <span className="font-medium text-slate-800">
                {client.phone || '-'}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Address
              </span>

              <span className="font-medium text-slate-800 text-right max-w-[65%]">
                {client.address || '-'}
              </span>
            </div>

          </div>

        </Card>

        <Card className="p-5">

          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Project Information
          </h3>

          <div className="space-y-3">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Project
              </span>

              <span className="font-medium text-slate-800 text-right">
                {client.project?.name ||
                  `Project ${client.projectId}`}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Project Code
              </span>

              <span className="font-medium text-slate-800">
                {client.project?.projectCode || '-'}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Location
              </span>

              <span className="font-medium text-slate-800 text-right">
                {client.project?.location || '-'}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-slate-500">
                Added On
              </span>

              <span className="font-medium text-slate-800">
                {client.createdAt
                  ? new Date(
                      client.createdAt,
                    ).toLocaleDateString()
                  : '-'}
              </span>
            </div>

          </div>

        </Card>

      </div>
    );
  }

  function renderBooking() {
    return (
      <Card className="p-10 text-center">

        <div className="text-4xl mb-4">
          🏠
        </div>

        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Booking Information
        </h3>

        <p className="text-sm text-slate-500">
          Booking information will be displayed here
          when available from CRM.
        </p>

      </Card>
    );
  }

  function renderDocuments() {
    return (
      <Card className="p-10 text-center">

        <div className="text-4xl mb-4">
          📄
        </div>

        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Client Documents
        </h3>

        <p className="text-sm text-slate-500">
          Client documents will be available here.
        </p>

      </Card>
    );
  }

  function renderRegistration() {
    return (
      <Card className="p-10 text-center">

        <div className="text-4xl mb-4">
          📋
        </div>

        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Registration
        </h3>

        <p className="text-sm text-slate-500 mb-4">
          Start the registration process for this client.
        </p>

        <Button
          variant="primary"
          onClick={() =>
            onNavigate('registrations')
          }
        >
          Create Registration
        </Button>

      </Card>
    );
  }

  function renderPayments() {
    return (
      <Card className="p-10 text-center">

        <div className="text-4xl mb-4">
          💳
        </div>

        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Payments
        </h3>

        <p className="text-sm text-slate-500">
          Payment information will be displayed here
          when available.
        </p>

      </Card>
    );
  }

  function renderAppointments() {
    return (
      <Card className="p-10 text-center">

        <div className="text-4xl mb-4">
          📅
        </div>

        <h3 className="text-base font-semibold text-slate-800 mb-2">
          Appointments
        </h3>

        <p className="text-sm text-slate-500 mb-4">
          Client appointments will be displayed here.
        </p>

        <Button
          variant="primary"
          onClick={() =>
            onNavigate('appointments')
          }
        >
          Open Appointments
        </Button>

      </Card>
    );
  }

  function renderTabContent() {
    switch (activeTab) {
      case 'overview':
        return renderOverview();

      case 'booking':
        return renderBooking();

      case 'documents':
        return renderDocuments();

      case 'registration':
        return renderRegistration();

      case 'payments':
        return renderPayments();

      case 'appointments':
        return renderAppointments();

      default:
        return renderOverview();
    }
  }

  // ==========================================================
  // PROFILE UI
  // ==========================================================

  return (
    <div className="space-y-5">

      {/* ====================================================== */}
      {/* BACK BUTTON */}
      {/* ====================================================== */}

      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onBack}
          className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          ← Back to Clients
        </button>

      </div>

      {/* ====================================================== */}
      {/* CLIENT HEADER */}
      {/* ====================================================== */}

      <Card className="p-5">

        <div className="flex flex-col md:flex-row md:items-center gap-4">

          <Avatar
            initials={initials}
            size="lg"
            color="bg-blue-600"
          />

          <div className="flex-1">

            <div className="flex flex-wrap items-center gap-2">

              <h2 className="text-xl font-bold text-slate-900">
                {fullName}
              </h2>

              <Badge variant="success">
                Synced
              </Badge>

            </div>

            <div className="mt-1 text-sm text-slate-500">
              {client.clientCode}
            </div>

            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">

              <span>
                📞 {client.phone || '-'}
              </span>

              <span>
                ✉ {client.email || '-'}
              </span>

              <span>
                🏢 {client.project?.name ||
                  `Project ${client.projectId}`}
              </span>

            </div>

          </div>

        </div>

      </Card>

      {/* ====================================================== */}
      {/* TABS */}
      {/* ====================================================== */}

      <Card className="p-0 overflow-hidden">

        <div className="border-b border-slate-200 overflow-x-auto">

          <div className="flex min-w-max">

            {tabs.map((tab) => {

              const tabKey =
                tab.toLowerCase();

              const isActive =
                activeTab === tabKey;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() =>
                    setActiveTab(tabKey)
                  }
                  className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                  }`}
                >
                  {tab}
                </button>
              );
            })}

          </div>

        </div>

        <div className="p-5">
          {renderTabContent()}
        </div>

      </Card>

    </div>
  );
}

// ============================================================
// MAIN CLIENTS MODULE
// ============================================================

export default function ClientsModule({
  onNavigate,
}: ClientsModuleProps) {

  const [selectedClient, setSelectedClient] =
    useState<Client | null>(null);

  if (selectedClient) {
    return (
      <ClientProfile
        client={selectedClient}
        onBack={() =>
          setSelectedClient(null)
        }
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <ClientList
      onSelect={setSelectedClient}
    />
  );
}