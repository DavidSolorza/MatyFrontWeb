import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Calendar, CheckCircle2, Clock, Pill, XCircle } from 'lucide-react';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { AbuelaSyncPayload, Medication } from '../../core/types/models';

export function TodayDashboardView() {
  const [syncData, setSyncData] = useState<AbuelaSyncPayload | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const load = useCallback(() => {
    Promise.all([
      apiRequest<AbuelaSyncPayload>('/sync/abuela'),
      apiRequest<Medication[]>('/medications'),
    ])
      .then(([sync, medList]) => {
        setSyncData(sync);
        setMeds(medList);
      })
      .catch((err: Error) => setFeedback({ text: err.message, ok: false }));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const recordDose = async (
    medicationId: string,
    scheduleId: string,
    doseQuantity: number,
    status: 'TAKEN' | 'SKIPPED',
  ) => {
    try {
      await apiRequest('/dose-logs', {
        method: 'POST',
        body: JSON.stringify({ medicationId, scheduleId, quantityTaken: doseQuantity, status }),
      });
      setFeedback({
        text: status === 'TAKEN' ? 'Toma registrada y stock descontado.' : 'Toma marcada como omitida.',
        ok: true,
      });
      load();
    } catch (err) {
      setFeedback({ text: (err as Error).message, ok: false });
    }
  };

  const alerts = meds.filter((m) => m.trafficLight !== 'VERDE');
  const schedules = syncData?.schedules ?? [];
  const todayAppts = syncData?.todayAppointments ?? [];

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Tomas programadas" value={schedules.length} hint="Horarios activos de hoy" icon={<Pill className="w-6 h-6" />} tone="teal" />
        <StatCard label="Alertas de stock" value={alerts.length} hint="En amarillo o rojo" icon={<AlertTriangle className="w-6 h-6" />} tone={alerts.length > 0 ? 'red' : 'slate'} />
        <StatCard label="Citas / Reclamos hoy" value={todayAppts.length} hint="Pendientes para hoy" icon={<Calendar className="w-6 h-6" />} tone="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Tomas del Día</h3>
          {schedules.length === 0 ? (
            <EmptyState icon={<Pill className="w-6 h-6" />} title="Sin horarios activos" description="Agrega medicamentos y sus horarios en la pestaña Pastillero y Stock." />
          ) : (
            <div className="space-y-3">
              {schedules.map((item) => (
                <div key={item.scheduleId} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div className="flex items-center gap-2 text-teal-700 font-semibold text-sm">
                      <Clock className="w-4 h-4" />
                      <span>{item.timeOfDay.slice(0, 5)}</span>
                    </div>
                    <p className="font-semibold text-slate-900 mt-0.5">{item.medicationName} — {item.dosageText}</p>
                    <p className="text-xs text-slate-600">Dosis: {item.doseQuantity} {item.unitType}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => recordDose(item.medicationId, item.scheduleId, item.doseQuantity, 'TAKEN')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-700 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Ya se la di
                    </button>
                    <button
                      type="button"
                      onClick={() => recordDose(item.medicationId, item.scheduleId, 0, 'SKIPPED')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-100 transition"
                    >
                      <XCircle className="w-4 h-4" /> Omitida
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Alertas de Inventario</h3>
            {alerts.length === 0 ? (
              <p className="text-sm text-slate-500">Todo el stock está en verde.</p>
            ) : (
              alerts.map((m) => (
                <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{m.name}</p>
                    <p className="text-xs text-slate-600">{m.stockCurrent} {m.unitType} ({m.daysRemaining ?? '—'} días)</p>
                  </div>
                  <StatusBadge value={m.trafficLight} />
                </div>
              ))
            )}
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Recordatorios Diarios</h3>
            {(syncData?.dailyReminders ?? []).length === 0 ? (
              <p className="text-sm text-slate-500">Sin recordatorios diarios activos.</p>
            ) : (
              (syncData?.dailyReminders ?? []).map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                  <p className="text-xs font-bold text-amber-800">
                    {r.timeOfDay.slice(0, 5)} — {r.title} ({r.reminderDate ?? 'Todos los días'})
                  </p>
                  <p className="text-xs text-slate-700 mt-0.5">{r.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
