import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Appointment } from '../../core/types/models';

interface Props {
  appointments: Appointment[];
  selectedDate: string | null;
  onSelectDate: (isoDate: string | null) => void;
}

const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export function MonthlyCalendar({ appointments, selectedDate, onSelectDate }: Props) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array<null>(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthLabel = cursor.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const eventsOnDay = (day: number) => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter((a) => a.scheduledAt.slice(0, 10) === prefix);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900 capitalize">{monthLabel}</h3>
        <div className="flex items-center gap-1">
          {selectedDate && (
            <button type="button" onClick={() => onSelectDate(null)} className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 mr-1">
              Ver todo
            </button>
          )}
          <button type="button" onClick={() => setCursor(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100"><ChevronLeft className="w-4 h-4" /></button>
          <button type="button" onClick={() => setCursor(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-slate-100"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
        {WEEK_DAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} className="h-12" />;
          const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const evs = eventsOnDay(day);
          const isSelected = selectedDate === iso;
          const isToday = iso === todayIso;
          const cellStyle = isSelected
            ? 'bg-teal-600 text-white border-teal-600 font-bold'
            : isToday
              ? 'bg-teal-50 border-2 border-teal-500 text-teal-900 font-bold ring-2 ring-teal-500/20'
              : 'bg-slate-50/70 border-slate-200 hover:bg-teal-50 text-slate-800';
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : iso)}
              title={isToday ? 'Hoy' : undefined}
              className={`h-12 rounded-xl border text-xs flex flex-col items-center justify-center gap-1 transition ${cellStyle}`}
            >
              <span>{day}</span>
              {evs.length > 0 && (
                <span className="flex gap-0.5">
                  {evs.slice(0, 3).map((e) => (
                    <span key={e.id} className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : e.type === 'CITA_MEDICA' ? 'bg-teal-600' : 'bg-amber-500'}`} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
