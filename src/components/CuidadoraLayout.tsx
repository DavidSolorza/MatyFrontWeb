import { ReactNode, useEffect, useState } from 'react';
import { Calendar, FileImage, Home, Pill, Stethoscope, Wifi, WifiOff } from 'lucide-react';
import { apiRequest } from '../core/http/http.client';

export type CuidadoraTab = 'today' | 'medications' | 'documents' | 'appointments' | 'consultation';

interface Props {
  activeTab: CuidadoraTab;
  onSelectTab: (tab: CuidadoraTab) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: CuidadoraTab; label: string; icon: typeof Home }[] = [
  { id: 'today', label: 'Hoy', icon: Home },
  { id: 'medications', label: 'Pastillero y Stock', icon: Pill },
  { id: 'documents', label: 'Fórmulas PNG', icon: FileImage },
  { id: 'appointments', label: 'Citas y Reclamos', icon: Calendar },
  { id: 'consultation', label: 'Consulta y Notas', icon: Stethoscope },
];

export function CuidadoraLayout({ activeTab, onSelectTab, children }: Props) {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    apiRequest<{ status: string }>('/health')
      .then(() => setOnline(true))
      .catch(() => setOnline(false));
  }, []);

  const currentLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Panel';
  const todayLabel = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="min-h-screen bg-canvas flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="px-2 pt-1 flex items-center gap-2.5">
            <img src="/icon.png" alt="monitoreoMaty" className="w-8 h-8 rounded-lg shadow-sm" />
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight">monitoreoMaty</h1>
              <p className="text-xs text-teal-700 font-semibold">Panel de Cuidadora</p>
            </div>
          </div>
          <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          {online ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-slate-700 font-medium">Servidor conectado</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span className="text-slate-500">Sin conexión al servidor</span>
            </>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/80 backdrop-blur border-b border-slate-200 px-6 md:px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{currentLabel}</h2>
            <p className="text-xs text-slate-500 capitalize">{todayLabel}</p>
          </div>
        </header>
        <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
