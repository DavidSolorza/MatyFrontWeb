import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const PRESET_UNITS = [
  'pastillas',
  'cápsulas',
  'gotas (frasco)',
  'inyección / pluma',
  'UI',
  'mL',
  'sobres',
];

interface Props {
  value: string;
  onChange: (next: string) => void;
}

export function UnitCombobox({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const filtered = PRESET_UNITS.filter((u) => u.toLowerCase().includes(value.trim().toLowerCase()));
  const exactMatch = PRESET_UNITS.some((u) => u.toLowerCase() === value.trim().toLowerCase());

  return (
    <div className="relative">
      <div className="relative flex items-center">
        <input
          required
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder="pastillas, gotas..."
          className="w-full pr-8 pl-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOpen((v) => !v)}
          className="absolute right-2 text-slate-400 hover:text-slate-600"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
      {open && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg max-h-44 overflow-y-auto">
          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={() => {
                onChange(opt);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs hover:bg-teal-50 text-slate-800"
            >
              {opt}
            </button>
          ))}
          {value.trim() && !exactMatch && (
            <button
              type="button"
              onMouseDown={() => setOpen(false)}
              className="w-full text-left px-3 py-2 text-xs bg-slate-50 text-teal-700 font-semibold border-t border-slate-100"
            >
              Usar: &ldquo;{value.trim()}&rdquo;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
