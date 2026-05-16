import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import api from '../../../services/api';

const InscriptionEntreprise: React.FC = () => {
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
      await api.post('/kyc/entreprise', formData);
      window.location.href = '/organisateur';
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* Colonne gauche — desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary flex-col items-center justify-center p-12 text-white">
        <img src="/images/logo.png" alt="TontineChain" className="w-24 h-24 object-contain mb-6 rounded-2xl" />
        <h2 className="text-3xl font-bold mb-3">Dossier entreprise</h2>
        <p className="text-white/70 text-center max-w-xs">Soumettez votre dossier entreprise pour pouvoir créer des tontines.</p>
      </div>

      {/* Colonne droite / mobile */}
      <div className="flex-1 flex flex-col p-6 lg:items-center lg:justify-center">
        <button onClick={() => navigate(-1)} className="text-gray-500 mb-6 self-start lg:hidden">← Retour</button>
        <div className="w-full max-w-sm lg:max-w-md">
          <div className="mb-6">
            <div className="flex gap-1 mb-4">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="h-1 flex-1 rounded-full bg-primary" />
              ))}
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Dossier entreprise</h1>
            <p className="text-gray-500 mt-1">Étape 5 sur 5 — Organisateurs uniquement</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Type d'entreprise</label>
              <div className="flex gap-6">
                {[
                  { value: 'etablissement', label: 'Établissement' },
                  { value: 'societe', label: 'Société' },
                ].map(opt => (
                  <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="typeEntreprise"
                      value={opt.value}
                      checked={form.typeEntreprise === opt.value}
                      onChange={e => setForm(f => ({ ...f, typeEntreprise: e.target.value }))}
                      className="accent-primary w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <Input
              label="Numéro RCCM"
              value={form.rccm}
              onChange={e => setForm(f => ({ ...f, rccm: e.target.value }))}
              placeholder="RCCM-XXX"
              required
            />
            <Input
              label="Numéro IFU"
              value={form.ifu}
              onChange={e => setForm(f => ({ ...f, ifu: e.target.value }))}
              placeholder="IFU-XXX"
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Document RCCM</label>
              <div
                onClick={() => docRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center cursor-pointer hover:border-primary transition-colors"
              >
                {document ? (
                  <div className="flex items-center justify-center gap-2 text-primary">
                    <span className="text-xl">✅</span>
                    <span className="text-sm font-medium truncate max-w-[200px]">{document.name}</span>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Cliquez pour choisir le document<br /><span className="text-xs text-gray-400">JPG, PNG, PDF — max 5MB</span></p>
                )}
              </div>
              <input
                ref={docRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={e => setDocument(e.target.files?.[0] || null)}
              />
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
            <Button type="submit" fullWidth size="lg" loading={loading}>
              {loading ? 'Envoi en cours...' : 'Soumettre'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InscriptionEntreprise;
