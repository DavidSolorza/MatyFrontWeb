import { TrackingMode } from '../../core/types/models';
import { stripLeadingZeros } from '../../core/utils/format.helper';

export interface FormFieldsState {
  stockStr: string;
  alertStr: string;
  doseStr: string;
  mlStr: string;
  penUiStr: string;
  primingStr: string;
  openedAt: string;
  dropsContainerOnly: boolean;
  notes: string;
}

interface Props {
  mode: TrackingMode;
  state: FormFieldsState;
  onChange: (patch: Partial<FormFieldsState>) => void;
}

const numInput = 'w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm';

export function PresentationFields({ mode, state, onChange }: Props) {
  const num = (k: keyof FormFieldsState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ [k]: stripLeadingZeros(e.target.value) });

  if (mode === 'DROP_BOTTLE') {
    const ml = Number(state.mlStr || '10');
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Frascos cerrados</label>
            <input required inputMode="decimal" value={state.stockStr} onChange={num('stockStr')} placeholder="ej. 1" className={numInput} />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Contenido (mL)</label>
            <input inputMode="numeric" disabled={state.dropsContainerOnly} value={state.mlStr} onChange={num('mlStr')} placeholder="10" className={numInput} />
            {!state.dropsContainerOnly && <p className="text-[11px] text-slate-400 mt-0.5">~{ml * 20} gotas</p>}
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Gotas / toma</label>
            <input inputMode="decimal" disabled={state.dropsContainerOnly} value={state.doseStr} onChange={num('doseStr')} placeholder="ej. 1" className={numInput} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="flex items-center gap-2 text-slate-600">
            <span>Apertura frasco:</span>
            <input type="date" value={state.openedAt} onChange={(e) => onChange({ openedAt: e.target.value })} className="px-2 py-1 rounded-lg border border-slate-300" />
          </label>
          <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
            <input type="checkbox" checked={state.dropsContainerOnly} onChange={(e) => onChange({ dropsContainerOnly: e.target.checked })} className="rounded" />
            Solo controlar por frasco
          </label>
        </div>
      </div>
    );
  }

  if (mode === 'INSULIN_PEN') {
    return (
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Plumas cerradas</label>
            <input required inputMode="decimal" value={state.stockStr} onChange={num('stockStr')} placeholder="ej. 2" className={numInput} />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">UI c/pluma</label>
            <input inputMode="numeric" value={state.penUiStr} onChange={num('penUiStr')} placeholder="300" className={numInput} />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Alerta mín. (días)</label>
            <input inputMode="decimal" value={state.alertStr} onChange={num('alertStr')} placeholder="5" className={numInput} />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="min-w-0">
            <label className="text-xs text-slate-500">UI / inyección</label>
            <input inputMode="decimal" value={state.doseStr} onChange={num('doseStr')} placeholder="ej. 8" className={numInput} />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Purga (UI)</label>
            <input inputMode="decimal" value={state.primingStr} onChange={num('primingStr')} placeholder="2" className={numInput} />
          </div>
          <div className="min-w-0">
            <label className="text-xs text-slate-500">Apertura actual</label>
            <input type="date" value={state.openedAt} onChange={(e) => onChange({ openedAt: e.target.value })} className={numInput} />
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'CONTAINER_ONLY') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="min-w-0">
          <label className="text-xs text-slate-500">Cantidad (tubos/frascos)</label>
          <input required inputMode="decimal" value={state.stockStr} onChange={num('stockStr')} placeholder="ej. 1" className={numInput} />
        </div>
        <div className="min-w-0">
          <label className="text-xs text-slate-500">Fecha de revisión</label>
          <input type="date" value={state.openedAt} onChange={(e) => onChange({ openedAt: e.target.value })} className={numInput} />
        </div>
        <div className="min-w-0">
          <label className="text-xs text-slate-500">Indicación por toma</label>
          <input value={state.notes} onChange={(e) => onChange({ notes: e.target.value })} placeholder="ej. Capa fina" className={numInput} />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="min-w-0">
        <label className="text-xs text-slate-500">Cantidad actual</label>
        <input required inputMode="decimal" value={state.stockStr} onChange={num('stockStr')} placeholder="ej. 30" className={numInput} />
      </div>
      <div className="min-w-0">
        <label className="text-xs text-slate-500">Alerta mín. (días)</label>
        <input required inputMode="decimal" value={state.alertStr} onChange={num('alertStr')} placeholder="5" className={numInput} />
      </div>
      <div className="min-w-0">
        <label className="text-xs text-slate-500">Dosis por toma</label>
        <input inputMode="decimal" value={state.doseStr} onChange={num('doseStr')} placeholder="ej. 1" className={numInput} />
      </div>
    </div>
  );
}
