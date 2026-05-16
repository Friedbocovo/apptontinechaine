import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const MotifRetard: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [motif, setMotif] = useState('');
  const [justificatif, setJustificatif] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!motif.trim()) { setError('Motif requis'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/paiements/motif-retard', { paiementId: id, motif });
      navigate(-1);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-cream p-6">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">← Retour</button>
      <div className="max-w-sm mx-auto">
        <h1 className="text-xl font-bold text-gray-900 mb-2">Motif de retard</h1>
        <p className="text-gray-500 text-sm mb-6">Expliquez la raison de votre retard de paiement</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motif *</label>
            <textarea
              value={motif}
              onChange={e => setMotif(e.target.value)}
              rows={4}
              placeholder="Expliquez votre situation..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Justificatif (optionnel)</label>
            <input
              type="file"
              accept="image/*"
              onChange={e => setJustificatif(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary/10 file:text-primary"
            />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <Button type="submit" fullWidth size="lg" loading={loading}>Soumettre</Button>
        </form>
      </div>
    </div>
  );
};

export default MotifRetard;
