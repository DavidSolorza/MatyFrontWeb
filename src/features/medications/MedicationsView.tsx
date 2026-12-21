import { useCallback, useEffect, useState } from 'react';
import { Check, Clock, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { Medication, TrafficLight } from '../../core/types/models';
import { MedicationFormModal } from './MedicationFormModal';
import { ScheduleModal } from './ScheduleModal';

export function MedicationsView() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [draftStock, setDraftStock] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [filterLight, setFilterLight] = useState<'TODOS' | TrafficLight>('TODOS');
  const [showCreate, setShowCreate] = useState(false);
  const [scheduleTarget, setScheduleTarget] = useState<Medication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Medication | null>(null);

  const load = useCallback(() => {
    apiRequest<Medication[]>('/medications')
      .then((list) => {
        setMeds(list);
        setDraftStock(Object.fromEntries(list.map((m) => [m.id, m.stockCurrent])));
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveExactStock = async (med: Medication) => {
    const next = Math.max(0, Number(draftStock[med.id] ?? med.stockCurrent));
    await apiRequest(`/medications/${med.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ stockCurrent: next }),
    });
    load();
  };

  const removeMed = async (id: string) => {
    await apiRequest(`/medications/${id}`, { method: 'DELETE' });
    load();
  };

  const filtered = meds.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
    const matchesLight = filterLight === 'TODOS' || m.trafficLight === filterLight;
    return matchesSearch && matchesLight;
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
            { id: 'ROJO', label: 'Faltante (≤ 3 días)' },
            { id: 'AMARILLO', label: 'Por acabarse (4–7 días)' },
            { id: 'VERDE', label: 'Suficiente (+7 días)' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilterLight(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                filterLight === item.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button type="button" onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 shadow-sm">
          <Plus className="w-4 h-4" /> Nuevo medicamento
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<Pill className="w-6 h-6" />} title="No hay medicamentos" description="Crea el primer medicamento o ajusta los filtros de búsqueda." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="p-4">Medicamento</th>
                <th className="p-4">Dosis</th>
                <th className="p-4">Cantidad actual (editar directo)</th>
                <th className="p-4">Días est.</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => {
                const draft = draftStock[m.id] ?? m.stockCurrent;
                const dirty = draft !== m.stockCurrent;
                return (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="p-4 font-semibold text-slate-900">{m.name}</td>
                    <td className="p-4 text-slate-600">{m.dosageText}</td>
                    <td className="p-4">
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          value={draft}
                          onChange={(e) => setDraftStock({ ...draftStock, [m.id]: Number(e.target.value) })}
                          className="w-20 px-2.5 py-1 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800"
                        />
                        <span className="text-xs text-slate-500">{m.unitType}</span>
                        {dirty && (
                          <button type="button" onClick={() => saveExactStock(m)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700">
                            <Check className="w-3.5 h-3.5" /> Aplicar
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-slate-600">{m.daysRemaining ?? '—'}</td>
                    <td className="p-4"><StatusBadge value={m.stockCurrent <= 0 ? 'AGOTADO' : m.trafficLight} /></td>
                    <td className="p-4 text-right space-x-2">
                      <button type="button" onClick={() => setScheduleTarget(m)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-100">
                        <Clock className="w-3.5 h-3.5" /> Horario
                      </button>
                      <button type="button" onClick={() => setDeleteTarget(m)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
      {deleteTarget && (
        <ConfirmDialog
          title={`¿Eliminar ${deleteTarget.name}?`}
          description="Se quitará del pastillero activo y dejará de sonar en la aplicación de la abuela."
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => { const id = deleteTarget.id; setDeleteTarget(null); void removeMed(id); }}
        />
      )}
    </div>
  );
}
