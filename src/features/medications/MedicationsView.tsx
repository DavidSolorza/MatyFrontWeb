import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { Medication, TrafficLight } from '../../core/types/models';

const BADGE_STYLE: Record<TrafficLight, string> = {
  VERDE: 'bg-green-100 text-green-800',
  AMARILLO: 'bg-amber-100 text-amber-800',
  ROJO: 'bg-red-100 text-red-800',
};

export function MedicationsView() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [name, setName] = useState('');
  const [dosageText, setDosageText] = useState('');
  const [stockCurrent, setStockCurrent] = useState(30);
  const [stockMinAlert, setStockMinAlert] = useState(5);
  const [unitType, setUnitType] = useState('tabletas');
  const [scheduleMedId, setScheduleMedId] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('08:00');

  const load = useCallback(() => {
    apiRequest<Medication[]>('/medications').then(setMeds).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/medications', {
      method: 'POST',
      body: JSON.stringify({ name, dosageText, stockCurrent, stockMinAlert, unitType }),
    });
    setName('');
    setDosageText('');
    load();
  };

  const handleAddSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!scheduleMedId) return;
    await apiRequest(`/medications/${scheduleMedId}/schedules`, {
      method: 'POST',
      body: JSON.stringify({ timeOfDay, doseQuantity: 1 }),
    });
    setScheduleMedId('');
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Pastillero e Inventario</h2>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
        <div className="md:col-span-2">
          <label className="text-xs font-medium text-slate-600">Medicamento</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Losartán" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600">Dosis</label>
          <input required value={dosageText} onChange={(e) => setDosageText(e.target.value)} placeholder="50 mg" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600">Stock</label>
          <input type="number" min={0} value={stockCurrent} onChange={(e) => setStockCurrent(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600">Unidad</label>
          <input required value={unitType} onChange={(e) => setUnitType(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium">
          <Plus className="w-4 h-4" /> Guardar
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="p-4">Medicamento</th>
              <th className="p-4">Dosis</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Días est.</th>
              <th className="p-4">Semáforo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {meds.map((m) => (
              <tr key={m.id}>
                <td className="p-4 font-semibold text-slate-900">{m.name}</td>
                <td className="p-4 text-slate-700">{m.dosageText}</td>
                <td className="p-4 text-slate-700">{m.stockCurrent} {m.unitType}</td>
                <td className="p-4 text-slate-700">{m.daysRemaining ?? '—'}</td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${BADGE_STYLE[m.trafficLight]}`}>
                    {m.trafficLight}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleAddSchedule} className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="text-xs font-medium text-slate-600">Agregar horario a medicamento</label>
          <select value={scheduleMedId} onChange={(e) => setScheduleMedId(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm">
            <option value="">Seleccionar...</option>
            {meds.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600">Hora</label>
          <input type="time" value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium">
          Agregar horario
        </button>
      </form>
    </div>
  );
}
