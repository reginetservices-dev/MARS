import { useState } from 'react';
import { MOCK_CRM_CLIENTS, type CRMClient } from '../data/mockData';
import { Button, Card, Badge, SectionHeader, Input, Select, Spinner, ValidationItem, StepIndicator, Modal } from '../components/ui';

type CRMView = 'dashboard' | 'search' | 'results' | 'fetch_loading' | 'fetch_data' | 'validate' | 'duplicate_check' | 'client_created' | 'config' | 'sync';

interface CRMModuleProps {
  view: 'crm_dashboard' | 'crm_search' | 'crm_config' | 'crm_sync';
  onNavigate: (page: string) => void;
  onClientFetched?: (client: CRMClient) => void;
}

function CRMDashboard({ onNavigate }: { onNavigate: (v: string) => void }) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="CRM Dashboard"
        subtitle="Builder CRM Integration Overview"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon="🔄">Sync Now</Button>
            <Button variant="primary" icon="🔍" onClick={() => onNavigate('crm_search')}>Search Client</Button>
          </div>
        }
      />

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Connected CRM', value: '1', icon: '🔗', color: 'bg-blue-50', tc: 'text-blue-600' },
          { label: 'CRM Projects', value: '3', icon: '🏗', color: 'bg-indigo-50', tc: 'text-indigo-600' },
          { label: 'CRM Clients', value: '2,847', icon: '👤', color: 'bg-purple-50', tc: 'text-purple-600' },
          { label: 'Clients Synced', value: '42', icon: '✅', color: 'bg-emerald-50', tc: 'text-emerald-600' },
          { label: 'Pending Sync', value: '8', icon: '⏳', color: 'bg-amber-50', tc: 'text-amber-600' },
          { label: 'Failed Sync', value: '2', icon: '❌', color: 'bg-red-50', tc: 'text-red-600' },
          { label: 'CRM Bookings', value: '312', icon: '📋', color: 'bg-cyan-50', tc: 'text-cyan-600' },
          { label: 'Last Sync', value: '10:30 AM', icon: '🕐', color: 'bg-slate-50', tc: 'text-slate-600' },
        ].map(kpi => (
          <Card key={kpi.label} className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${kpi.color}`}>
              <span className={`text-xl ${kpi.tc}`}>{kpi.icon}</span>
            </div>
            <div>
              <p className="text-xs text-slate-500">{kpi.label}</p>
              <p className="text-xl font-bold text-slate-900">{kpi.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* CRM Connection Card */}
      <Card className="p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              🔗
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Builder CRM</h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="success">Connected</Badge>
                <Badge variant="primary">API Online</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">Last Sync: 14-Aug-2026 10:30 AM</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm">View Logs</Button>
            <Button variant="secondary" size="sm" onClick={() => onNavigate('crm_config')}>Configuration</Button>
            <Button variant="primary" size="sm">Sync Now</Button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          {[
            { label: 'API Endpoint', value: 'https://api.buildercrm.com/v3' },
            { label: 'Auth Type', value: 'OAuth 2.0' },
            { label: 'Sync Frequency', value: 'Every 30 minutes' },
          ].map(item => (
            <div key={item.label}>
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="text-sm font-medium text-slate-800 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent syncs */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Recent Sync Activity</h3>
          <button className="text-xs text-blue-600 cursor-pointer" onClick={() => onNavigate('crm_sync')}>View all →</button>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { time: '10:30 AM', action: 'Auto Sync', clients: 12, status: 'success' },
            { time: '10:00 AM', action: 'Auto Sync', clients: 8, status: 'success' },
            { time: '09:30 AM', action: 'Manual Sync', clients: 3, status: 'success' },
            { time: '09:00 AM', action: 'Auto Sync', clients: 0, status: 'failed' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
              <span className="text-xs text-slate-400 w-16">{s.time}</span>
              <span className="text-sm text-slate-700 flex-1">{s.action}</span>
              <span className="text-xs text-slate-500">{s.clients} clients</span>
              <Badge variant={s.status === 'success' ? 'success' : 'danger'}>{s.status}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function CRMClientSearch({ onNavigate }: { onNavigate: (v: string, client?: CRMClient) => void }) {
  const [searchBy, setSearchBy] = useState('mobile');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<CRMClient[]>([]);
  const [searched, setSearched] = useState(false);
  const [fetchingId, setFetchingId] = useState<string | null>(null);

  const doSearch = () => {
    setSearching(true);
    setSearched(false);
    setTimeout(() => {
      setResults(MOCK_CRM_CLIENTS);
      setSearching(false);
      setSearched(true);
    }, 1200);
  };

  const handleFetch = (client: CRMClient) => {
    setFetchingId(client.crmId);
    setTimeout(() => {
      onNavigate('fetch', client);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <SectionHeader title="CRM Client Search" subtitle="Search and fetch clients from Builder CRM" />

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Search By"
            value={searchBy}
            onChange={e => setSearchBy(e.target.value)}
            options={[
              { value: 'mobile', label: 'Mobile Number' },
              { value: 'name', label: 'Customer Name' },
              { value: 'crm_id', label: 'CRM Customer ID' },
              { value: 'pan', label: 'PAN Number' },
              { value: 'booking_id', label: 'Booking ID' },
              { value: 'unit', label: 'Flat/Unit Number' },
            ]}
          />
          <div className="md:col-span-2 flex items-end gap-3">
            <Input
              label="Search Value"
              placeholder={searchBy === 'mobile' ? 'Enter mobile number...' : `Enter ${searchBy.replace('_', ' ')}...`}
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="flex-1"
              onKeyDown={e => e.key === 'Enter' && doSearch()}
            />
            <Button variant="primary" icon="🔍" onClick={doSearch} className="mb-0">Search CRM</Button>
          </div>
        </div>

        {/* Search tips */}
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-xs text-slate-400">Try:</span>
          {['9876543210', 'Suresh Gupta', 'CRM-10042', 'BKG-78421'].map(tip => (
            <button key={tip} className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-md cursor-pointer hover:bg-blue-100" onClick={() => { setQuery(tip); }}>
              {tip}
            </button>
          ))}
        </div>
      </Card>

      {/* Loading */}
      {searching && <Card className="p-6"><Spinner label="Searching Builder CRM..." /></Card>}

      {/* Results */}
      {searched && !searching && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800">Search Results ({results.length} clients found)</h3>
            <Badge variant="primary">CRM Live Data</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  {['CRM ID', 'Customer Name', 'Mobile', 'Project', 'Booking ID', 'Unit', 'Status', 'Action'].map(col => (
                    <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map(client => (
                  <tr key={client.crmId} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-blue-600">{client.crmId}</td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{client.name}</p>
                        <p className="text-[10px] text-slate-400">{client.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{client.mobile}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{client.project}</td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-600">{client.bookingId}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">{client.unit}</td>
                    <td className="px-4 py-3"><Badge variant="success">{client.bookingStatus}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-xs text-blue-600 hover:underline cursor-pointer" onClick={() => handleFetch(client)}>View</button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleFetch(client)}
                          disabled={fetchingId === client.crmId}
                        >
                          {fetchingId === client.crmId ? '...' : 'Fetch'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Empty state */}
      {!searching && !searched && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <span className="text-6xl mb-4">🔍</span>
          <h3 className="text-base font-semibold text-slate-600 mb-1">Search CRM Clients</h3>
          <p className="text-sm text-slate-400">Enter a search query above to find clients from Builder CRM</p>
        </div>
      )}
    </div>
  );
}

function CRMFetchFlow({ client, onComplete }: { client: CRMClient; onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const steps = ['Fetch Data', 'Validate', 'Duplicate Check', 'Save to MARS'];

  const proceed = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep(s => s + 1);
    }, 1200);
  };

  if (step === 0 && !loading) {
    // Show fetched data
    return (
      <div className="space-y-6">
        <SectionHeader
          title="Client Data Retrieved"
          subtitle={`CRM ID: ${client.crmId}`}
          actions={<Badge variant="success">CRM Fetch Successful</Badge>}
        />
        <StepIndicator steps={steps} current={0} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Customer Information</h4>
            <div className="space-y-3">
              {[
                { label: 'CRM Customer ID', value: client.crmId },
                { label: 'Full Name', value: client.name },
                { label: 'Mobile', value: client.mobile },
                { label: 'Email', value: client.email },
                { label: 'PAN', value: client.pan },
                { label: 'Aadhaar', value: client.aadhaar },
                { label: 'Date of Birth', value: client.dob },
                { label: 'City', value: client.city },
                { label: 'State', value: client.state },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800 text-right max-w-[55%]">{f.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Booking Information</h4>
            <div className="space-y-3">
              {[
                { label: 'Booking ID', value: client.bookingId },
                { label: 'Booking Date', value: client.bookingDate },
                { label: 'Status', value: client.bookingStatus },
                { label: 'Agreement Value', value: client.agreementValue },
                { label: 'Booking Amount', value: client.bookingAmount },
                { label: 'Payment Status', value: client.paymentStatus },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800">{f.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Property Information</h4>
            <div className="space-y-3">
              {[
                { label: 'Project', value: client.project },
                { label: 'Developer', value: client.developer },
                { label: 'Building', value: client.building },
                { label: 'Wing', value: client.wing },
                { label: 'Floor', value: client.floor },
                { label: 'Unit', value: client.unit },
                { label: 'Configuration', value: client.configuration },
                { label: 'Carpet Area', value: client.carpetArea },
                { label: 'Saleable Area', value: client.saleableArea },
              ].map(f => (
                <div key={f.label} className="flex justify-between text-xs">
                  <span className="text-slate-500">{f.label}</span>
                  <span className="font-medium text-slate-800">{f.value}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex justify-between">
          <Button variant="secondary" onClick={onComplete}>← Back to Search</Button>
          <Button variant="primary" onClick={proceed}>Validate Data →</Button>
        </div>
      </div>
    );
  }

  if (loading) {
    const labels = ['', 'Validating client data...', 'Checking for duplicates...', 'Saving to MARS...'];
    return <div className="py-20"><Spinner label={labels[step] || 'Processing...'} /></div>;
  }

  if (step === 1) {
    return (
      <div className="space-y-6">
        <SectionHeader title="Data Validation" subtitle="Verifying client information" />
        <StepIndicator steps={steps} current={1} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ValidationItem field="Customer Name" value={client.name} status="valid" />
          <ValidationItem field="Mobile Number" value={client.mobile} status="valid" />
          <ValidationItem field="Email Address" value={client.email} status="warning" />
          <ValidationItem field="PAN Number" value={client.pan} status="valid" />
          <ValidationItem field="Project" value={client.project} status="valid" />
          <ValidationItem field="Booking ID" value={client.bookingId} status="valid" />
          <ValidationItem field="Unit Number" value={client.unit} status="valid" />
          <ValidationItem field="Agreement Value" value={client.agreementValue} status="valid" />
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3 text-sm text-amber-700">
          <strong>1 Warning:</strong> Email address format has a minor issue. You may proceed with caution.
        </div>
        <div className="flex justify-between">
          <Button variant="secondary" onClick={() => setStep(0)}>← Back</Button>
          <Button variant="primary" onClick={proceed}>Check for Duplicates →</Button>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="space-y-6">
        <SectionHeader title="Duplicate Check" subtitle="No duplicate records found" />
        <StepIndicator steps={steps} current={2} />
        <Card className="p-6 border-emerald-200 bg-emerald-50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-2xl">✓</div>
            <div>
              <h3 className="text-base font-semibold text-emerald-800">No Duplicate Found</h3>
              <p className="text-sm text-emerald-600">This client does not exist in MARS. Safe to proceed.</p>
              <div className="flex gap-3 mt-2 text-xs text-emerald-700">
                <span>CRM ID: ✓ Unique</span>
                <span>PAN: ✓ Unique</span>
                <span>Mobile: ✓ Unique</span>
                <span>Booking ID: ✓ Unique</span>
              </div>
            </div>
          </div>
        </Card>
        <div className="flex justify-between">
          <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
          <Button variant="primary" onClick={proceed}>Save to MARS →</Button>
        </div>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-4xl mb-6 shadow-sm">✓</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Client Successfully Saved to MARS</h2>
          <p className="text-slate-500 mb-2">MARS Client ID: <strong className="text-blue-600">MARS-004</strong></p>
          <p className="text-slate-500 mb-6">CRM Sync: <Badge variant="success">Successful</Badge></p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onComplete}>Search Another Client</Button>
            <Button variant="primary" onClick={onComplete}>View Client Profile →</Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

function CRMConfig() {
  const [authType, setAuthType] = useState('oauth');
  const [showSecret, setShowSecret] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CRM Configuration"
        subtitle="Configure Builder CRM API connection"
        actions={
          <div className="flex gap-2">
            <Button variant="danger" size="sm">Disconnect</Button>
            <Button variant="secondary" size="sm">Test Connection</Button>
            <Button variant="primary" size="sm" onClick={handleSave}>Save Configuration</Button>
          </div>
        }
      />

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-3 text-sm text-emerald-700 font-medium">
          ✓ Configuration saved successfully. Connection: Active
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Connection Settings</h3>
          <Input label="CRM Name" defaultValue="Builder CRM Pro" />
          <Input label="Base API URL" defaultValue="https://api.buildercrm.com/v3" />
          <Select label="API Type" options={[{ value: 'rest', label: 'REST API' }, { value: 'soap', label: 'SOAP' }, { value: 'graphql', label: 'GraphQL' }]} />
          <Select
            label="Authentication Type"
            value={authType}
            onChange={e => setAuthType(e.target.value)}
            options={[
              { value: 'oauth', label: 'OAuth 2.0' },
              { value: 'api_key', label: 'API Key' },
              { value: 'jwt', label: 'JWT' },
              { value: 'basic', label: 'Basic Authentication' },
            ]}
          />
          <Select label="Environment" options={[{ value: 'prod', label: 'Production' }, { value: 'staging', label: 'Staging' }, { value: 'dev', label: 'Development' }]} />
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Credentials</h3>
          {authType === 'oauth' && (
            <>
              <Input label="Client ID" defaultValue="crm_client_7842xp91" />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Client Secret</label>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    defaultValue="••••••••••••••••••••"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm pr-16 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 cursor-pointer"
                  >
                    {showSecret ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              <Input label="Access Token" type="password" defaultValue="••••••••••••••••••••" />
            </>
          )}
          {authType === 'api_key' && <Input label="API Key" type="password" defaultValue="••••••••••••••••••••" />}
          <Input label="Sync Frequency (minutes)" type="number" defaultValue="30" />
          <div className="flex items-center gap-3 mt-2">
            <input type="checkbox" id="active" defaultChecked className="w-4 h-4 accent-blue-600" />
            <label htmlFor="active" className="text-sm text-slate-700">Connection Active</label>
          </div>
        </Card>
      </div>
    </div>
  );
}

function SyncHistory() {
  const syncs = [
    { time: '14-Aug-2026 10:30 AM', type: 'Auto', clients: 12, duration: '8s', status: 'success' },
    { time: '14-Aug-2026 10:00 AM', type: 'Auto', clients: 8, duration: '6s', status: 'success' },
    { time: '14-Aug-2026 09:30 AM', type: 'Manual', clients: 3, duration: '4s', status: 'success' },
    { time: '14-Aug-2026 09:00 AM', type: 'Auto', clients: 0, duration: '30s', status: 'failed' },
    { time: '13-Aug-2026 10:30 PM', type: 'Auto', clients: 22, duration: '14s', status: 'success' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader title="Sync History" subtitle="CRM data synchronization logs" />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {['Date & Time', 'Sync Type', 'Clients Synced', 'Duration', 'Status', 'Action'].map(c => (
                <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {syncs.map((s, i) => (
              <tr key={i} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-xs text-slate-700">{s.time}</td>
                <td className="px-4 py-3"><Badge variant="gray">{s.type}</Badge></td>
                <td className="px-4 py-3 text-xs font-semibold text-slate-800">{s.clients}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{s.duration}</td>
                <td className="px-4 py-3"><Badge variant={s.status === 'success' ? 'success' : 'danger'}>{s.status}</Badge></td>
                <td className="px-4 py-3"><button className="text-xs text-blue-600 hover:underline cursor-pointer">View Log</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export default function CRMModule({ view, onNavigate, onClientFetched }: CRMModuleProps) {
  const [fetchedClient, setFetchedClient] = useState<CRMClient | null>(null);
  const [subView, setSubView] = useState<'list' | 'fetch'>('list');

  const handleNavFromSearch = (v: string, client?: CRMClient) => {
    if (v === 'fetch' && client) {
      setFetchedClient(client);
      setSubView('fetch');
    }
  };

  const handleFetchComplete = () => {
    setSubView('list');
    setFetchedClient(null);
    if (onClientFetched && fetchedClient) onClientFetched(fetchedClient);
  };

  if (view === 'crm_config') return <CRMConfig />;
  if (view === 'crm_sync') return <SyncHistory />;
  if (view === 'crm_dashboard') return <CRMDashboard onNavigate={onNavigate} />;

  // crm_search
  if (subView === 'fetch' && fetchedClient) {
    return <CRMFetchFlow client={fetchedClient} onComplete={handleFetchComplete} />;
  }
  return <CRMClientSearch onNavigate={handleNavFromSearch} />;
}
