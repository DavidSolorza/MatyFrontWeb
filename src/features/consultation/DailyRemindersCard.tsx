import { FormEvent, useState } from 'react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { apiRequest } from '../../core/http/http.client';
import { DailyReminder } from '../../core/types/models';

interface Props {
  reminders: DailyReminder[];
  onChanged: () => void;
}

export function DailyRemindersCard({ reminders, onChanged }: Props) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('19:00');
  const [reminderDate, setReminderDate] = useState('');
  const [removeTarget, setRemoveTarget] = useState<DailyReminder | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/daily-reminders', {
      method: 'POST',
      body: JSON.stringify({
        title,
        message,
        timeOfDay,
        reminderDate: reminderDate || null,
      }),
    });
    setTitle('');
    setMessage('');
    setReminderDate('');
    onChanged();
  };

  const handleDeactivate = async (id: string) => {
    await apiRequest(`/daily-reminders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: false }),
    });
    onChanged();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
        <h3 className="text-base font-bold text-slate-900">Recordatorio (App Abuela)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título (ej. Agenda)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="time" required value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} title="Fecha opcional (vacío = todos los días)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <p className="text-[11px] text-slate-400">Deja la fecha vacía si quieres que se repita todos los días.</p>
        <input required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Mensaje (ej. Escribir en tu agenda de vida)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Agregar recordatorio</button>
      </form>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5 shadow-sm">
        <h4 className="text-sm font-bold text-slate-900">Recordatorios Activos ({reminders.length})</h4>
        {reminders.length === 0 ? (
          <p className="text-xs text-slate-400">No hay recordatorios activos.</p>
        ) : (
          reminders.map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {r.timeOfDay.slice(0, 5)} — {r.title}{' '}
                  <span className="text-xs font-normal text-teal-700">
                    ({r.reminderDate ? r.reminderDate : 'Todos los días'})
                  </span>
                </p>
                <p className="text-xs text-slate-600">{r.message}</p>
              </div>
              <button type="button" onClick={() => setRemoveTarget(r)} className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-700">
                Quitar
              </button>
            </div>
          ))
        )}
      </div>

      {removeTarget && (
        <ConfirmDialog
          title={`¿Quitar "${removeTarget.title}"?`}
          description="Dejará de aparecer y sonar en la aplicación de la abuela."
          confirmLabel="Sí, quitar"
          onCancel={() => setRemoveTarget(null)}
          onConfirm={() => {
            const id = removeTarget.id;
            setRemoveTarget(null);
            void handleDeactivate(id);
          }}
        />
      )}
    </div>
  );
}
