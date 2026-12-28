import { CheckCircle2, Clock, SkipForward, XCircle } from 'lucide-react';
import { formatConcentration, formatDoseUnit } from '../../core/utils/format.helper';

export interface ScheduleItemView {
  scheduleId: string;
  medicationId: string;
  medicationName: string;
  dosageText: string;
  unitType: string;
  timeOfDay: string;
  doseQuantity: number;
}

interface Props {
  item: ScheduleItemView;
  statusKind: 'PENDING' | 'TAKEN' | 'SNOOZED' | 'SKIPPED';
  retryLabel?: string;
  onAction: (medicationId: string, scheduleId: string, medicationName: string, qty: number, mode: 'TAKEN' | 'SNOOZE' | 'SKIP') => void;
}

export function DoseRowCard({ item, statusKind, retryLabel, onAction }: Props) {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border ${statusKind === 'TAKEN' ? 'bg-emerald-50/40 border-emerald-200 opacity-75' : 'bg-slate-50 border-slate-200'}`}>
      <div>
        <div className="flex items-center gap-2 text-teal-700 font-semibold text-sm">
          <Clock className="w-4 h-4" />
          <span>{item.timeOfDay.slice(0, 5)}</span>
        </div>
        <p className="font-semibold text-slate-900 mt-0.5">
          {item.medicationName}{item.dosageText ? ` — ${formatConcentration(item.dosageText)}` : ''}
        </p>
        <p className="text-xs text-slate-600">Dosis: {formatDoseUnit(item.doseQuantity, item.unitType)}</p>
      </div>
      {statusKind === 'TAKEN' ? (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4" /> Completada hoy
        </span>
      ) : statusKind === 'SNOOZED' ? (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-semibold">
          <Clock className="w-4 h-4" /> Pospuesta (avisa {retryLabel})
        </span>
      ) : statusKind === 'SKIPPED' ? (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 text-xs font-semibold">
          <SkipForward className="w-4 h-4" /> Omitida hoy
        </span>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onAction(item.medicationId, item.scheduleId, item.medicationName, item.doseQuantity, 'TAKEN')} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition">
            <CheckCircle2 className="w-4 h-4" /> Ya se la di
          </button>
          <button type="button" onClick={() => onAction(item.medicationId, item.scheduleId, item.medicationName, 0, 'SNOOZE')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium hover:bg-amber-100 transition">
            <Clock className="w-4 h-4" /> Posponer 10 min
          </button>
          <button type="button" onClick={() => onAction(item.medicationId, item.scheduleId, item.medicationName, 0, 'SKIP')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100 transition">
            <XCircle className="w-4 h-4" /> Omitir
          </button>
        </div>
      )}
    </div>
  );
}
