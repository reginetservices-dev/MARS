import {
  type User,
  MOCK_REGISTRATIONS,
  CHART_REGISTRATION_TREND,
  CHART_PROJECT_STATUS,
  ROLE_LABELS,
} from '../data/mockData';

import {
  getDashboard,
  type DashboardData,
  type DashboardRegistration,
} from '../services/api';

import { useEffect, useState } from 'react';

import {
  KpiCard,
  Card,
  Badge,
  Avatar,
  SectionHeader,
} from '../components/ui';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface DashboardProps {
  user: User;
  onNavigate: (page: string) => void;
}

const PIE_COLORS = [
  '#10B981',
  '#2563EB',
  '#F59E0B',
  '#EF4444',
];

// ============================================================
// HELPERS
// ============================================================

function formatCurrency(value: number | string | undefined) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return '₹0';
  }

  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)}Cr`;
  }

  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)}L`;
  }

  return `₹${amount.toLocaleString('en-IN')}`;
}

function formatDate(value?: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatStatus(value?: string | null) {
  if (!value) {
    return '-';
  }

  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) =>
      char.toUpperCase(),
    );
}

function getBadgeVariant(status?: string | null) {
  const normalized = String(
    status ?? '',
  ).toLowerCase();

  if (
    normalized.includes('paid') ||
    normalized.includes('completed') ||
    normalized.includes('active') ||
    normalized.includes('confirmed') ||
    normalized === 'check_in'
  ) {
    return 'success' as const;
  }

  if (
    normalized.includes('pending') ||
    normalized.includes('partial') ||
    normalized.includes('scheduled') ||
    normalized.includes('draft')
  ) {
    return 'warning' as const;
  }

  if (
    normalized.includes('cancel') ||
    normalized.includes('reject') ||
    normalized.includes('failed')
  ) {
    return 'danger' as const;
  }

  return 'primary' as const;
}

function getClientName(
  client?: {
    firstName?: string;
    lastName?: string | null;
  } | null,
) {
  if (!client) {
    return 'Unknown Client';
  }

  return `${client.firstName ?? ''} ${
    client.lastName ?? ''
  }`.trim() || 'Unknown Client';
}

// ============================================================
// SUPER ADMIN DASHBOARD
// ============================================================

function SuperAdminDashboard({
  onNavigate,
}: {
  onNavigate: (p: string) => void;
}) {
  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getDashboard();

      setDashboard(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load dashboard',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Super Admin Dashboard"
          subtitle="Loading system overview..."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <div
                key={index}
                className="h-28 bg-white border border-slate-200 rounded-xl animate-pulse"
              />
            ),
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />

          <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
        </div>

        <div className="flex items-center justify-center py-6">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />

            <p className="text-sm text-slate-500">
              Loading dashboard data...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (error || !dashboard) {
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Super Admin Dashboard"
          subtitle="Unable to load dashboard"
        />

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 bg-red-100 rounded-lg flex items-center justify-center text-xl">
              ⚠️
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-800">
                Dashboard Error
              </h3>

              <p className="text-sm text-red-600 mt-1">
                {error ??
                  'Dashboard data is unavailable.'}
              </p>

              <button
                onClick={loadDashboard}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // ==========================================================
  // API DATA
  // ==========================================================

  const appointments =
    dashboard.appointments ?? [];

  const attendance =
    dashboard.attendance ?? [];

  const recentProjects =
    dashboard.recentProjects ?? [];

  const recentClients =
    dashboard.recentClients ?? [];

  const registrations =
    dashboard.registrations ?? [];

  const revenue =
    dashboard.revenue ?? {
      today: 0,
      monthly: 0,
    };

  const expenses =
    dashboard.expenses ?? {
      today: 0,
      monthly: 0,
    };

  const netProfit =
    dashboard.netProfit ?? {
      today: 0,
      monthly: 0,
    };

  // ==========================================================
  // REGISTRATION CHART
  // ==========================================================

  const registrationChartData =
    registrations.length > 0
      ? registrations.reduce<
          {
            month: string;
            registrations: number;
            target: number;
          }[]
        >((result, registration) => {
          const dateValue =
            registration.createdAt ??
            registration.date;

          if (!dateValue) {
            return result;
          }

          const date = new Date(dateValue);

          if (Number.isNaN(date.getTime())) {
            return result;
          }

          const month = date.toLocaleDateString(
            'en-IN',
            {
              month: 'short',
            },
          );

          const existing = result.find(
            (item) =>
              item.month === month,
          );

          if (existing) {
            existing.registrations += 1;
          } else {
            result.push({
              month,
              registrations: 1,
              target: 0,
            });
          }

          return result;
        }, [])
      : CHART_REGISTRATION_TREND;

  // ==========================================================
  // PROJECT STATUS CHART
  // ==========================================================

  const projectStatusMap =
    recentProjects.reduce<
      Record<string, number>
    >((result, project) => {
      const status =
        project.status || 'UNKNOWN';

      result[status] =
        (result[status] ?? 0) + 1;

      return result;
    }, {});

  const projectStatusData =
    Object.entries(projectStatusMap)
      .map(([name, value]) => ({
        name: formatStatus(name),
        value,
      }))
      .slice(0, 4);

  const finalProjectStatusData =
    projectStatusData.length > 0
      ? projectStatusData
      : CHART_PROJECT_STATUS;

  // ==========================================================
  // REVENUE DATA
  // ==========================================================

  const revenueChartData = [
    {
      month: 'Today',
      revenue:
        Number(revenue.today ?? 0) / 100000,
      expense:
        Number(expenses.today ?? 0) / 100000,
    },
    {
      month: 'Monthly',
      revenue:
        Number(revenue.monthly ?? 0) / 100000,
      expense:
        Number(expenses.monthly ?? 0) / 100000,
    },
  ];

  // ==========================================================
  // DASHBOARD
  // ==========================================================

  return (
    <div className="space-y-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <SectionHeader
        title="Super Admin Dashboard"
        subtitle="Complete system overview"
        actions={
          <div className="flex gap-2">
            <button
              className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              onClick={() => {
                window.print();
              }}
            >
              Export
            </button>

            <button
              className="px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
              onClick={() =>
                onNavigate('crm_search')
              }
            >
              + Fetch CRM Client
            </button>
          </div>
        }
      />

      {/* =====================================================
          KPI ROW 1
      ===================================================== */}

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">

        <KpiCard
          title="Total Projects"
          value={String(
            dashboard.totalProjects ?? 0,
          )}
          icon={
            <span className="text-blue-600 text-xl">
              🏗
            </span>
          }
          iconBg="bg-blue-50"
          onClick={() =>
            onNavigate('projects')
          }
        />

        <KpiCard
          title="Active Projects"
          value={String(
            dashboard.activeProjects ?? 0,
          )}
          icon={
            <span className="text-emerald-600 text-xl">
              ✅
            </span>
          }
          iconBg="bg-emerald-50"
          onClick={() =>
            onNavigate('projects')
          }
        />

        <KpiCard
          title="Total Clients"
          value={String(
            dashboard.totalClients ?? 0,
          )}
          icon={
            <span className="text-purple-600 text-xl">
              👤
            </span>
          }
          iconBg="bg-purple-50"
          onClick={() =>
            onNavigate('clients')
          }
        />

        <KpiCard
          title="CRM Clients"
          value="0"
          icon={
            <span className="text-indigo-600 text-xl">
              🔗
            </span>
          }
          iconBg="bg-indigo-50"
          onClick={() =>
            onNavigate('crm_dashboard')
          }
        />

        <KpiCard
          title="Today's Appointments"
          value={String(
            dashboard.appointmentsToday ?? 0,
          )}
          icon={
            <span className="text-cyan-600 text-xl">
              📅
            </span>
          }
          iconBg="bg-cyan-50"
          onClick={() =>
            onNavigate('appointments')
          }
        />

        <KpiCard
          title="Pending Registrations"
          value={String(
            registrations.filter(
              (registration) => {
                const status =
                  String(
                    registration.regStatus ??
                      '',
                  ).toLowerCase();

                return (
                  status.includes(
                    'pending',
                  ) ||
                  status.includes(
                    'scheduled',
                  )
                );
              },
            ).length,
          )}
          icon={
            <span className="text-amber-600 text-xl">
              ⏳
            </span>
          }
          iconBg="bg-amber-50"
          onClick={() =>
            onNavigate('registrations')
          }
        />

      </div>

      {/* =====================================================
          KPI ROW 2
      ===================================================== */}

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">

        <KpiCard
          title="Total Users"
          value={String(
            dashboard.totalUsers ?? 0,
          )}
          icon={
            <span className="text-slate-600 text-xl">
              👥
            </span>
          }
          iconBg="bg-slate-50"
          onClick={() =>
            onNavigate('users')
          }
        />

        <KpiCard
          title="Checked In"
          value={String(
            dashboard.checkedIn ?? 0,
          )}
          icon={
            <span className="text-emerald-600 text-xl">
              🟢
            </span>
          }
          iconBg="bg-emerald-50"
          onClick={() =>
            onNavigate('attendance')
          }
        />

        <KpiCard
          title="Today's Revenue"
          value={formatCurrency(
            revenue.today,
          )}
          icon={
            <span className="text-green-600 text-xl">
              💰
            </span>
          }
          iconBg="bg-green-50"
        />

        <KpiCard
          title="Expenses"
          value={formatCurrency(
            expenses.today,
          )}
          icon={
            <span className="text-red-600 text-xl">
              📉
            </span>
          }
          iconBg="bg-red-50"
        />

        <KpiCard
          title="Net Profit"
          value={formatCurrency(
            netProfit.today,
          )}
          icon={
            <span className="text-emerald-600 text-xl">
              📈
            </span>
          }
          iconBg="bg-emerald-50"
        />

      </div>

      {/* =====================================================
          CHARTS
      ===================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* =================================================
            REGISTRATION TREND
        ================================================= */}

        <Card className="lg:col-span-2 p-5">

          <div className="flex items-center justify-between mb-4">

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Registration Trend
              </h3>

              <p className="text-xs text-slate-500 mt-0.5">
                Registration activity
              </p>
            </div>

            <Badge variant="primary">
              2026
            </Badge>

          </div>

          <ResponsiveContainer
            width="100%"
            height={200}
          >
            <AreaChart
              data={registrationChartData}
            >

              <defs>
                <linearGradient
                  id="regGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#2563EB"
                    stopOpacity={0.15}
                  />

                  <stop
                    offset="95%"
                    stopColor="#2563EB"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
              />

              <XAxis
                dataKey="month"
                tick={{
                  fontSize: 11,
                  fill: '#94a3b8',
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fontSize: 11,
                  fill: '#94a3b8',
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  fontSize: 12,
                  border:
                    '1px solid #e2e8f0',
                }}
              />

              <Area
                type="monotone"
                dataKey="registrations"
                stroke="#2563EB"
                strokeWidth={2}
                fill="url(#regGrad)"
                name="Registrations"
              />

              {registrationChartData.some(
                (item) =>
                  item.target > 0,
              ) && (
                <Area
                  type="monotone"
                  dataKey="target"
                  stroke="#10B981"
                  strokeWidth={2}
                  fill="none"
                  strokeDasharray="5 5"
                  name="Target"
                />
              )}

            </AreaChart>
          </ResponsiveContainer>

        </Card>

        {/* =================================================
            PROJECT STATUS
        ================================================= */}

        <Card className="p-5">

          <h3 className="text-sm font-semibold text-slate-800 mb-4">
            Project Status
          </h3>

          <ResponsiveContainer
            width="100%"
            height={160}
          >
            <PieChart>

              <Pie
                data={finalProjectStatusData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={3}
                dataKey="value"
              >

                {finalProjectStatusData.map(
                  (_, index) => (
                    <Cell
                      key={index}
                      fill={
                        PIE_COLORS[
                          index %
                            PIE_COLORS.length
                        ]
                      }
                    />
                  ),
                )}

              </Pie>

              <Tooltip
                contentStyle={{
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />

            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-2 gap-2 mt-2">

            {finalProjectStatusData.map(
              (item, index) => (

                <div
                  key={item.name}
                  className="flex items-center gap-1.5"
                >

                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor:
                        PIE_COLORS[
                          index %
                            PIE_COLORS.length
                        ],
                    }}
                  />

                  <span className="text-xs text-slate-600 truncate">
                    {item.name}
                  </span>

                  <span className="text-xs font-semibold text-slate-800 ml-auto">
                    {item.value}
                  </span>

                </div>

              ),
            )}

          </div>

        </Card>

      </div>

      {/* =====================================================
          FINANCIAL CHART
      ===================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <Card className="p-5">

          <div className="flex items-center justify-between mb-4">

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Revenue vs Expense
              </h3>

              <p className="text-xs text-slate-500 mt-0.5">
                Amount in ₹ Lakhs
              </p>
            </div>

          </div>

          <ResponsiveContainer
            width="100%"
            height={200}
          >

            <BarChart
              data={revenueChartData}
              barGap={4}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#f1f5f9"
              />

              <XAxis
                dataKey="month"
                tick={{
                  fontSize: 11,
                  fill: '#94a3b8',
                }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fontSize: 11,
                  fill: '#94a3b8',
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(
                    value ?? 0,
                  ).toFixed(2)}L`
                }
                contentStyle={{
                  borderRadius: 8,
                  fontSize: 12,
                  border:
                    '1px solid #e2e8f0',
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: 12,
                }}
              />

              <Bar
                dataKey="revenue"
                fill="#2563EB"
                radius={[
                  4,
                  4,
                  0,
                  0,
                ]}
                name="Revenue"
              />

              <Bar
                dataKey="expense"
                fill="#EF4444"
                radius={[
                  4,
                  4,
                  0,
                  0,
                ]}
                name="Expense"
              />

            </BarChart>

          </ResponsiveContainer>

        </Card>

        {/* =================================================
            TODAY'S APPOINTMENTS
        ================================================= */}

        <Card className="p-4">

          <div className="flex items-center justify-between mb-3">

            <h3 className="text-sm font-semibold text-slate-800">
              Today's Appointments
            </h3>

            <button
              className="text-xs text-blue-600 cursor-pointer"
              onClick={() =>
                onNavigate(
                  'appointments',
                )
              }
            >
              View all →
            </button>

          </div>

          <div className="space-y-2">

            {appointments
              .slice(0, 4)
              .map((appointment) => (

                <div
                  key={appointment.id}
                  className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-lg"
                >

                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-sm">
                    📅
                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {getClientName(
                        appointment.client,
                      )}
                    </p>

                    <p className="text-[10px] text-slate-500 truncate">
                      {appointment.title}
                      {' · '}
                      {formatTime(
                        appointment.appointmentDate,
                      )}
                    </p>

                    <p className="text-[10px] text-slate-400 truncate">
                      {
                        appointment.project
                          ?.name
                      }
                    </p>

                  </div>

                  <Badge
                    variant={getBadgeVariant(
                      appointment.status,
                    )}
                  >
                    {formatStatus(
                      appointment.status,
                    )}
                  </Badge>

                </div>

              ))}

            {appointments.length ===
              0 && (
              <div className="py-8 text-center">

                <div className="text-2xl mb-2">
                  📅
                </div>

                <p className="text-xs text-slate-500">
                  No appointments today
                </p>

              </div>
            )}

          </div>

        </Card>

      </div>

      {/* =====================================================
          RECENT PROJECTS + ATTENDANCE
      ===================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* =================================================
            RECENT PROJECTS
        ================================================= */}

        <Card className="overflow-hidden">

          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Recent Projects
              </h3>

              <p className="text-xs text-slate-500 mt-0.5">
                Latest project activity
              </p>
            </div>

            <button
              className="text-xs text-blue-600 cursor-pointer"
              onClick={() =>
                onNavigate('projects')
              }
            >
              View all →
            </button>

          </div>

          <div className="divide-y divide-slate-100">

            {recentProjects
              .slice(0, 5)
              .map((project) => (

                <div
                  key={project.id}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50"
                >

                  <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                    🏗
                  </div>

                  <div className="flex-1 min-w-0">

                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {project.name}
                    </p>

                    <p className="text-[10px] text-slate-500 truncate">
                      {project.projectCode}
                      {' · '}
                      {project.location ??
                        'Location not available'}
                    </p>

                  </div>

                  <Badge
                    variant={getBadgeVariant(
                      project.status,
                    )}
                  >
                    {formatStatus(
                      project.status,
                    )}
                  </Badge>

                </div>

              ))}

            {recentProjects.length ===
              0 && (
              <div className="py-8 text-center">

                <p className="text-xs text-slate-500">
                  No projects available
                </p>

              </div>
            )}

          </div>

        </Card>

        {/* =================================================
            TEAM ATTENDANCE
        ================================================= */}

        <Card className="p-4">

          <div className="flex items-center justify-between mb-3">

            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Team Attendance
              </h3>

              <p className="text-xs text-slate-500 mt-0.5">
                Today's attendance activity
              </p>
            </div>

            <button
              className="text-xs text-blue-600 cursor-pointer"
              onClick={() =>
                onNavigate(
                  'attendance',
                )
              }
            >
              View all →
            </button>

          </div>

          <div className="space-y-2">

            {attendance
              .slice(0, 5)
              .map((record) => {

                const userName =
                  record.user
                    ? `${record.user.firstName} ${
                        record.user.lastName ??
                        ''
                      }`.trim()
                    : `User #${record.userId}`;

                const initials =
                  userName
                    .split(' ')
                    .filter(Boolean)
                    .map(
                      (part) =>
                        part[0],
                    )
                    .join('')
                    .slice(0, 2);

                return (
                  <div
                    key={record.id}
                    className="flex items-center gap-2.5"
                  >

                    <Avatar
                      initials={
                        initials || 'U'
                      }
                      size="sm"
                    />

                    <div className="flex-1 min-w-0">

                      <p className="text-xs font-medium text-slate-800 truncate">
                        {userName}
                      </p>

                      <p className="text-[10px] text-slate-400">
                        {formatStatus(
                          record.type,
                        )}
                        {' · '}
                        {formatTime(
                          record.timestamp,
                        )}
                      </p>

                    </div>

                    <Badge
                      variant={getBadgeVariant(
                        record.type,
                      )}
                    >
                      {formatStatus(
                        record.type,
                      )}
                    </Badge>

                  </div>
                );
              })}

            {attendance.length === 0 && (
              <div className="py-8 text-center">

                <div className="text-2xl mb-2">
                  🕘
                </div>

                <p className="text-xs text-slate-500">
                  No attendance records today
                </p>

              </div>
            )}

          </div>

        </Card>

      </div>

      {/* =====================================================
          RECENT CLIENTS
      ===================================================== */}

      <Card className="overflow-hidden">

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Recent Clients
            </h3>

            <p className="text-xs text-slate-500 mt-0.5">
              Recently added clients
            </p>
          </div>

          <button
            className="text-xs text-blue-600 cursor-pointer"
            onClick={() =>
              onNavigate('clients')
            }
          >
            View all →
          </button>

        </div>

        <div className="divide-y divide-slate-100">

          {recentClients
            .slice(0, 5)
            .map((client) => {

              const clientName =
                `${client.firstName ?? ''} ${
                  client.lastName ?? ''
                }`.trim() ||
                'Unnamed Client';

              const initials =
                clientName
                  .split(' ')
                  .filter(Boolean)
                  .map(
                    (part) => part[0],
                  )
                  .join('')
                  .slice(0, 2);

              return (
                <div
                  key={client.id}
                  className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50"
                >

                  <Avatar
                    initials={
                      initials || 'CL'
                    }
                    size="sm"
                  />

                  <div className="flex-1 min-w-0">

                    <p className="text-sm font-medium text-slate-800 truncate">
                      {clientName}
                    </p>

                    <p className="text-xs text-slate-500 truncate">
                      {client.clientCode}
                      {client.project?.name
                        ? ` · ${client.project.name}`
                        : ''}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-xs text-slate-600">
                      {client.phone ??
                        client.email ??
                        '-'}
                    </p>

                    <p className="text-[10px] text-slate-400">
                      {formatDate(
                        client.createdAt,
                      )}
                    </p>

                  </div>

                </div>
              );
            })}

          {recentClients.length ===
            0 && (
            <div className="py-8 text-center">

              <div className="text-2xl mb-2">
                👤
              </div>

              <p className="text-xs text-slate-500">
                No clients available
              </p>

            </div>
          )}

        </div>

      </Card>

      {/* =====================================================
          RECENT REGISTRATIONS
      ===================================================== */}

      <Card className="overflow-hidden">

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Recent Registrations
            </h3>

            <p className="text-xs text-slate-500 mt-0.5">
              Latest registration activity
            </p>
          </div>

          <button
            className="text-xs text-blue-600 cursor-pointer"
            onClick={() =>
              onNavigate(
                'registrations',
              )
            }
          >
            View all →
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm">

            <thead>

              <tr className="bg-slate-50 border-b border-slate-200">

                {[
                  'Reg ID',
                  'Client',
                  'Project',
                  'Unit',
                  'Agreement Value',
                  'Payment',
                  'Status',
                  'Date',
                ].map((column) => (

                  <th
                    key={column}
                    className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide"
                  >
                    {column}
                  </th>

                ))}

              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {registrations
                .slice(0, 10)
                .map(
                  (
                    registration,
                    index,
                  ) => (

                    <tr
                      key={
                        registration.id ??
                        index
                      }
                      className="hover:bg-slate-50 transition-colors"
                    >

                      <td className="px-4 py-3 text-xs font-mono text-blue-600">
                        {registration.id ??
                          '-'}
                      </td>

                      <td className="px-4 py-3 text-xs font-medium text-slate-800">
                        {registration.clientName ??
                          '-'}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {registration.project ??
                          '-'}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {registration.unit ??
                          '-'}
                      </td>

                      <td className="px-4 py-3 text-xs font-medium text-slate-800">
                        {typeof registration.agreementValue ===
                        'number'
                          ? formatCurrency(
                              registration.agreementValue,
                            )
                          : registration.agreementValue ??
                            '-'}
                      </td>

                      <td className="px-4 py-3">

                        <Badge
                          variant={getBadgeVariant(
                            registration.paymentStatus,
                          )}
                        >
                          {formatStatus(
                            registration.paymentStatus,
                          )}
                        </Badge>

                      </td>

                      <td className="px-4 py-3">

                        <Badge
                          variant={getBadgeVariant(
                            registration.regStatus,
                          )}
                        >
                          {formatStatus(
                            registration.regStatus,
                          )}
                        </Badge>

                      </td>

                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(
                          registration.date ??
                            registration.createdAt,
                        )}
                      </td>

                    </tr>

                  ),
                )}

              {registrations.length ===
                0 && (
                <tr>

                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center"
                  >

                    <div className="text-2xl mb-2">
                      📋
                    </div>

                    <p className="text-xs text-slate-500">
                      No registrations available
                    </p>

                  </td>

                </tr>
              )}

            </tbody>

          </table>

        </div>

      </Card>

    </div>
  );
}

// ============================================================
// TEAM USER DASHBOARD
// ============================================================

function TeamUserDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (p: string) => void;
}) {
  const firstName =
    user.name.split(' ')[0];

  const checkInTime = '09:42 AM';

  const elapsedH = 4;
  const elapsedM = 32;

  return (
    <div className="space-y-6">

      <SectionHeader
        title={`Good Morning, ${firstName} 👋`}
        subtitle="Today's Attendance"
      />

      <Card className="p-6">

        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">

          <div className="flex-1">

            <h3 className="text-base font-semibold text-slate-800 mb-4">
              Today's Attendance
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <div className="flex flex-col gap-1">

                <span className="text-xs text-slate-500">
                  Check-In
                </span>

                <span className="text-lg font-bold text-slate-900">
                  {checkInTime}
                </span>

              </div>

              <div className="flex flex-col gap-1">

                <span className="text-xs text-slate-500">
                  IP Address
                </span>

                <span className="text-sm font-semibold text-slate-700 font-mono">
                  103.xxx.xxx.45
                </span>

              </div>

              <div className="flex flex-col gap-1">

                <span className="text-xs text-slate-500">
                  Status
                </span>

                <Badge variant="success">
                  Checked In
                </Badge>

              </div>

              <div className="flex flex-col gap-1">

                <span className="text-xs text-slate-500">
                  Working Time
                </span>

                <span className="text-lg font-bold text-blue-600">
                  {elapsedH}h {elapsedM}m
                </span>

              </div>

            </div>

          </div>

          <button
            className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-sm transition-all cursor-pointer text-sm"
            onClick={() =>
              onNavigate(
                'my_attendance',
              )
            }
          >
            CHECK OUT
          </button>

        </div>

      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <KpiCard
          title="My Tasks Today"
          value="5"
          icon={
            <span className="text-blue-600 text-xl">
              📋
            </span>
          }
          iconBg="bg-blue-50"
        />

        <KpiCard
          title="Clients Handled"
          value="3"
          icon={
            <span className="text-purple-600 text-xl">
              👤
            </span>
          }
          iconBg="bg-purple-50"
          onClick={() =>
            onNavigate('clients')
          }
        />

        <KpiCard
          title="CRM Fetches"
          value="2"
          icon={
            <span className="text-indigo-600 text-xl">
              🔗
            </span>
          }
          iconBg="bg-indigo-50"
          onClick={() =>
            onNavigate('crm_search')
          }
        />

        <KpiCard
          title="Appointments"
          value="2"
          icon={
            <span className="text-amber-600 text-xl">
              📅
            </span>
          }
          iconBg="bg-amber-50"
          onClick={() =>
            onNavigate('appointments')
          }
        />

      </div>

    </div>
  );
}

// ============================================================
// ACCOUNTANT DASHBOARD
// ============================================================

function AccountantDashboard({
  onNavigate,
}: {
  onNavigate: (p: string) => void;
}) {
  return (
    <div className="space-y-6">

      <SectionHeader
        title="Accountant Dashboard"
        subtitle="Financial Overview"
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">

        <KpiCard
          title="Pending Payments"
          value="1"
          icon={
            <span className="text-amber-600 text-xl">
              ⏳
            </span>
          }
          iconBg="bg-amber-50"
        />

        <KpiCard
          title="Today's Collection"
          value="₹38L"
          change="6%"
          positive
          icon={
            <span className="text-emerald-600 text-xl">
              💰
            </span>
          }
          iconBg="bg-emerald-50"
        />

        <KpiCard
          title="Monthly Income"
          value="₹2.4Cr"
          change="11%"
          positive
          icon={
            <span className="text-blue-600 text-xl">
              📈
            </span>
          }
          iconBg="bg-blue-50"
        />

        <KpiCard
          title="Expenses"
          value="₹84L"
          icon={
            <span className="text-red-600 text-xl">
              📉
            </span>
          }
          iconBg="bg-red-50"
        />

        <KpiCard
          title="Net Profit"
          value="₹1.56Cr"
          change="8%"
          positive
          icon={
            <span className="text-green-600 text-xl">
              ✅
            </span>
          }
          iconBg="bg-green-50"
        />

        <KpiCard
          title="Reconciliation"
          value="2"
          icon={
            <span className="text-purple-600 text-xl">
              🔄
            </span>
          }
          iconBg="bg-purple-50"
        />

      </div>

    </div>
  );
}

// ============================================================
// GENERIC DASHBOARD
// ============================================================

function GenericDashboard({
  user,
  onNavigate,
}: {
  user: User;
  onNavigate: (p: string) => void;
}) {
  const firstName =
    user.name.split(' ')[0];

  const role =
    ROLE_LABELS[user.role];

  return (
    <div className="space-y-6">

      <SectionHeader
        title={`${role} Dashboard`}
        subtitle={`Welcome, ${firstName}`}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <KpiCard
          title="Assigned Projects"
          value="2"
          icon={
            <span className="text-blue-600 text-xl">
              🏗
            </span>
          }
          iconBg="bg-blue-50"
          onClick={() =>
            onNavigate('projects')
          }
        />

        <KpiCard
          title="Total Clients"
          value="3"
          icon={
            <span className="text-purple-600 text-xl">
              👤
            </span>
          }
          iconBg="bg-purple-50"
          onClick={() =>
            onNavigate('clients')
          }
        />

        <KpiCard
          title="Pending Registrations"
          value="1"
          icon={
            <span className="text-amber-600 text-xl">
              ⏳
            </span>
          }
          iconBg="bg-amber-50"
          onClick={() =>
            onNavigate('registrations')
          }
        />

        <KpiCard
          title="Appointments Today"
          value="3"
          icon={
            <span className="text-cyan-600 text-xl">
              📅
            </span>
          }
          iconBg="bg-cyan-50"
          onClick={() =>
            onNavigate('appointments')
          }
        />

      </div>

      <Card className="overflow-hidden">

        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">

          <h3 className="text-sm font-semibold text-slate-800">
            Recent Clients
          </h3>

          <button
            className="text-xs text-blue-600 cursor-pointer"
            onClick={() =>
              onNavigate('clients')
            }
          >
            View all →
          </button>

        </div>

        <div className="divide-y divide-slate-100">

          <div className="px-5 py-8 text-center text-xs text-slate-500">
            No recent clients available.
          </div>

        </div>

      </Card>

    </div>
  );
}

// ============================================================
// MAIN DASHBOARD
// ============================================================

export default function Dashboard({
  user,
  onNavigate,
}: DashboardProps) {

  if (user.role === 'super_admin') {
    return (
      <SuperAdminDashboard
        onNavigate={onNavigate}
      />
    );
  }

  if (user.role === 'team_user') {
    return (
      <TeamUserDashboard
        user={user}
        onNavigate={onNavigate}
      />
    );
  }

  if (user.role === 'accountant') {
    return (
      <AccountantDashboard
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <GenericDashboard
      user={user}
      onNavigate={onNavigate}
    />
  );
}