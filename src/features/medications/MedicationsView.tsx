import { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, Check, Clock, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { AbuelaSyncPayload, Medication, TrafficLight } from '../../core/types/models';
import { formatConcentration, formatDoseUnit, stripLeadingZeros } from '../../core/utils/format.helper';
import { MedicationFormModal } from './MedicationFormModal';
import { ScheduleModal } from './ScheduleModal';

export function MedicationsView() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [filterLight, setFilterLight] = useState<'TODOS' | TrafficLight>('TODOS');
  const [sortBy, setSortBy] = useState<'TIME' | 'STOCK'>('TIME');
  const [showCreate, setShowCreate] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<Medication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Medication | null>(null);

  const load = useCallback(() => {
    Promise.all([
      apiRequest<Medication[]>('/medications'),
      apiRequest<AbuelaSyncPayload>('/sync/abuela'),
    ])
      .then(([list, sync]) => {
        const merged = list.map((m) => ({
          ...m,
          schedules:
            m.schedules ??
            sync.schedules
              .filter((s) => s.medicationId === m.id)
              .map((s) => ({ id: s.scheduleId, timeOfDay: s.timeOfDay, doseQuantity: s.doseQuantity, isActive: true })),
        }));
        setMeds(merged);
        setDraftStock(Object.fromEntries(merged.map((m) => [m.id, String(m.stockCurrent)])));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => { load(); }, [load]);

  const saveExactStock = async (med: Medication) => {
    const next = Math.max(0, Number(draftStock[med.id] || '0'));
    await apiRequest(`/medications/${med.id}`, { method: 'PATCH', body: JSON.stringify({ stockCurrent: next }) });
    load();
  };

  const removeMed = async (id: string) => {
    await apiRequest(`/medications/${id}`, { method: 'DELETE' });
    load();
  };

  const filtered = meds
    .filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) && (filterLight === 'TODOS' || m.trafficLight === filterLight))
    .sort((a, b) => {
      if (sortBy === 'STOCK') return (a.daysRemaining ?? 999) - (b.daysRemaining ?? 999);
      const tA = a.schedules?.[0]?.timeOfDay ?? '99:99';
      const tB = b.schedules?.[0]?.timeOfDay ?? '99:99';
      return tA.localeCompare(tB);
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar medicamento..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-sm" />
          </div>
          {([
            { id: 'TODOS', label: 'Todos' },
            { id: 'ROJO', label: 'Faltante (0)' },
            { id: 'AMARILLO', label: 'Por agotarse' },
            { id: 'VERDE', label: 'Suficiente' },
          ] as const).map((item) => (
            <button key={item.id} type="button" onClick={() => setFilterLight(item.id)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${filterLight === item.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => setSortBy(sortBy === 'TIME' ? 'STOCK' : 'TIME')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
            <ArrowUpDown className="w-3.5 h-3.5" /> {sortBy === 'TIME' ? 'Orden: Hora' : 'Orden: Stock'}
          </button>
        </div>

        <button type="button" onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 shadow-sm">
          <Plus className="w-4 h-4" /> Nuevo medicamento
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Pill className="w-6 h-6" />} title="No hay medicamentos" description="Crea el primer medicamento o ajusta los filtros de búsqueda." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-auto max-h-[68vh] shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10">
              <tr>
                <th className="p-4">Medicamento</th>
                <th className="p-4">Horarios</th>
                <th className="p-4">Stock actual</th>
                <th className="p-4">Días est.</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const draft = draftStock[m.id] ?? String(m.stockCurrent);
                const dirty = Number(draft || '0') !== m.stockCurrent;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="p-4">
                      <p className="font-semibold text-slate-900">{m.name}</p>
                      {m.dosageText && <p className="text-xs text-slate-500">{formatConcentration(m.dosageText)}</p>}
                      {m.trackingMode === 'INSULIN_PEN' && (
                        <p className="text-[11px] text-teal-700 mt-0.5">
                          Pluma {m.containerCapacity ?? 300} UI · purga {m.primingUnits ?? 2} UI · {m.inUseMaxDays ?? 28}d
                        </p>
                      )}
                      {m.trackingMode === 'DROP_BOTTLE' && (
                        <p className="text-[11px] text-teal-700 mt-0.5">
                          Gotas ({m.containerCapacity ?? 200} gotas) · {m.inUseMaxDays ?? 30}d
                        </p>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {(m.schedules ?? []).length === 0 ? (
                          <span className="text-xs text-slate-400">Sin horarios</span>
                        ) : (
                          m.schedules?.map((s) => (
                            <span key={s.id} className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium">
                              {s.timeOfDay.slice(0, 5)}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="inline-flex items-center gap-1.5">
                        <input inputMode="decimal" value={draft} onChange={(e) => setDraftStock({ ...draftStock, [m.id]: stripLeadingZeros(e.target.value) })} className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800" />
                        <span className="text-xs text-slate-500">{formatDoseUnit(Number(draft || '0'), m.unitType).replace(/^\d+(\.\d+)?\s*/, '')}</span>
                        {dirty && (
                          <button type="button" onClick={() => saveExactStock(m)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-600 text-white text-xs font-semibold">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-slate-600">{m.trackingMode === 'CONTAINER_ONLY' ? 'En uso' : (m.daysRemaining ?? '—')}</td>
                    <td className="p-4"><StatusBadge value={m.trafficLight} /></td>
                    <td className="p-4 text-right space-x-2">
                      <button type="button" onClick={() => setScheduleTarget(m)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-100">
                        <Clock className="w-3.5 h-3.5" /> Horario
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(m)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && <MedicationFormModal onClose={() => setShowCreate(false)} onSaved={load} />}
      {scheduleTarget && <ScheduleModal medicationId={scheduleTarget.id} medicationName={scheduleTarget.name} onClose={() => setScheduleTarget(null)} onSaved={load} />}
      {deleteTarget && <ConfirmDialog title={`¿Eliminar ${deleteTarget.name}?`} description="Se quitará del pastillero activo y dejará de sonar en la aplicación de la abuela." onCancel={() => setDeleteTarget(null)} onConfirm={() => { const id = deleteTarget.id; setDeleteTarget(null); void removeMed(id); }} />}
    </div>
  );
}
