import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Bell, CheckCircle2, Stethoscope } from 'lucide-react';
import { StatCard } from '../../components/ui/StatCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { DailyReminder, DoseLog, EvolutionNote } from '../../core/types/models';

export function ConsultationView() {
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [notes, setNotes] = useState<EvolutionNote[]>([]);
  const [reminders, setReminders] = useState<DailyReminder[]>([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [mood, setMood] = useState('');
  const [sleepQuality, setSleepQuality] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [content, setContent] = useState('');
  const [remTitle, setRemTitle] = useState('');
  const [remMsg, setRemMsg] = useState('');
  const [remTime, setRemTime] = useState('19:00');

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const q = params.toString() ? `?${params.toString()}` : '';

    Promise.all([
      apiRequest<DoseLog[]>(`/dose-logs${q}`),
      apiRequest<EvolutionNote[]>('/notes'),
      apiRequest<DailyReminder[]>('/daily-reminders'),
    ])
      .then(([l, n, r]) => {
        setLogs(l);
        setNotes(n);
        setReminders(r);
      })
      .catch(() => undefined);
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  const takenCount = logs.filter((l) => l.status === 'TAKEN').length;
  const adherence = logs.length > 0 ? Math.round((takenCount / logs.length) * 100) : 100;

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/notes', {
      method: 'POST',
      body: JSON.stringify({ mood, sleepQuality, symptoms, content }),
    });
    setMood('');
    setSleepQuality('');
    setSymptoms('');
    setContent('');
    load();
  };

  const handleAddReminder = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/daily-reminders', {
      method: 'POST',
      body: JSON.stringify({ title: remTitle, message: remMsg, timeOfDay: remTime }),
    });
    setRemTitle('');
    setRemMsg('');
    load();
  };

  const handleDeactivateReminder = async (id: string) => {
    await apiRequest(`/daily-reminders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive: false }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Cumplimiento" value={`${adherence}%`} hint={`${takenCount} de ${logs.length} tomas`} icon={<CheckCircle2 className="w-6 h-6" />} tone="teal" />
        <StatCard label="Notas clínicas" value={notes.length} hint="Registros de evolución" icon={<Stethoscope className="w-6 h-6" />} tone="slate" />
        <StatCard label="Recordatorios Abuela" value={reminders.length} hint="Activos en su teléfono" icon={<Bell className="w-6 h-6" />} tone="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <form onSubmit={handleAddNote} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Nueva Nota de Evolución</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input value={mood} onChange={(e) => setMood(e.target.value)} placeholder="Ánimo (ej. Tranquila, contenta)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input value={sleepQuality} onChange={(e) => setSleepQuality(e.target.value)} placeholder="Sueño (ej. 7 horas seguidas)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <input value={symptoms} onChange={(e) => setSymptoms(e.target.value)} placeholder="¿Tuvo síntomas o molestias? (ej. Mareo leve en la mañana)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <textarea required value={content} onChange={(e) => setContent(e.target.value)} placeholder="Anota aquí lo importante para contarle al médico en la próxima cita (ej. Se tomó la presión en 120/80, comió bien)..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" rows={3} />
            <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700">Guardar nota</button>
          </form>

          <div className="space-y-2.5">
            {notes.map((n) => (
              <div key={n.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1 shadow-sm">
                <p className="text-xs text-slate-400">{new Date(n.recordedAt).toLocaleString()}</p>
                <p className="text-sm text-slate-900 font-medium">{n.content}</p>
                <p className="text-xs text-slate-500">Ánimo: {n.mood || '—'} · Sueño: {n.sleepQuality || '—'} {n.symptoms ? `· Síntomas: ${n.symptoms}` : ''}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">Historial de Tomas</h3>
              <div className="flex gap-2">
                <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 text-xs" />
                <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-2 py-1 rounded-lg border border-slate-300 text-xs" />
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
              {logs.map((l) => (
                <div key={l.id} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-slate-600">{new Date(l.takenAt).toLocaleString()}</span>
                  <StatusBadge value={l.status} />
                </div>
              ))}
              {logs.length === 0 && <p className="text-xs text-slate-400 py-4">Sin registros en este rango.</p>}
            </div>
          </div>

          <form onSubmit={handleAddReminder} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">Recordatorio Diario (App Abuela)</h3>
            <div className="grid grid-cols-3 gap-2">
              <input required value={remTitle} onChange={(e) => setRemTitle(e.target.value)} placeholder="Título (ej. Agenda)" className="col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="time" required value={remTime} onChange={(e) => setRemTime(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <input required value={remMsg} onChange={(e) => setRemMsg(e.target.value)} placeholder="Mensaje (ej. Escribir en tu agenda de vida)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">Agregar recordatorio</button>
          </form>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2.5 shadow-sm">
            <h4 className="text-sm font-bold text-slate-900">Recordatorios Activos ({reminders.length})</h4>
            {reminders.length === 0 ? (
              <p className="text-xs text-slate-400">No hay recordatorios diarios activos.</p>
            ) : (
              reminders.map((r) => (
                <div key={r.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{r.timeOfDay.slice(0, 5)} — {r.title}</p>
                    <p className="text-xs text-slate-600">{r.message}</p>
                  </div>
                  <button type="button" onClick={() => handleDeactivateReminder(r.id)} className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-700">
                    Quitar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
