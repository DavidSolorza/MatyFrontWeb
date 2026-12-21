const STYLES: Record<string, string> = {
  VERDE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  AMARILLO: 'bg-amber-50 text-amber-800 border-amber-200',
  ROJO: 'bg-red-50 text-red-700 border-red-200',
  AGOTADO: 'bg-red-100 text-red-900 border-red-300',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  DONE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  TAKEN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SKIPPED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const LABELS: Record<string, string> = {
  VERDE: 'Suficiente',
  AMARILLO: 'Por acabarse',
  ROJO: 'Faltante',
  AGOTADO: 'Agotado (0)',
  PENDING: 'Pendiente',
  DONE: 'Completada',
  CANCELLED: 'Cancelada',
  TAKEN: 'Tomada',
  SKIPPED: 'Omitida',
};

interface Props {
  value: string;
  label?: string;
}

export function StatusBadge({ value, label }: Props) {
  const cls = STYLES[value] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {label ?? LABELS[value] ?? value}
    </span>
  );
}
