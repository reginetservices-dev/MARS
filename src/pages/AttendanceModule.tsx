import { useState, useEffect } from 'react';
import { MOCK_ATTENDANCE, type User, ROLE_LABELS } from '../data/mockData';
import { Button, Card, Badge, SectionHeader, KpiCard, Avatar } from '../components/ui';

interface AttendanceModuleProps {
  user: User;
  isAdmin?: boolean;
}

function useElapsed(checkInTime: string | null) {
  const [elapsed, setElapsed] = useState('');
  useEffect(() => {
    if (!checkInTime) return;
    const update = () => {
      const [hStr, mStr, period] = [checkInTime.slice(0, 2), checkInTime.slice(3, 5), checkInTime.slice(6)];
      let h = parseInt(hStr);
      const m = parseInt(mStr);
      if (period === 'PM' && h !== 12) h += 12;
      if (period === 'AM' && h === 12) h = 0;
      const checkIn = new Date();
      checkIn.setHours(h, m, 0);
      const now = new Date();
      const diff = Math.max(0, Math.floor((now.getTime() - checkIn.getTime()) / 1000));
      const eh = Math.floor(diff / 3600);
      const em = Math.floor((diff % 3600) / 60);
      setElapsed(`${String(eh).padStart(2, '0')}h ${String(em).padStart(2, '0')}m`);
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [checkInTime]);
  return elapsed;
}

function TeamUserAttendance({ user }: { user: User }) {
  const [checkedIn, setCheckedIn] = useState(true);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [showCheckOut, setShowCheckOut] = useState(false);
  const checkInTime = checkedIn ? '09:42 AM' : null;
  const elapsed = useElapsed(checkInTime);
  const myHistory = MOCK_ATTENDANCE.filter(a => a.userId === user.id);

  const handleCheckIn = () => {
    setCheckedIn(true);
    setShowCheckIn(false);
  };

  const handleCheckOut = () => {
    setCheckedIn(false);
    setShowCheckOut(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="My Attendance" subtitle={`${user.name} · ${ROLE_LABELS[user.role]}`} />

      {/* Main Attendance Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between flex-wrap gap-6">
          <div>
            <h3 className="text-base font-semibold text-slate-800 mb-1">Today's Attendance</h3>
            <p className="text-xs text-slate-500">Thursday, 14 August 2026</p>
          </div>
          <div>
            {checkedIn ? (
              <Button
                variant="danger"
                size="lg"
                onClick={() => setShowCheckOut(true)}
                className="font-bold tracking-wide"
              >
                ⏻ CHECK OUT
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={() => setShowCheckIn(true)}
                className="font-bold tracking-wide"
              >
                ▶ CHECK IN
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6 pt-6 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-500 mb-1">Check-In Time</p>
            <p className="text-xl font-bold text-slate-900">{checkedIn ? '09:42 AM' : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">IP Address</p>
            <p className="text-sm font-mono font-semibold text-slate-700">{checkedIn ? '103.xxx.xxx.45' : '—'}</p>
            <p className="text-[10px] text-slate-400">Windows / Chrome</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Status</p>
            <Badge variant={checkedIn ? 'success' : 'gray'}>{checkedIn ? 'Checked In' : 'Not Checked In'}</Badge>
          </div>
          <div>
            <p className="text-xs text-slate-500 mb-1">Working Time</p>
            <p className="text-xl font-bold text-blue-600">{checkedIn ? (elapsed || '04h 32m') : '—'}</p>
          </div>
        </div>
      </Card>

      {/* Check-In Modal */}
      {showCheckIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-sm p-6 m-4">
            <h3 className="text-base font-bold text-slate-900 mb-2">Confirm Check-In</h3>
            <p className="text-sm text-slate-500 mb-5">Your location and device details will be automatically captured.</p>
            <div className="space-y-2 mb-5">
              <div className="flex justify-between text-xs"><span className="text-slate-500">Date</span><span className="font-medium">14 Aug 2026</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Time</span><span className="font-medium">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">IP Address</span><span className="font-mono font-medium">103.xxx.xxx.45</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Device</span><span className="font-medium">Windows / Chrome</span></div>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowCheckIn(false)}>Cancel</Button>
              <Button variant="primary" className="flex-1" onClick={handleCheckIn}>✓ Check In</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Check-Out Modal */}
      {showCheckOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-sm p-6 m-4">
            <h3 className="text-base font-bold text-slate-900 mb-2">Confirm Check-Out</h3>
            <p className="text-sm text-slate-500 mb-5">Working hours will be calculated automatically.</p>
            <div className="space-y-2 mb-5">
              <div className="flex justify-between text-xs"><span className="text-slate-500">Check-In</span><span className="font-medium">09:42 AM</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Check-Out</span><span className="font-medium">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>
              <div className="flex justify-between text-xs border-t border-slate-100 pt-2"><span className="text-slate-500">Working Hours</span><span className="font-bold text-blue-600">{elapsed || '04h 32m'}</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">IP Address</span><span className="font-mono font-medium">103.xxx.xxx.45</span></div>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowCheckOut(false)}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={handleCheckOut}>⏻ Check Out</Button>
            </div>
          </Card>
        </div>
      )}

      {/* History */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-semibold text-slate-800">Attendance History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Date', 'Check-In', 'Check-In IP', 'Check-Out', 'Check-Out IP', 'Working Hours', 'Status'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { date: '14-Aug-2026', checkIn: '09:42 AM', checkInIp: '103.xxx.xxx.45', checkOut: null, checkOutIp: null, hours: null, status: 'checked_in' as const },
                ...myHistory.filter(a => a.date !== '14-Aug-2026'),
              ].map((a, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{a.date}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{a.checkIn || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{a.checkInIp || '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{a.checkOut || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{a.checkOutIp || '—'}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-blue-600">{'workingHours' in a ? (a.workingHours || '—') : '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.status === 'checked_in' ? 'success' : a.status === 'checked_out' ? 'primary' : a.status === 'incomplete' ? 'warning' : 'gray'}>
                      {a.status.replace(/_/g, ' ')}
                    </Badge>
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

function AdminAttendance() {
  const today = MOCK_ATTENDANCE.filter(a => a.date === '14-Aug-2026');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Team Attendance"
        subtitle="14 August 2026"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">Export</Button>
            <Button variant="primary" size="sm">View Reports</Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard title="Total Users" value="6" icon={<span className="text-slate-600 text-xl">👥</span>} iconBg="bg-slate-50" />
        <KpiCard title="Checked In" value="2" icon={<span className="text-emerald-600 text-xl">🟢</span>} iconBg="bg-emerald-50" />
        <KpiCard title="Checked Out" value="1" icon={<span className="text-blue-600 text-xl">✅</span>} iconBg="bg-blue-50" />
        <KpiCard title="Not Checked In" value="1" icon={<span className="text-red-600 text-xl">❌</span>} iconBg="bg-red-50" />
        <KpiCard title="Working Now" value="2" icon={<span className="text-amber-600 text-xl">⏰</span>} iconBg="bg-amber-50" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option>All Roles</option>
          <option>Team User</option>
          <option>Project Coordinator</option>
          <option>Project Manager</option>
          <option>Accountant</option>
        </select>
        <select className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option>Today</option>
          <option>Yesterday</option>
          <option>This Week</option>
          <option>This Month</option>
        </select>
        <select className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option>All Status</option>
          <option>Checked In</option>
          <option>Checked Out</option>
          <option>Not Checked In</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Employee', 'Role', 'Date', 'Check-In', 'Check-In IP', 'Check-Out', 'Check-Out IP', 'Working Hours', 'Status'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_ATTENDANCE.filter(a => a.date === '14-Aug-2026').map(a => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        initials={a.userName.split(' ').map(n => n[0]).join('')}
                        size="sm"
                        color={a.status === 'checked_in' ? 'bg-emerald-600' : a.status === 'not_checked_in' ? 'bg-slate-400' : 'bg-blue-600'}
                      />
                      <span className="text-xs font-semibold text-slate-800">{a.userName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{a.role}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{a.date}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{a.checkIn || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{a.checkInIp || '—'}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{a.checkOut || '—'}</td>
                  <td className="px-4 py-3 text-xs font-mono text-slate-500">{a.checkOutIp || '—'}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-blue-600">{a.workingHours || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.status === 'checked_in' ? 'success' : a.status === 'checked_out' ? 'primary' : a.status === 'not_checked_in' ? 'danger' : 'warning'}>
                      {a.status.replace(/_/g, ' ')}
                    </Badge>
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

export default function AttendanceModule({ user, isAdmin }: AttendanceModuleProps) {
  if (isAdmin || user.role === 'super_admin' || user.role === 'admin' || user.role === 'project_manager') {
    return <AdminAttendance />;
  }
  return <TeamUserAttendance user={user} />;
}
