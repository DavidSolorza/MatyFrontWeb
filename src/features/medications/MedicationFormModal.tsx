import { FormEvent, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { Medication, TrackingMode } from '../../core/types/models';
import { stripLeadingZeros } from '../../core/utils/format.helper';
import { computeScheduleTimes } from './schedule.helper';
import { UnitCombobox } from './UnitCombobox';

interface Props { onClose: () => void; onSaved: () => void; }

export function MedicationFormModal({ onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [dosageText, setDosageText] = useState('');
  const [stockStr, setStockStr] = useState('');
  const [alertStr, setAlertStr] = useState('5');
  const [unitType, setUnitType] = useState('pastillas');
  const [trackingMode, setTrackingMode] = useState<TrackingMode>('DISCRETE');
  const [mlStr, setMlStr] = useState('10');
  const [scheduleMode, setScheduleMode] = useState<'AUTO' | 'MANUAL'>('MANUAL');
  const [everyHours, setEveryHours] = useState(8);
  const [firstTime, setFirstTime] = useState('08:00');
  const [manualTimes, setManualTimes] = useState<string[]>(['08:00']);
  const [newTime, setNewTime] = useState('14:00');
  const [doseStr, setDoseStr] = useState('1');
  const [saving, setSaving] = useState(false);

  const times = scheduleMode === 'AUTO' ? computeScheduleTimes(firstTime, everyHours) : manualTimes;

  const handleModeChange = (mode: TrackingMode) => {
    setTrackingMode(mode);
    if (mode === 'INSULIN_PEN') setUnitType('inyección / pluma');
    if (mode === 'DROP_BOTTLE') setUnitType('gotas (frasco)');
    if (mode === 'DISCRETE') setUnitType('pastillas');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const stockCurrent = Number(stockStr || '0');
      const stockMinAlert = Number(alertStr || '0');
      const doseQuantity = Number(doseStr || '1');
      const isPen = trackingMode === 'INSULIN_PEN';
      const isDrop = trackingMode === 'DROP_BOTTLE';
      const created = await apiRequest<Medication>('/medications', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          dosageText: dosageText.trim(),
          stockCurrent,
          stockMinAlert,
          unitType: unitType.trim() || 'pastillas',
          trackingMode,
          containerCapacity: isPen ? 300 : isDrop ? Number(mlStr || '10') * 20 : null,
          primingUnits: isPen ? 2 : 0,
          inUseMaxDays: isPen ? 28 : isDrop ? 30 : null,
          openedAt: isPen || isDrop ? new Date().toISOString() : null,
        }),
      });
      await Promise.all(
        times.map((timeOfDay) =>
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
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 overflow-y-auto" onClick={onClose}>
      <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4 shadow-xl my-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Nuevo Medicamento y Horarios</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Amoxicilina)" className="min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
          <input value={dosageText} onChange={(e) => setDosageText(e.target.value)} placeholder="Concentración (ej. 500 mg, 20 mg)" className="min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500">Presentación / cálculo</label>
            <select value={trackingMode} onChange={(e) => handleModeChange(e.target.value as TrackingMode)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
              <option value="DISCRETE">Pastillas / unidades</option>
              <option value="INSULIN_PEN">Pluma insulina (300 UI, 28d)</option>
              <option value="DROP_BOTTLE">Frasco de gotas (mL, 30d)</option>
              <option value="CONTAINER_ONLY">Solo envase (en uso)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500">Unidad</label>
            <div className="mt-1"><UnitCombobox value={unitType} onChange={setUnitType} /></div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <label className="text-xs text-slate-500">{trackingMode === 'DISCRETE' ? 'Cantidad' : 'Envases'}</label>
            <input required inputMode="decimal" value={stockStr} onChange={(e) => setStockStr(stripLeadingZeros(e.target.value))} placeholder="ej. 30" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Alerta mín.</label>
            <input required inputMode="decimal" value={alertStr} onChange={(e) => setAlertStr(stripLeadingZeros(e.target.value))} placeholder="5" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">{trackingMode === 'DROP_BOTTLE' ? 'mL frasco' : 'Dosis/toma'}</label>
            {trackingMode === 'DROP_BOTTLE' ? (
              <input inputMode="numeric" value={mlStr} onChange={(e) => setMlStr(stripLeadingZeros(e.target.value))} placeholder="10" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            ) : (
              <input inputMode="decimal" value={doseStr} onChange={(e) => setDoseStr(stripLeadingZeros(e.target.value))} placeholder="1" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            )}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate-700 uppercase">Horarios de toma</p>
            <div className="flex gap-1 bg-white p-0.5 rounded-lg border border-slate-200 text-xs">
              <button type="button" onClick={() => setScheduleMode('MANUAL')} className={`px-2.5 py-1 rounded-md font-medium ${scheduleMode === 'MANUAL' ? 'bg-teal-600 text-white' : 'text-slate-600'}`}>Horas exactas</button>
              <button type="button" onClick={() => setScheduleMode('AUTO')} className={`px-2.5 py-1 rounded-md font-medium ${scheduleMode === 'AUTO' ? 'bg-teal-600 text-white' : 'text-slate-600'}`}>Por intervalo</button>
            </div>
          </div>

          {scheduleMode === 'AUTO' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select value={everyHours} onChange={(e) => setEveryHours(Number(e.target.value))} className="min-w-0 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
                <option value={8}>Cada 8 h (3/día)</option>
                <option value={12}>Cada 12 h (2/día)</option>
                <option value={6}>Cada 6 h (4/día)</option>
                <option value={24}>Cada 24 h (1/día)</option>
              </select>
              <input type="time" value={firstTime} onChange={(e) => setFirstTime(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm" />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-sm" />
                <button type="button" onClick={() => { if (!manualTimes.includes(newTime)) setManualTimes([...manualTimes, newTime].sort()); }} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold">
                  <Plus className="w-3.5 h-3.5" /> Agregar hora
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {manualTimes.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold">
                    {t}
                    <button type="button" onClick={() => setManualTimes(manualTimes.filter((x) => x !== t))}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>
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
