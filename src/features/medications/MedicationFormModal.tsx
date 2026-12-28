import { FormEvent, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { Medication, TrackingMode } from '../../core/types/models';
import { FormFieldsState, PresentationFields } from './PresentationFields';
import { computeScheduleTimes } from './schedule.helper';
import { UnitCombobox } from './UnitCombobox';

interface Props { onClose: () => void; onSaved: () => void; }

function buildSummary(mode: TrackingMode, f: FormFieldsState, times: string[]): string {
  const stock = Number(f.stockStr || '0');
  const dose = Number(f.doseStr || '1');
  if (mode === 'CONTAINER_ONLY' || (mode === 'DROP_BOTTLE' && f.dropsContainerOnly)) {
    return 'Controlado por envase · Solo enviará recordatorio de horario (sin descuento automático).';
  }
  if (mode === 'DROP_BOTTLE') {
    const drops = Number(f.mlStr || '10') * 20;
    const perDay = Math.max(1, times.length) * dose;
    const days = stock > 0 ? Math.min(30, Math.floor((stock * drops) / perDay)) : 0;
    return `Frasco en uso: ~${f.mlStr || '10'} mL (~${drops} gotas) · Alcanza para ${days} días (tope 30d por apertura)`;
  }
  if (mode === 'INSULIN_PEN') {
    const uiPen = Number(f.penUiStr || '300');
    const priming = Number(f.primingStr || '2');
    const realUse = dose + priming;
    const perDay = Math.max(1, times.length) * realUse;
    const days = stock > 0 ? Math.min(28, Math.floor((stock * uiPen) / perDay)) : 0;
    return `Pluma actual: ${uiPen} UI · Consumo real: ${realUse} UI/aplicación (${dose} + ${priming} purga) → Alcanza para ${days} días (tope 28d)`;
  }
  const perDay = times.length * dose;
  const days = perDay > 0 && stock > 0 ? Math.floor(stock / perDay) : null;
  return times.length > 0
    ? `${times.length} tomas/día (${times.join(' · ')}) → ${days !== null ? `Alcanza para ${days} días` : 'Ingresa la cantidad'}`
    : 'Agrega al menos un horario para calcular los días.';
}

export function MedicationFormModal({ onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [dosageText, setDosageText] = useState('');
  const [unitType, setUnitType] = useState('pastillas');
  const [mode, setMode] = useState<TrackingMode>('DISCRETE');
  const [fields, setFields] = useState<FormFieldsState>({
    stockStr: '', alertStr: '5', doseStr: '', mlStr: '10', penUiStr: '300', primingStr: '2', openedAt: '', dropsContainerOnly: false, notes: '',
  });
  const [scheduleMode, setScheduleMode] = useState<'AUTO' | 'MANUAL'>('MANUAL');
  const [everyHours, setEveryHours] = useState(8);
  const [firstTime, setFirstTime] = useState('08:00');
  const [manualTimes, setManualTimes] = useState<string[]>(['08:00']);
  const [newTime, setNewTime] = useState('14:00');
  const [saving, setSaving] = useState(false);

  const times = scheduleMode === 'AUTO' ? computeScheduleTimes(firstTime, everyHours) : manualTimes;

  const handleModeChange = (next: TrackingMode) => {
    setMode(next);
    if (next === 'INSULIN_PEN') setUnitType('UI');
    else if (next === 'DROP_BOTTLE') setUnitType('gotas (frasco)');
    else if (next === 'CONTAINER_ONLY') setUnitType('envases');
    else setUnitType('pastillas');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const effectiveMode: TrackingMode = mode === 'DROP_BOTTLE' && fields.dropsContainerOnly ? 'CONTAINER_ONLY' : mode;
      const isPen = effectiveMode === 'INSULIN_PEN';
      const isDrop = effectiveMode === 'DROP_BOTTLE';
      const created = await apiRequest<Medication>('/medications', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          dosageText: dosageText.trim(),
          stockCurrent: Number(fields.stockStr || '0'),
          stockMinAlert: Number(fields.alertStr || '5'),
          unitType: unitType.trim() || 'pastillas',
          trackingMode: effectiveMode,
          containerCapacity: isPen ? Number(fields.penUiStr || '300') : isDrop ? Number(fields.mlStr || '10') * 20 : null,
          primingUnits: isPen ? Number(fields.primingStr || '2') : 0,
          inUseMaxDays: isPen ? 28 : isDrop ? 30 : null,
          openedAt: fields.openedAt ? new Date(fields.openedAt).toISOString() : null,
          notes: fields.notes.trim(),
        }),
      });
      const doseQty = Number(fields.doseStr || '1');
      await Promise.all(times.map((timeOfDay) => apiRequest(`/medications/${created.id}/schedules`, { method: 'POST', body: JSON.stringify({ timeOfDay, doseQuantity: doseQty }) })));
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
          <input value={dosageText} onChange={(e) => setDosageText(e.target.value)} placeholder="Concentración (ej. 500 mg)" className="min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-slate-500">Presentación / cálculo</label>
            <select value={mode} onChange={(e) => handleModeChange(e.target.value as TrackingMode)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
              <option value="DISCRETE">Pastillas / unidades</option>
              <option value="DROP_BOTTLE">Gotas / frasco</option>
              <option value="INSULIN_PEN">Inyección / Pluma (Insulina)</option>
              <option value="CONTAINER_ONLY">Aplicable / Uso tópico</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500">Unidad</label>
            <div className="mt-1"><UnitCombobox value={unitType} onChange={setUnitType} /></div>
          </div>
        </div>

        <PresentationFields mode={mode} state={fields} onChange={(patch) => setFields((prev) => ({ ...prev, ...patch }))} />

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
                    {t} <button type="button" onClick={() => setManualTimes(manualTimes.filter((x) => x !== t))}><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">{buildSummary(mode, fields, times)}</p>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button disabled={saving} type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700 disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar todo'}</button>
        </div>
      </form>
    </div>
  );
}
