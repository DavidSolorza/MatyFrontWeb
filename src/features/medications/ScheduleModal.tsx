import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { computeScheduleTimes } from './schedule.helper';

interface ScheduleRow {
  id: string;
  timeOfDay: string;
  doseQuantity: number;
  isActive: boolean;
}

interface Props {
  medicationId: string;
  medicationName: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ScheduleModal({ medicationId, medicationName, onClose, onSaved }: Props) {
  const [existing, setExisting] = useState<ScheduleRow[]>([]);
  const [everyHours, setEveryHours] = useState(24);
  const [timeOfDay, setTimeOfDay] = useState('08:00');
  const [doseQuantity, setDoseQuantity] = useState(1);
  const [saving, setSaving] = useState(false);

  const loadExisting = useCallback(() => {
    apiRequest<ScheduleRow[]>(`/medications/${medicationId}/schedules`)
      .then((rows) => setExisting(rows.filter((r) => r.isActive)))
      .catch(() => undefined);
  }, [medicationId]);

  useEffect(() => {
    loadExisting();
  }, [loadExisting]);

  const times = computeScheduleTimes(timeOfDay, everyHours);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await Promise.all(
        times.map((t) =>
          apiRequest(`/medications/${medicationId}/schedules`, {
            method: 'POST',
            body: JSON.stringify({ timeOfDay: t, doseQuantity }),
          }),
        ),
      );
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (id: string) => {
    await apiRequest(`/schedules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: false }),
    });
    loadExisting();
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Horarios: {medicationName}</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        {existing.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 uppercase">Horarios actuales</p>
            <div className="flex flex-wrap gap-2">
              {existing.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-medium">
                  {s.timeOfDay.slice(0, 5)} ({s.doseQuantity})
                  <button type="button" onClick={() => deactivate(s.id)} className="text-slate-400 hover:text-red-600">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-500">¿Cada cuánto se toma?</label>
            <select value={everyHours} onChange={(e) => setEveryHours(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
              <option value={24}>Una vez al día (cada 24 horas)</option>
              <option value={12}>2 veces al día (cada 12 horas)</option>
              <option value={8}>3 veces al día (cada 8 horas)</option>
              <option value={6}>4 veces al día (cada 6 horas)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500">Primera toma</label>
              <input type="time" required value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">Cantidad por toma</label>
              <input type="number" step="0.5" min="0.5" required value={doseQuantity} onChange={(e) => setDoseQuantity(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
            Horarios a agregar: <strong>{times.join(' · ')}</strong>
          </p>
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button disabled={saving} type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">
            {saving ? 'Agregando...' : 'Agregar horarios'}
          </button>
        </div>
      </form>
    </div>
  );
}
