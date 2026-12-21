import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Calendar, Check, MapPin, Plus, X } from 'lucide-react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { apiRequest } from '../../core/http/http.client';
import { Appointment } from '../../core/types/models';
import { MonthlyCalendar } from './MonthlyCalendar';

export function AppointmentsView() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'ALL' | 'CITA_MEDICA' | 'RECLAMO_MEDICAMENTO'>('ALL');
  const [type, setType] = useState<'CITA_MEDICA' | 'RECLAMO_MEDICAMENTO'>('CITA_MEDICA');
  const [title, setTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [location, setLocation] = useState('');
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);

  const load = useCallback(() => {
    apiRequest<Appointment[]>('/appointments').then(setItems).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSelectDate = (iso: string | null) => {
    setSelectedDate(iso);
    if (iso && !scheduledAt) {
      setScheduledAt(`${iso}T09:00`);
    }
  };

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

  const updateStatus = async (id: string, status: 'DONE' | 'CANCELLED') => {
    await apiRequest(`/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    load();
  };

  const visible = items.filter((i) => {
    const matchType = filterType === 'ALL' || i.type === filterType;
    const matchDate = !selectedDate || i.scheduledAt.slice(0, 10) === selectedDate;
    return matchType && matchDate;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <MonthlyCalendar appointments={items} selectedDate={selectedDate} onSelectDate={handleSelectDate} />
        </div>

        <div className="lg:col-span-3 space-y-4">
          <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3 shadow-sm">
            <select value={type} onChange={(e) => setType(e.target.value as 'CITA_MEDICA')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm">
              <option value="CITA_MEDICA">Cita Médica</option>
              <option value="RECLAMO_MEDICAMENTO">Reclamo Farmacia</option>
            </select>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Descripción (ej. Control Cardiología)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input required type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Lugar / Farmacia" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700">
              <Plus className="w-4 h-4" /> Agendar en el calendario
            </button>
          </form>

          <div className="flex gap-1.5 flex-wrap">
            {[
              { id: 'ALL', label: 'Todas' },
              { id: 'CITA_MEDICA', label: 'Citas Médicas' },
              { id: 'RECLAMO_MEDICAMENTO', label: 'Reclamos Farmacia' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id as 'ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  filterType === tab.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <EmptyState icon={<Calendar className="w-6 h-6" />} title="Sin eventos en esta vista" description="Selecciona otro día en el calendario o agenda una nueva cita/reclamo." />
          ) : (
            <div className="space-y-2.5">
              {visible.map((apt) => (
                <div key={apt.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">{apt.type}</span>
                      <StatusBadge value={apt.status} />
                    </div>
                    <p className="font-semibold text-slate-900">{apt.title}</p>
                    <p className="text-xs text-slate-600 flex items-center gap-2">
                      <span>{new Date(apt.scheduledAt).toLocaleString()}</span>
                      {apt.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {apt.location}</span>}
                    </p>
                  </div>
                  {apt.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => updateStatus(apt.id, 'DONE')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                        <Check className="w-3.5 h-3.5" /> Realizada
                      </button>
                      <button type="button" onClick={() => setCancelTarget(apt)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-xs font-medium">
                        <X className="w-3.5 h-3.5" /> Cancelar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {cancelTarget && (
        <ConfirmDialog
          title={`¿Cancelar "${cancelTarget.title}"?`}
          description="Esta cita o reclamo quedará marcado como cancelado."
          confirmLabel="Sí, cancelar"
          onCancel={() => setCancelTarget(null)}
          onConfirm={() => {
            const id = cancelTarget.id;
            setCancelTarget(null);
            void updateStatus(id, 'CANCELLED');
          }}
        />
      )}
    </div>
  );
}
