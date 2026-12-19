import { useState } from 'react';
import { MOCK_MARS_CLIENTS, MOCK_CRM_CLIENTS, type MARSClient } from '../data/mockData';
import { Button, Badge, SectionHeader, Input, Avatar, Card } from '../components/ui';

interface ClientsModuleProps {
  onNavigate: (page: string) => void;
}

function ClientList({ onSelect }: { onSelect: (c: MARSClient) => void }) {
  const [search, setSearch] = useState('');
  const filtered = MOCK_MARS_CLIENTS.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.marsId.toLowerCase().includes(search.toLowerCase()) ||
    c.pan.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <SectionHeader
        title="MARS Clients"
        subtitle={`${MOCK_MARS_CLIENTS.length} clients in system`}
        actions={<Button variant="primary" icon="🔗">Fetch from CRM</Button>}
      />

      <div className="flex gap-3">
        <Input placeholder="Search by name, MARS ID, PAN..." value={search} onChange={e => setSearch(e.target.value)} icon="🔍" className="flex-1" />
        <Button variant="secondary">Filters</Button>
        <Button variant="secondary">Export</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(client => (
          <div key={client.marsId} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer" onClick={() => onSelect(client)}>
            <div className="flex items-start gap-3 mb-4">
              <Avatar initials={client.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size="md" color="bg-blue-600" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">{client.name}</h3>
                <p className="text-xs text-slate-500">{client.marsId} · {client.crmId}</p>
              </div>
              <Badge variant="success">{client.syncStatus}</Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Project</span>
                <span className="font-medium text-slate-800">{client.project}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Unit</span>
                <span className="font-medium text-slate-800">{client.unit}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Agreement Value</span>
                <span className="font-semibold text-blue-600">{client.agreementValue}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">PAN</span>
                <span className="font-mono text-slate-700">{client.pan}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
              <span className="text-[10px] text-slate-400">Last sync: {client.lastSync}</span>
              <button className="text-xs text-blue-600 font-medium cursor-pointer">View Profile →</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClientProfile({ client, onBack, onNavigate }: { client: MARSClient; onBack: () => void; onNavigate: (p: string) => void }) {
  const crmData = MOCK_CRM_CLIENTS.find(c => c.crmId === client.crmId);
  const [activeTab, setActiveTab] = useState('overview');
  const tabs = ['Overview', 'Booking', 'Documents', 'Registration', 'Payments', 'Appointments'];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer">← Clients</button>
        <span className="text-slate-300">/</span>
        <span className="text-sm text-slate-900 font-medium">{client.name}</span>
      </div>

      {/* Profile Header Card */}
      <Card className="p-6">
        <div className="flex items-start gap-5 flex-wrap">
          <Avatar initials={client.name.split(' ').map(n => n[0]).join('').slice(0, 2)} size="lg" color="bg-blue-600" />
          <div className="flex-1">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{client.name}</h2>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <Badge variant="blue">MARS: {client.marsId}</Badge>
                  <Badge variant="gray">CRM: {client.crmId}</Badge>
                  <Badge variant="success">CRM Synced</Badge>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm">🔄 Refresh from CRM</Button>
                <Button variant="primary" size="sm" onClick={() => onNavigate('registrations')}>Start Registration</Button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-xs text-slate-500">Mobile</p>
                <p className="text-sm font-medium text-slate-800">{client.mobile}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="text-sm font-medium text-slate-800 truncate">{client.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">PAN</p>
                <p className="text-sm font-mono font-medium text-slate-800">{client.pan}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Last CRM Sync</p>
                <p className="text-sm font-medium text-slate-800">{client.lastSync}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${activeTab === tab.toLowerCase() ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-4">Personal Details</h4>
            <div className="space-y-3">
              {crmData && [
                { label: 'Full Name', value: crmData.name },
                { label: 'First Name', value: crmData.firstName },
                { label: 'Middle Name', value: crmData.middleName },
                { label: 'Last Name', value: crmData.lastName },
                { label: 'Date of Birth', value: crmData.dob },
                { label: 'PAN', value: crmData.pan },
                { label: 'Aadhaar', value: crmData.aadhaar },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800 text-right">{f.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-4">Booking Details</h4>
            <div className="space-y-3">
              {crmData && [
                { label: 'Booking ID', value: crmData.bookingId },
                { label: 'Project', value: crmData.project },
                { label: 'Unit', value: crmData.unit },
                { label: 'Configuration', value: crmData.configuration },
                { label: 'Agreement Value', value: crmData.agreementValue },
                { label: 'Booking Amount', value: crmData.bookingAmount },
                { label: 'Status', value: crmData.bookingStatus },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs border-b border-slate-50 pb-2">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800 text-right">{f.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-4">CRM Information</h4>
            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-xs"><span className="text-slate-500">Source</span><span className="font-medium text-slate-800">Builder CRM</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Sync Status</span><Badge variant="success">Successful</Badge></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Last Sync</span><span className="font-medium text-slate-800">{client.lastSync}</span></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">CRM ID</span><span className="font-mono text-blue-600">{client.crmId}</span></div>
            </div>
            <Button variant="outline" size="sm" className="w-full">🔄 Refresh From CRM</Button>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="secondary" size="sm" className="w-full" onClick={() => onNavigate('registrations')}>📋 Create Registration</Button>
                <Button variant="secondary" size="sm" className="w-full" onClick={() => onNavigate('appointments')}>📅 Schedule Appointment</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'documents' && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">Document Checklist</h3>
            <Button variant="primary" size="sm">Upload Document</Button>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { doc: 'PAN Card', status: 'uploaded' },
              { doc: 'Aadhaar Card', status: 'uploaded' },
              { doc: 'Photograph', status: 'uploaded' },
              { doc: 'Address Proof', status: 'verified' },
              { doc: 'Booking Form', status: 'verified' },
              { doc: 'Allotment Letter', status: 'pending' },
              { doc: 'Payment Receipt', status: 'pending' },
              { doc: 'Agreement Draft', status: 'pending' },
            ].map(d => (
              <div key={d.doc} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
                <span className="text-xl">{d.status === 'verified' ? '✅' : d.status === 'uploaded' ? '📄' : '📁'}</span>
                <span className="text-sm font-medium text-slate-800 flex-1">{d.doc}</span>
                <Badge variant={d.status === 'verified' ? 'success' : d.status === 'uploaded' ? 'primary' : 'gray'}>
                  {d.status}
                </Badge>
                <div className="flex gap-2">
                  {d.status !== 'pending' && <button className="text-xs text-blue-600 hover:underline cursor-pointer">Preview</button>}
                  <button className="text-xs text-blue-600 hover:underline cursor-pointer">Upload</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {(activeTab === 'registration' || activeTab === 'payments' || activeTab === 'appointments') && (
        <Card className="p-10 text-center">
          <span className="text-4xl mb-4 block">📋</span>
          <h3 className="text-base font-semibold text-slate-800 mb-2">No {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Yet</h3>
          <p className="text-sm text-slate-500 mb-4">Start the registration process for this client</p>
          <Button variant="primary" onClick={() => onNavigate('registrations')}>Create Registration</Button>
        </Card>
      )}
    </div>
  );
}

export default function ClientsModule({ onNavigate }: ClientsModuleProps) {
  const [selectedClient, setSelectedClient] = useState<MARSClient | null>(null);

  if (selectedClient) {
    return <ClientProfile client={selectedClient} onBack={() => setSelectedClient(null)} onNavigate={onNavigate} />;
  }
  return <ClientList onSelect={setSelectedClient} />;
}
