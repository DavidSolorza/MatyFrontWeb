import { Check, Clock, Trash2 } from 'lucide-react';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Medication } from '../../core/types/models';
import { formatConcentration, formatDoseUnit, stripLeadingZeros } from '../../core/utils/format.helper';
import { getInitialStockDraft, getInsulinMetrics } from './insulin.helper';

interface Props {
  med: Medication;
  draft: string;
  onDraftChange: (value: string) => void;
  onSaveStock: () => void;
  onOpenSchedule: () => void;
  onDelete: () => void;
}

export function MedicationRow({ med, draft, onDraftChange, onSaveStock, onOpenSchedule, onDelete }: Props) {
  const isPen = med.trackingMode === 'INSULIN_PEN';
  const insulin = isPen ? getInsulinMetrics(med) : null;
  const dirty = draft !== getInitialStockDraft(med);
  const unitLabel = isPen
    ? Number(draft || '0') === 1 ? 'pluma' : 'plumas'
    : formatDoseUnit(Number(draft || '0'), med.unitType).replace(/^\d+(\.\d+)?\s*/, '');
  const daysDisplay = med.trackingMode === 'CONTAINER_ONLY'
    ? 'En uso'
    : insulin
      ? (insulin.totalDays ?? '—')
      : (med.daysRemaining ?? '—');

  return (
    <tr className="hover:bg-slate-50/60">
      <td className="p-4">
        <p className="font-semibold text-slate-900">{med.name}</p>
        {med.dosageText && <p className="text-xs text-slate-500">{formatConcentration(med.dosageText)}</p>}
        {insulin && (
          <p className="text-[11px] text-teal-700 mt-0.5">
            Pluma {insulin.capacity} UI · {insulin.dosePerShot > 0 ? `${insulin.dosePerShot} UI + ` : ''}{insulin.priming} UI purga · {insulin.maxDays}d
          </p>
        )}
        {insulin && med.openedAt && insulin.penDaysLeft <= 5 && (
          <p className="text-[11px] text-amber-700 font-medium mt-0.5">Cambiar pluma en {insulin.penDaysLeft}d</p>
        )}
        {med.trackingMode === 'DROP_BOTTLE' && (
          <p className="text-[11px] text-teal-700 mt-0.5">Gotas ({med.containerCapacity ?? 200} gotas) · {med.inUseMaxDays ?? 30}d</p>
        )}
      </td>
      <td className="p-4">
        <div className="flex flex-wrap gap-1">
          {(med.schedules ?? []).length === 0 ? (
            <span className="text-xs text-slate-400">Sin horarios</span>
          ) : (
            med.schedules?.map((s) => (
              <span key={s.id} className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-medium">
                {s.timeOfDay.slice(0, 5)}
              </span>
            ))
          )}
        </div>
      </td>
      <td className="p-4">
        <div className="inline-flex items-center gap-1.5">
          <input
            inputMode="decimal"
            value={draft}
            onChange={(e) => onDraftChange(stripLeadingZeros(e.target.value))}
            className="w-16 px-2 py-1 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800"
          />
          <span className="text-xs text-slate-500">{unitLabel}</span>
          {dirty && (
            <button type="button" onClick={onSaveStock} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-600 text-white text-xs font-semibold">
              <Check className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {isPen && <p className="text-[11px] text-slate-400 mt-0.5">{med.stockCurrent} UI totales</p>}
      </td>
      <td className="p-4 text-slate-600">{daysDisplay}</td>
      <td className="p-4"><StatusBadge value={insulin ? insulin.trafficLight : med.trafficLight} /></td>
      <td className="p-4 text-right space-x-2">
        <button type="button" onClick={onOpenSchedule} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-100">
          <Clock className="w-3.5 h-3.5" /> Horario
        </button>
        <button type="button" onClick={onDelete} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></button>
      </td>
    </tr>
  );
}
