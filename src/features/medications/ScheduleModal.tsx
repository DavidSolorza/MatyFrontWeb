import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';

interface Props {
  medicationId: string;
  medicationName: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ScheduleModal({ medicationId, medicationName, onClose, onSaved }: Props) {
  const [timeOfDay, setTimeOfDay] = useState('08:00');
  const [doseQuantity, setDoseQuantity] = useState(1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest(`/medications/${medicationId}/schedules`, {
      method: 'POST',
      body: JSON.stringify({ timeOfDay, doseQuantity }),
    });
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Horario: {medicationName}</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500">Hora</label>
            <input type="time" required value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-500">Cantidad</label>
            <input type="number" step="0.5" min="0.5" required value={doseQuantity} onChange={(e) => setDoseQuantity(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold">Agregar</button>
        </div>
      </form>
    </div>
  );
}
