import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { Medication } from '../../core/types/models';
import { computeScheduleTimes } from './schedule.helper';

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

export function MedicationFormModal({ onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [dosageText, setDosageText] = useState('');
  const [stockCurrent, setStockCurrent] = useState(21);
  const [stockMinAlert, setStockMinAlert] = useState(5);
  const [unitType, setUnitType] = useState('pastillas');
  const [everyHours, setEveryHours] = useState(8);
  const [firstTime, setFirstTime] = useState('08:00');
  const [doseQuantity, setDoseQuantity] = useState(1);
  const [saving, setSaving] = useState(false);

  const generatedTimes = everyHours > 0 ? computeScheduleTimes(firstTime, everyHours) : [];
  const dailyTotal = generatedTimes.length * doseQuantity;
  const estDays = dailyTotal > 0 ? Math.floor(stockCurrent / dailyTotal) : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await apiRequest<Medication>('/medications', {
        method: 'POST',
        body: JSON.stringify({ name, dosageText, stockCurrent, stockMinAlert, unitType }),
      });
      await Promise.all(
        generatedTimes.map((timeOfDay) =>
          apiRequest(`/medications/${created.id}/schedules`, {
            method: 'POST',
            body: JSON.stringify({ timeOfDay, doseQuantity }),
          }),
        ),
      );
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Nuevo Medicamento y Horarios</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Amoxicilina)" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
          <input required value={dosageText} onChange={(e) => setDosageText(e.target.value)} placeholder="Dosis (ej. 500 mg)" className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-xs text-slate-500">Cantidad total</label>
            <input type="number" min={0} value={stockCurrent} onChange={(e) => setStockCurrent(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-500">Alerta mín.</label>
            <input type="number" min={0} value={stockMinAlert} onChange={(e) => setStockMinAlert(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-500">Unidad</label>
            <input required value={unitType} onChange={(e) => setUnitType(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <p className="text-xs font-bold text-slate-700 uppercase">Programar horarios automáticamente</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select value={everyHours} onChange={(e) => setEveryHours(Number(e.target.value))} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
              <option value={8}>Cada 8 horas (3/día)</option>
              <option value={12}>Cada 12 horas (2/día)</option>
              <option value={6}>Cada 6 horas (4/día)</option>
              <option value={24}>Cada 24 horas (1/día)</option>
              <option value={0}>Sin horarios aún</option>
            </select>
            <input type="time" disabled={everyHours === 0} value={firstTime} onChange={(e) => setFirstTime(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm" />
            <input type="number" min={0.5} step={0.5} disabled={everyHours === 0} value={doseQuantity} onChange={(e) => setDoseQuantity(Number(e.target.value))} placeholder="Dosis" className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm" />
          </div>
          {generatedTimes.length > 0 && (
            <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
              Horarios: <strong>{generatedTimes.join(' · ')}</strong>
              {estDays !== null && <> · Alcanza para aprox. <strong>{estDays} días</strong></>}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button disabled={saving} type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">
            {saving ? 'Guardando...' : 'Guardar todo'}
          </button>
        </div>
      </form>
    </div>
  );
}
