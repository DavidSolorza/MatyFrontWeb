import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';
import { Appointment } from '../../core/types/models';

export function AppointmentsView() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [type, setType] = useState<'CITA_MEDICA' | 'RECLAMO_MEDICAMENTO'>('CITA_MEDICA');
  const [title, setTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [location, setLocation] = useState('');

  const load = useCallback(() => {
    apiRequest<Appointment[]>('/appointments').then(setItems).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/appointments', {
      method: 'POST',
      body: JSON.stringify({ type, title, scheduledAt: new Date(scheduledAt).toISOString(), location }),
    });
    setTitle('');
    setLocation('');
    load();
  };

  const markDone = async (id: string) => {
    await apiRequest(`/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'DONE' }),
    });
    load();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Citas Médicas y Reclamos</h2>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <select value={type} onChange={(e) => setType(e.target.value as 'CITA_MEDICA')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm">
          <option value="CITA_MEDICA">Cita Médica</option>
          <option value="RECLAMO_MEDICAMENTO">Reclamo Farmacia</option>
        </select>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Descripción" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lugar" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium">Agendar</button>
      </form>

      <div className="space-y-3">
        {items.map((apt) => (
          <div key={apt.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">{apt.type}</span>
              <p className="font-semibold text-slate-900 mt-1">{apt.title}</p>
              <p className="text-sm text-slate-600">{new Date(apt.scheduledAt).toLocaleString()} {apt.location ? `— ${apt.location}` : ''}</p>
            </div>
            {apt.status === 'PENDING' ? (
              <button type="button" onClick={() => markDone(apt.id)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 text-sm font-medium">
                <Check className="w-4 h-4" /> Realizada
              </button>
            ) : (
              <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full">{apt.status}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
