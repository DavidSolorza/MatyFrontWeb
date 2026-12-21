import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { AbuelaSyncPayload, Medication } from '../../core/types/models';

export function TodayDashboardView() {
  const [syncData, setSyncData] = useState<AbuelaSyncPayload | null>(null);
  const [meds, setMeds] = useState<Medication[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(() => {
    Promise.all([
      apiRequest<AbuelaSyncPayload>('/sync/abuela'),
      apiRequest<Medication[]>('/medications'),
    ])
      .then(([sync, medList]) => {
        setSyncData(sync);
        setMeds(medList);
      })
      .catch((err: Error) => setFeedback(err.message));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const registerDose = async (medicationId: string, scheduleId: string, doseQuantity: number) => {
    try {
      await apiRequest('/dose-logs', {
        method: 'POST',
        body: JSON.stringify({
          medicationId,
          scheduleId,
          quantityTaken: doseQuantity,
          status: 'TAKEN',
        }),
      });
      setFeedback('Toma registrada y stock actualizado.');
      load();
    } catch (err) {
      setFeedback((err as Error).message);
    }
  };

  const alerts = meds.filter((m) => m.trafficLight !== 'VERDE');

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Resumen de Hoy</h2>

      {feedback && (
        <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-sm">
          {feedback}
        </div>
      )}

      {alerts.length > 0 && (
        <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-semibold">
            <AlertTriangle className="w-5 h-5" />
            <span>Alertas de Stock ({alerts.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {alerts.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border text-sm ${
                  m.trafficLight === 'ROJO'
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <p className="font-semibold">{m.name}</p>
                <p>Stock: {m.stockCurrent} {m.unitType} ({m.daysRemaining ?? '—'} días)</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Tomas Programadas</h3>
        <div className="space-y-3">
          {syncData?.schedules.map((item) => (
            <div
              key={item.scheduleId}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-teal-700 font-semibold">
                  <Clock className="w-4 h-4" />
                  <span>{item.timeOfDay.slice(0, 5)}</span>
                </div>
                <p className="font-semibold text-slate-900">
                  {item.medicationName} — {item.dosageText}
                </p>
                <p className="text-sm text-slate-600">
                  Dosis: {item.doseQuantity} {item.unitType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => registerDose(item.medicationId, item.scheduleId, item.doseQuantity)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white font-medium hover:bg-teal-800 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Ya se la di</span>
              </button>
            </div>
          ))}
          {syncData?.schedules.length === 0 && (
            <p className="text-sm text-slate-500">No hay horarios activos registrados.</p>
          )}
        </div>
      </div>
    </div>
  );
}
