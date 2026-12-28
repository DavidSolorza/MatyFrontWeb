import { Medication, TrafficLight } from '../../core/types/models';

export interface InsulinMetrics {
  capacity: number;
  priming: number;
  maxDays: number;
  dosePerShot: number;
  penCount: number;
  totalDays: number | null;
  penDaysLeft: number;
  trafficLight: TrafficLight;
}

export function getPenCapacity(med: Medication): number {
  return med.containerCapacity && med.containerCapacity > 0 ? med.containerCapacity : 300;
}

export function getInitialStockDraft(med: Medication): string {
  if (med.trackingMode !== 'INSULIN_PEN') return String(med.stockCurrent);
  const pens = med.stockCurrent / getPenCapacity(med);
  return String(Number(pens.toFixed(2)));
}

export function toBackendStock(med: Medication, draftValue: string): number {
  const num = Math.max(0, Number(draftValue || '0'));
  if (med.trackingMode !== 'INSULIN_PEN') return num;
  return Math.round(num * getPenCapacity(med));
}

export function getInsulinMetrics(med: Medication): InsulinMetrics {
  const capacity = getPenCapacity(med);
  const priming = med.primingUnits ?? 2;
  const maxDays = med.inUseMaxDays ?? 28;
  const schedules = med.schedules ?? [];
  const dosePerShot = schedules[0]?.doseQuantity ?? 0;
  const dailyUsage = schedules.reduce((sum, s) => sum + s.doseQuantity + priming, 0);
  const totalDays = dailyUsage > 0 ? Math.floor(med.stockCurrent / dailyUsage) : med.daysRemaining;
  const penCount = Number((med.stockCurrent / capacity).toFixed(2));
  const penDaysLeft = med.openedAt
    ? Math.max(0, maxDays - Math.floor((Date.now() - new Date(med.openedAt).getTime()) / 86_400_000))
    : maxDays;

  let trafficLight: TrafficLight = 'VERDE';
  if (med.stockCurrent <= 0) trafficLight = 'ROJO';
  else if (penCount <= 1 || (totalDays !== null && totalDays <= med.stockMinAlert)) trafficLight = 'AMARILLO';

  return { capacity, priming, maxDays, dosePerShot, penCount, totalDays, penDaysLeft, trafficLight };
}
