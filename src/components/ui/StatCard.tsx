import { ReactNode } from 'react';

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  tone?: 'teal' | 'amber' | 'red' | 'slate';
}

const TONE_CLASSES: Record<NonNullable<Props['tone']>, string> = {
  teal: 'bg-teal-50 text-teal-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  slate: 'bg-slate-100 text-slate-700',
};

export function StatCard({ label, value, hint, icon, tone = 'teal' }: Props) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${TONE_CLASSES[tone]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {hint && <p className="text-xs text-slate-500 truncate">{hint}</p>}
      </div>
    </div>
  );
}
