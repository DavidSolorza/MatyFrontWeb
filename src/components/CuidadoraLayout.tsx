import { ReactNode } from 'react';
import { Calendar, FileImage, Home, Pill, Stethoscope } from 'lucide-react';

export type CuidadoraTab = 'today' | 'medications' | 'documents' | 'appointments' | 'consultation';

interface Props {
  activeTab: CuidadoraTab;
  onSelectTab: (tab: CuidadoraTab) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: CuidadoraTab; label: string; icon: typeof Home }[] = [
  { id: 'today', label: 'Hoy', icon: Home },
  { id: 'medications', label: 'Medicamentos', icon: Pill },
  { id: 'documents', label: 'Fórmulas PNG', icon: FileImage },
  { id: 'appointments', label: 'Citas y Reclamos', icon: Calendar },
  { id: 'consultation', label: 'Consulta Médica', icon: Stethoscope },
];

export function CuidadoraLayout({ activeTab, onSelectTab, children }: Props) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-col">
        <div className="space-y-6">
          <div className="px-2">
            <h1 className="text-xl font-bold text-slate-900">MonitoreoMaty</h1>
            <p className="text-xs text-teal-700 font-medium">Panel de Cuidadora</p>
          </div>
          <nav className="flex md:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                    active ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
