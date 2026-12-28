import { TrackingMode } from '../../core/types/models';
import { FormFieldsState } from './PresentationFields';

export function computeScheduleTimes(firstTime: string, everyHours: number): string[] {
  if (everyHours <= 0 || everyHours > 24) {
    return [];
  }
  const [hStr, mStr] = firstTime.split(':');
  const startHour = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(startHour) || Number.isNaN(minute)) return [];

  if (24 % everyHours === 0) {
    const count = 24 / everyHours;
    return Array.from({ length: count }, (_, i) => {
      const h = (startHour + i * everyHours) % 24;
      return `${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    });
  }

  const times: string[] = [];
  for (let h = startHour; h < 24; h += everyHours) {
    times.push(`${String(h).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  }
  return times;
}

export function buildMedicationSummary(mode: TrackingMode, f: FormFieldsState, times: string[]): string {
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
    const totalUi = stock * uiPen;
    const days = stock > 0 ? Math.floor(totalUi / perDay) : 0;
    return `Reserva total: ${days} días (${totalUi} UI) · Pluma en uso: máx. 28d (${realUse} UI/aplicación: ${dose} + ${priming} purga)`;
  }
  const perDay = times.length * dose;
  const days = perDay > 0 && stock > 0 ? Math.floor(stock / perDay) : null;
  return times.length > 0
    ? `${times.length} tomas/día (${times.join(' · ')}) → ${days !== null ? `Alcanza para ${days} días` : 'Ingresa la cantidad'}`
    : 'Agrega al menos un horario para calcular los días.';
}
