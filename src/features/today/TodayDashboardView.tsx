import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Calendar, Pill, Plus } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { AbuelaSyncPayload, DoseLog, Medication } from '../../core/types/models';
import { formatDoseUnit } from '../../core/utils/format.helper';
import { DoseRowCard } from './DoseRowCard';

const SNOOZE_MS = 10 * 60 * 1000;
interface Props { onGoToReminders?: () => void; }

export function TodayDashboardView({ onGoToReminders }: Props) {
  const [syncData, setSyncData] = useState<AbuelaSyncPayload | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [todayLogs, setTodayLogs] = useState<DoseLog[]>([]);
  const [snoozedUntil, setSnoozedUntil] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const load = useCallback(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    Promise.all([
      apiRequest<AbuelaSyncPayload>('/sync/abuela'),
      apiRequest<Medication[]>('/medications'),
      apiRequest<DoseLog[]>(`/dose-logs?from=${encodeURIComponent(start.toISOString())}`),
    ])
      .then(([sync, medList, logs]) => { setSyncData(sync); setMeds(medList); setTodayLogs(logs); })
      .catch((err: Error) => setFeedback({ text: err.message, ok: false }));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => setNowMs(Date.now()), 15000);
    return () => clearInterval(timer);
  }, [load]);

  const handleAction = async (medId: string, scheduleId: string, medName: string, qty: number, mode: 'TAKEN' | 'SNOOZE' | 'SKIP') => {
    if (mode === 'SNOOZE') {
      const target = Date.now() + SNOOZE_MS;
      setSnoozedUntil((prev) => ({ ...prev, [scheduleId]: target }));
      setFeedback({ text: `${medName} pospuesta 10 minutos.`, ok: true });
      setTimeout(() => { setFeedback({ text: `Recordatorio: intentar nuevamente ${medName}.`, ok: false }); setNowMs(Date.now()); }, SNOOZE_MS);
      return;
    }
    try {
      await apiRequest('/dose-logs', {
        method: 'POST',
        body: JSON.stringify({ medicationId: medId, scheduleId, quantityTaken: qty, status: mode === 'TAKEN' ? 'TAKEN' : 'SKIPPED' }),
      });
      setFeedback({ text: mode === 'TAKEN' ? `${medName} marcada como tomada.` : `${medName} omitida hoy.`, ok: true });
      load();
    } catch (err) {
      setFeedback({ text: (err as Error).message, ok: false });
    }
  };

  const alerts = meds.filter((m) => m.trafficLight !== 'VERDE');
  const schedules = syncData?.schedules ?? [];
  const todayAppts = syncData?.todayAppointments ?? [];

  const getStatus = (scheduleId: string) => {
    const log = todayLogs.find((l) => l.scheduleId === scheduleId);
    if (log?.status === 'TAKEN') return { kind: 'TAKEN' as const };
    if (log?.status === 'SKIPPED') return { kind: 'SKIPPED' as const };
    const snoozeTarget = snoozedUntil[scheduleId];
    if (snoozeTarget && nowMs < snoozeTarget) {
      return { kind: 'SNOOZED' as const, retryLabel: new Date(snoozeTarget).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    }
    return { kind: 'PENDING' as const };
  };

  const blocks = [
    { label: 'Mañana', items: schedules.filter((s) => Number(s.timeOfDay.slice(0, 2)) < 12) },
    { label: 'Mediodía / Tarde', items: schedules.filter((s) => { const h = Number(s.timeOfDay.slice(0, 2)); return h >= 12 && h < 18; }) },
    { label: 'Noche', items: schedules.filter((s) => Number(s.timeOfDay.slice(0, 2)) >= 18) },
  ].filter((b) => b.items.length > 0);

  return (
    <div className="space-y-6">
      {feedback && (
        <div className={`p-3.5 rounded-xl border text-sm font-medium ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Tomas programadas" value={schedules.length} hint="Horarios activos de hoy" icon={<Pill className="w-6 h-6" />} tone="teal" />
        <StatCard label="Alertas de stock" value={alerts.length} hint="Faltante o por agotarse" icon={<AlertTriangle className="w-6 h-6" />} tone={alerts.length > 0 ? 'red' : 'slate'} />
        <StatCard label="Citas / Reclamos hoy" value={todayAppts.length} hint="Pendientes para hoy" icon={<Calendar className="w-6 h-6" />} tone="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Tomas del Día</h3>
          {schedules.length === 0 ? (
            <EmptyState icon={<Pill className="w-6 h-6" />} title="Sin horarios activos" description="Agrega medicamentos y sus horarios en la pestaña Pastillero y Stock." />
          ) : (
            blocks.map((block) => (
              <div key={block.label} className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{block.label}</p>
                {block.items.map((item) => {
                  const st = getStatus(item.scheduleId);
                  return <DoseRowCard key={item.scheduleId} item={item} statusKind={st.kind} retryLabel={st.kind === 'SNOOZED' ? st.retryLabel : undefined} onAction={handleAction} />;
                })}
              </div>
            ))
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Alertas de Inventario</h3>
            {alerts.length === 0 ? <p className="text-sm text-slate-500">Todo el stock está en suficiente.</p> : alerts.map((m) => (
              <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                  <p className="text-xs text-slate-600">{formatDoseUnit(m.stockCurrent, m.unitType)} ({m.daysRemaining ?? '—'} días)</p>
                </div>
                <StatusBadge value={m.trafficLight} />
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Recordatorios Diarios</h3>
            {(syncData?.dailyReminders ?? []).length === 0 ? (
              <div className="space-y-2.5">
                <p className="text-sm text-slate-500">Sin recordatorios diarios activos.</p>
                {onGoToReminders && (
                  <button type="button" onClick={onGoToReminders} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-xs font-semibold hover:bg-teal-100">
                    <Plus className="w-3.5 h-3.5" /> Crear recordatorio
                  </button>
                )}
              </div>
            ) : (syncData?.dailyReminders ?? []).map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <p className="text-xs font-bold text-amber-800">{r.timeOfDay.slice(0, 5)} — {r.title} ({r.reminderDate ?? 'Todos los días'})</p>
                <p className="text-xs text-slate-700 mt-0.5">{r.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
