import { useState } from 'react';
import { MOCK_REGISTRATIONS, type Registration } from '../data/mockData';
import { Button, Card, Badge, SectionHeader, StepIndicator, Input, Select } from '../components/ui';

interface RegModuleProps {
  onNavigate: (p: string) => void;
}

const REG_STATUS_LABELS: Record<Registration['regStatus'], string> = {
  draft: 'Draft',
  documents_pending: 'Docs Pending',
  payment_pending: 'Payment Pending',
  appointment_scheduled: 'Appt Scheduled',
  completed: 'Completed',
};

const PAY_STATUS_VARIANT: Record<Registration['paymentStatus'], 'success' | 'warning' | 'danger' | 'gray'> = {
  paid: 'success',
  partial: 'warning',
  pending: 'danger',
  reconciled: 'success',
};

function RegistrationList({ onSelect }: { onSelect: (r: Registration) => void }) {
  return (
    <div className="space-y-5">
      <SectionHeader
        title="Registrations"
        subtitle={`${MOCK_REGISTRATIONS.length} total registrations`}
        actions={<Button variant="primary">+ New Registration</Button>}
      />

      {/* Status summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: 3, color: 'bg-slate-50', tc: 'text-slate-700' },
          { label: 'Draft', value: 1, color: 'bg-slate-50', tc: 'text-slate-600' },
          { label: 'In Progress', value: 1, color: 'bg-amber-50', tc: 'text-amber-700' },
          { label: 'Scheduled', value: 1, color: 'bg-blue-50', tc: 'text-blue-700' },
          { label: 'Completed', value: 0, color: 'bg-emerald-50', tc: 'text-emerald-700' },
        ].map(s => (
          <Card key={s.label} className={`p-4 ${s.color}`}>
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.tc}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Reg ID', 'Client', 'Project', 'Unit', 'Agreement Value', 'Total Amount', 'Payment', 'Status', 'Date', 'Action'].map(c => (
                  <th key={c} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_REGISTRATIONS.map(reg => (
                <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-xs font-mono text-blue-600">{reg.id}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">{reg.clientName}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{reg.project}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{reg.unit}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-800">{reg.agreementValue}</td>
                  <td className="px-4 py-3 text-xs font-semibold text-blue-600">{reg.totalAmount}</td>
                  <td className="px-4 py-3"><Badge variant={PAY_STATUS_VARIANT[reg.paymentStatus]}>{reg.paymentStatus}</Badge></td>
                  <td className="px-4 py-3"><Badge variant={reg.regStatus === 'completed' ? 'success' : reg.regStatus === 'appointment_scheduled' ? 'primary' : 'warning'}>{REG_STATUS_LABELS[reg.regStatus]}</Badge></td>
                  <td className="px-4 py-3 text-xs text-slate-500">{reg.date}</td>
                  <td className="px-4 py-3">
                    <Button variant="ghost" size="sm" onClick={() => onSelect(reg)}>View</Button>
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

const REG_FLOW_STEPS = ['Case Details', 'Documents', 'Payment', 'Appointment', 'eRegistration', 'Completed'];

function RegistrationDetail({ reg, onBack }: { reg: Registration; onBack: () => void }) {
  const stepIndex = {
    draft: 0,
    documents_pending: 1,
    payment_pending: 2,
    appointment_scheduled: 3,
    completed: 5,
  }[reg.regStatus] ?? 0;

  const [currentStep, setCurrentStep] = useState(stepIndex);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer">← Registrations</button>
        <span className="text-slate-300">/</span>
        <span className="text-sm font-medium text-slate-900">{reg.id}</span>
      </div>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{reg.id}</h2>
            <p className="text-sm text-slate-500 mt-0.5">{reg.clientName} · {reg.project} · {reg.unit}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={PAY_STATUS_VARIANT[reg.paymentStatus]}>{reg.paymentStatus}</Badge>
            <Badge variant={reg.regStatus === 'completed' ? 'success' : 'primary'}>{REG_STATUS_LABELS[reg.regStatus]}</Badge>
          </div>
        </div>

        {/* Financial summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-5 pt-5 border-t border-slate-100">
          {[
            { label: 'Agreement Value', value: reg.agreementValue },
            { label: 'Reg Charges', value: reg.regCharges },
            { label: 'DHC Charges', value: reg.dhcCharges },
            { label: 'Other Charges', value: '₹0' },
            { label: 'Total Amount', value: reg.totalAmount },
          ].map(f => (
            <div key={f.label}>
              <p className="text-xs text-slate-500">{f.label}</p>
              <p className={`text-sm font-bold ${f.label === 'Total Amount' ? 'text-blue-600 text-base' : 'text-slate-800'}`}>{f.value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Step indicator */}
      <Card className="p-5">
        <div className="overflow-x-auto">
          <StepIndicator steps={REG_FLOW_STEPS} current={currentStep} />
        </div>
      </Card>

      {/* Step content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Documents */}
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">Documents</h3>
            <Button variant="primary" size="sm">Upload</Button>
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { doc: 'PAN Card', status: 'verified' },
              { doc: 'Aadhaar Card', status: 'verified' },
              { doc: 'Photograph', status: 'uploaded' },
              { doc: 'Booking Form', status: 'verified' },
              { doc: 'Allotment Letter', status: 'pending' },
              { doc: 'Payment Receipt', status: 'pending' },
            ].map(d => (
              <div key={d.doc} className="flex items-center gap-3 px-5 py-2.5">
                <span className="text-base">{d.status === 'verified' ? '✅' : d.status === 'uploaded' ? '📄' : '📁'}</span>
                <span className="text-xs font-medium text-slate-700 flex-1">{d.doc}</span>
                <Badge variant={d.status === 'verified' ? 'success' : d.status === 'uploaded' ? 'primary' : 'gray'} >{d.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Payment */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">Payment Status</h3>
          <div className="space-y-3">
            {[
              { label: 'Agreement Value', value: reg.agreementValue },
              { label: 'Registration Charges', value: reg.regCharges },
              { label: 'Stamp Duty', value: '₹2,50,000' },
              { label: 'DHC Charges', value: reg.dhcCharges },
              { label: 'Document Charges', value: '₹5,000' },
              { label: 'Total Amount', value: reg.totalAmount },
            ].map(f => (
              <div key={f.label} className={`flex justify-between text-xs ${f.label === 'Total Amount' ? 'font-bold text-sm border-t border-slate-200 pt-3 mt-3' : ''}`}>
                <span className="text-slate-500">{f.label}</span>
                <span className={`font-semibold ${f.label === 'Total Amount' ? 'text-blue-600' : 'text-slate-800'}`}>{f.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs font-semibold text-amber-700">Payment Status: {reg.paymentStatus.toUpperCase()}</p>
          </div>
          <Button variant="primary" size="sm" className="w-full mt-3">Update Payment</Button>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="secondary" onClick={onBack}>← Back to List</Button>
        {currentStep < 5 && (
          <Button variant="primary" onClick={() => setCurrentStep(s => Math.min(s + 1, 5))}>
            Next: {REG_FLOW_STEPS[currentStep + 1]} →
          </Button>
        )}
      </div>
    </div>
  );
}

export default function RegistrationModule({ onNavigate }: RegModuleProps) {
  const [selected, setSelected] = useState<Registration | null>(null);
  if (selected) return <RegistrationDetail reg={selected} onBack={() => setSelected(null)} />;
  return <RegistrationList onSelect={setSelected} />;
}
