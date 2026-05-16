import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import api from '../../../services/api';

const ResoumettrEntreprise: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ rccm: '', ifu: '', typeEntreprise: 'etablissement' });
  const [document, setDocument] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const docRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!document || !form.rccm || !form.ifu) { setError('Tous les champs sont requis'); return; }
    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('document', document);
      formData.append('rccm', form.rccm);
      formData.append('ifu', form.ifu);
      formData.append('typeEntreprise', form.typeEntreprise);
      await api.post('/kyc/entreprise', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/inscription/attente');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col p-6">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start">← Retour</button>
      <div className="max-w-sm w-full mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Dossier entreprise</h1>
        <p className="text-gray-500 mb-8">Requis pour les organisateurs</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'entreprise</label>
            <select value={form.typeEntreprise} onChange={e => setForm(f => ({ ...f, typeEntreprise: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="etablissement">Établissement</option>
              <option value="societe">Société</option>
            </select>
          </div>
          <Input label="Numéro RCCM" value={form.rccm} onChange={e => setForm(f => ({ ...f, rccm: e.target.value }))} placeholder="RCCM-XXX" required />
          <Input label="Numéro IFU" value={form.ifu} onChange={e => setForm(f => ({ ...f, ifu: e.target.value }))} placeholder="IFU-XXX" required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Document RCCM</label>
            <div onClick={() => docRef.current?.click()}
              className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-primary transition-colors">
              {document ? <p className="text-sm text-primary font-medium">{document.name}</p>
                : <p className="text-sm text-gray-500">Cliquez pour choisir le document</p>}
            </div>
            <input ref={docRef} type="file" accept="image/*,application/pdf" className="hidden"
              onChange={e => setDocument(e.target.files?.[0] || null)} />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" fullWidth size="lg" loading={loading}>Soumettre</Button>
        </form>
      </div>
    </div>
  );
};

export default ResoumettrEntreprise;
