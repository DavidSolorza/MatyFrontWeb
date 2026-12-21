import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { apiRequest } from '../../core/http/http.client';

interface Props {
  onClose: () => void;
  onSaved: () => void;
}

export function MedicationFormModal({ onClose, onSaved }: Props) {
  const [name, setName] = useState('');
  const [dosageText, setDosageText] = useState('');
  const [stockCurrent, setStockCurrent] = useState(30);
  const [stockMinAlert, setStockMinAlert] = useState(5);
  const [unitType, setUnitType] = useState('tabletas');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await apiRequest('/medications', {
      method: 'POST',
      body: JSON.stringify({ name, dosageText, stockCurrent, stockMinAlert, unitType, notes }),
    });
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Nuevo Medicamento</h3>
          <button type="button" onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre (ej. Losartán)" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
          <input required value={dosageText} onChange={(e) => setDosageText(e.target.value)} placeholder="Dosis (ej. 50 mg)" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs text-slate-500">Stock inicial</label>
              <input type="number" min={0} value={stockCurrent} onChange={(e) => setStockCurrent(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">Alerta mín.</label>
              <input type="number" min={0} value={stockMinAlert} onChange={(e) => setStockMinAlert(Number(e.target.value))} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500">Unidad</label>
              <input required value={unitType} onChange={(e) => setUnitType(e.target.value)} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Indicaciones (opcional)" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700">Guardar</button>
        </div>
      </form>
    </div>
  );
}
