import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Eye, Trash2, Upload } from 'lucide-react';
import { apiFetchBlobUrl, apiRequest } from '../../core/http/http.client';
import { MedicalDocument } from '../../core/types/models';

export function DocumentsVaultView() {
  const [docs, setDocs] = useState<MedicalDocument[]>([]);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [uploadCat, setUploadCat] = useState<'FORMULA' | 'ORDEN' | 'EXAMEN' | 'OTRO'>('FORMULA');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const load = useCallback(() => {
    const query = category ? `?category=${category}` : '';
    apiRequest<MedicalDocument[]>(`/documents${query}`).then(setDocs).catch(() => undefined);
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const form = new FormData();
    form.append('title', title);
    form.append('category', uploadCat);
    form.append('issueDate', issueDate);
    form.append('file', file);
    await apiRequest('/documents', { method: 'POST', body: form });
    setTitle('');
    setFile(null);
    load();
  };

  const openPreview = async (id: string) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = await apiFetchBlobUrl(`/documents/${id}/file`);
    setPreviewUrl(url);
  };

  const removeDoc = async (id: string) => {
    await apiRequest(`/documents/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Bóveda de Fórmulas (PNG)</h2>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
          <option value="">Todas las categorías</option>
          <option value="FORMULA">Fórmulas</option>
          <option value="ORDEN">Órdenes</option>
          <option value="EXAMEN">Exámenes</option>
          <option value="OTRO">Otros</option>
        </select>
      </div>

      <form onSubmit={handleUpload} className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título de la fórmula" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={uploadCat} onChange={(e) => setUploadCat(e.target.value as 'FORMULA')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm">
          <option value="FORMULA">FORMULA</option>
          <option value="ORDEN">ORDEN</option>
          <option value="EXAMEN">EXAMEN</option>
          <option value="OTRO">OTRO</option>
        </select>
        <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required type="file" accept="image/png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium">
          <Upload className="w-4 h-4" /> Subir PNG
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {docs.map((d) => (
          <div key={d.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800">{d.category}</span>
            <h3 className="font-semibold text-slate-900">{d.title}</h3>
            <p className="text-xs text-slate-500">Fecha: {d.issueDate}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => openPreview(d.id)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-medium">
                <Eye className="w-4 h-4" /> Ver PNG
              </button>
              <button type="button" onClick={() => removeDoc(d.id)} className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewUrl && (
        <div className="fixed inset-0 bg-slate-900/70 flex items-center justify-center p-6 z-50" onClick={() => setPreviewUrl(null)}>
          <div className="bg-white p-4 rounded-2xl max-w-4xl max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <img src={previewUrl} alt="Fórmula médica" className="max-w-full h-auto rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
}
