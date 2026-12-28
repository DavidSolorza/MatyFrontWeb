import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { stripLeadingZeros } from '../../core/utils/format.helper';
import { computeScheduleTimes } from './schedule.helper';

interface ScheduleRow { id: string; timeOfDay: string; doseQuantity: number; isActive: boolean; }
interface Props { medicationId: string; medicationName: string; onClose: () => void; onSaved: () => void; }

export function ScheduleModal({ medicationId, medicationName, onClose, onSaved }: Props) {
  const [existing, setExisting] = useState<ScheduleRow[]>([]);
  const [mode, setMode] = useState<'MANUAL' | 'AUTO'>('MANUAL');
  const [everyHours, setEveryHours] = useState(24);
  const [timeOfDay, setTimeOfDay] = useState('08:00');
  const [manualTimes, setManualTimes] = useState<string[]>(['09:30']);
  const [newTime, setNewTime] = useState('14:00');
  const [doseStr, setDoseStr] = useState('1');
  const [saving, setSaving] = useState(false);

  const loadExisting = useCallback(() => {
    apiRequest<ScheduleRow[]>(`/medications/${medicationId}/schedules`)
      .then((rows) => setExisting(rows.filter((r) => r.isActive)))
      .catch(() => undefined);
  }, [medicationId]);

  useEffect(() => { loadExisting(); }, [loadExisting]);

  const times = mode === 'AUTO' ? computeScheduleTimes(timeOfDay, everyHours) : manualTimes;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const doseQuantity = Number(doseStr || '1');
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
    await apiRequest(`/schedules/${id}`, { method: 'PATCH', body: JSON.stringify({ isActive: false }) });
    loadExisting();
    onSaved();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl">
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
                  <button type="button" onClick={() => deactivate(s.id)} className="text-slate-400 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl text-xs">
          <button type="button" onClick={() => setMode('MANUAL')} className={`flex-1 py-1.5 rounded-lg font-semibold ${mode === 'MANUAL' ? 'bg-white shadow text-teal-700' : 'text-slate-600'}`}>Horas exactas</button>
          <button type="button" onClick={() => setMode('AUTO')} className={`flex-1 py-1.5 rounded-lg font-semibold ${mode === 'AUTO' ? 'bg-white shadow text-teal-700' : 'text-slate-600'}`}>Por intervalo</button>
        </div>

        {mode === 'AUTO' ? (
          <div className="grid grid-cols-2 gap-3">
            <select value={everyHours} onChange={(e) => setEveryHours(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
              <option value={24}>Cada 24 h (1/día)</option>
              <option value={12}>Cada 12 h (2/día)</option>
              <option value={8}>Cada 8 h (3/día)</option>
              <option value={5}>Cada 5 h (diurno)</option>
              <option value={6}>Cada 6 h (4/día)</option>
            </select>
            <input type="time" required value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm" />
              <button type="button" onClick={() => { if (!manualTimes.includes(newTime)) setManualTimes([...manualTimes, newTime].sort()); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold">
                <Plus className="w-3.5 h-3.5" /> Agregar hora
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {manualTimes.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                  {t} <button type="button" onClick={() => setManualTimes(manualTimes.filter((x) => x !== t))}><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="text-xs text-slate-500">Cantidad por toma</label>
          <input required inputMode="decimal" value={doseStr} onChange={(e) => setDoseStr(stripLeadingZeros(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button disabled={saving || times.length === 0} type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">
            {saving ? 'Agregando...' : 'Agregar horarios'}
          </button>
        </div>
      </form>
    </div>
  );
}
