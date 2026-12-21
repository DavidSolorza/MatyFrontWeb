import { FormEvent, useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../core/http/http.client';
import { DoseLog, EvolutionNote } from '../../core/types/models';

export function ConsultationView() {
  const [logs, setLogs] = useState<DoseLog[]>([]);
  const [notes, setNotes] = useState<EvolutionNote[]>([]);
  const [mood, setMood] = useState('');
  const [sleepQuality, setSleepQuality] = useState('');
  const [content, setContent] = useState('');

  const load = useCallback(() => {
    Promise.all([
      apiRequest<DoseLog[]>('/dose-logs'),
      apiRequest<EvolutionNote[]>('/notes'),
    ])
      .then(([l, n]) => {
        setLogs(l);
        setNotes(n);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const takenCount = logs.filter((l) => l.status === 'TAKEN').length;
  const adherence = logs.length > 0 ? Math.round((takenCount / logs.length) * 100) : 100;

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/notes', {
      method: 'POST',
      body: JSON.stringify({ mood, sleepQuality, content }),
    });
    setMood('');
    setSleepQuality('');
    setContent('');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Modo Consulta Médica</h2>
        <div className="px-4 py-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-semibold text-sm">
          Cumplimiento de tomas: {adherence}% ({takenCount}/{logs.length})
        </div>
      </div>

      <form onSubmit={handleAddNote} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input value={mood} onChange={(e) => setMood(e.target.value)} placeholder="Ánimo (ej. Tranquila)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input value={sleepQuality} onChange={(e) => setSleepQuality(e.target.value)} placeholder="Sueño (ej. 7 horas continuas)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <textarea required value={content} onChange={(e) => setContent(e.target.value)} placeholder="Nota de evolución para el médico..." className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" rows={3} />
        <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium">
          Guardar nota
        </button>
      </form>

      <div className="space-y-3">
        {notes.map((n) => (
          <div key={n.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
            <p className="text-xs text-slate-500">{new Date(n.recordedAt).toLocaleString()}</p>
            <p className="text-slate-900 font-medium">{n.content}</p>
            {(n.mood || n.sleepQuality) && (
              <p className="text-xs text-slate-600">Ánimo: {n.mood || '—'} | Sueño: {n.sleepQuality || '—'}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
