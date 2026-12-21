import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eye, FileImage, Trash2, Upload, ZoomIn, ZoomOut } from 'lucide-react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { apiFetchBlobUrl, apiRequest } from '../../core/http/http.client';
import { MedicalDocument } from '../../core/types/models';
import { toPngFile } from './png.helper';

export function DocumentsVaultView() {
  const [docs, setDocs] = useState<MedicalDocument[]>([]);
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [uploadCat, setUploadCat] = useState<'FORMULA' | 'ORDEN' | 'EXAMEN' | 'OTRO'>('FORMULA');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [file, setFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<MedicalDocument | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(() => {
    const query = category ? `?category=${category}` : '';
    apiRequest<MedicalDocument[]>(`/documents${query}`)
      .then(setDocs)
      .catch((err: Error) => setFeedback({ text: err.message, ok: false }));
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setFeedback(null);
    try {
      const pngFile = await toPngFile(file);
      const form = new FormData();
      form.append('title', title);
      form.append('category', uploadCat);
      form.append('doctorName', doctorName);
      form.append('issueDate', issueDate);
      form.append('file', pngFile);
      await apiRequest('/documents', { method: 'POST', body: form });
      setTitle('');
      setDoctorName('');
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      setFeedback({ text: 'Imagen subida correctamente.', ok: true });
      load();
    } catch (err) {
      setFeedback({ text: (err as Error).message, ok: false });
    }
  };

  const openPreview = async (id: string) => {
    try {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setZoom(1);
      setPreviewUrl(await apiFetchBlobUrl(`/documents/${id}/file`));
    } catch (err) {
      setFeedback({ text: (err as Error).message, ok: false });
    }
  };

  const removeDoc = async (id: string) => {
    await apiRequest(`/documents/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div className={`p-3 rounded-xl border text-sm font-medium ${feedback.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
          {feedback.text}
        </div>
      )}

      <div className="flex gap-1.5 flex-wrap">
        {['', 'FORMULA', 'ORDEN', 'EXAMEN', 'OTRO'].map((cat) => (
          <button
            key={cat || 'ALL'}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${category === cat ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}`}
          >
            {cat || 'TODAS'}
          </button>
        ))}
      </div>

      <form onSubmit={handleUpload} className="bg-white p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-6 gap-3 items-end shadow-sm">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título de la fórmula" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="Médico (opcional)" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={uploadCat} onChange={(e) => setUploadCat(e.target.value as 'FORMULA')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm">
          <option value="FORMULA">Fórmula</option>
          <option value="ORDEN">Orden Médica</option>
          <option value="EXAMEN">Examen</option>
          <option value="OTRO">Otro</option>
        </select>
        <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input ref={fileRef} required type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700">
          <Upload className="w-4 h-4" /> Subir Imagen
        </button>
      </form>

      {docs.length === 0 ? (
        <EmptyState icon={<FileImage className="w-6 h-6" />} title="Sin documentos" description="Sube fórmulas médicas, órdenes o exámenes (PNG, JPG o WEBP)." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {docs.map((d) => (
            <div key={d.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">{d.category}</span>
                <span className="text-xs text-slate-400">{d.issueDate}</span>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">{d.title}</h3>
                {d.doctorName && <p className="text-xs text-slate-500 mt-0.5">{d.doctorName}</p>}
              </div>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => openPreview(d.id)} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold">
                  <Eye className="w-4 h-4" /> Ver con Zoom
                </button>
                <button type="button" onClick={() => setDeleteTarget(d)} className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewUrl && (
        <div className="fixed inset-0 bg-slate-900/75 flex flex-col items-center justify-center p-4 z-50" onClick={() => setPreviewUrl(null)}>
          <div className="flex gap-2 mb-3 bg-white px-4 py-2 rounded-full shadow" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} className="p-1.5 hover:bg-slate-100 rounded-full"><ZoomOut className="w-4 h-4" /></button>
            <span className="text-xs font-semibold self-center px-2">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="p-1.5 hover:bg-slate-100 rounded-full"><ZoomIn className="w-4 h-4" /></button>
            <a href={previewUrl} download="formula.png" className="p-1.5 hover:bg-slate-100 rounded-full text-teal-700"><Download className="w-4 h-4" /></a>
          </div>
          <div className="bg-white p-4 rounded-2xl max-w-5xl max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <img src={previewUrl} alt="Fórmula médica" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }} className="max-w-full h-auto rounded-xl transition-transform" />
          </div>
        </div>
      )}
      {deleteTarget && (
        <ConfirmDialog
          title={`¿Eliminar "${deleteTarget.title}"?`}
          description="Se borrará permanentemente esta imagen de la bóveda médica."
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            const id = deleteTarget.id;
            setDeleteTarget(null);
            void removeDoc(id);
          }}
        />
      )}
    </div>
  );
}
