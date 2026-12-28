import { useState } from 'react';
import { CuidadoraLayout, CuidadoraTab } from './components/CuidadoraLayout';
import { AppointmentsView } from './features/appointments/AppointmentsView';
import { ConsultationView } from './features/consultation/ConsultationView';
import { DocumentsVaultView } from './features/documents/DocumentsVaultView';
import { MedicationsView } from './features/medications/MedicationsView';
import { TodayDashboardView } from './features/today/TodayDashboardView';

export function App() {
  const [tab, setTab] = useState<CuidadoraTab>('today');

  return (
    <CuidadoraLayout activeTab={tab} onSelectTab={setTab}>
      {tab === 'today' && <TodayDashboardView onGoToReminders={() => setTab('consultation')} />}
      {tab === 'medications' && <MedicationsView />}
      {tab === 'documents' && <DocumentsVaultView />}
      {tab === 'appointments' && <AppointmentsView />}
      {tab === 'consultation' && <ConsultationView />}
    </CuidadoraLayout>
  );
}
