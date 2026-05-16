import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Card, { CardBody } from '../../components/ui/Card';
import api from '../../services/api';
import { formatCFA } from '../../utils/formatCFA';

const Rejoindre: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [apercu, setApercu] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true); setError(''); setApercu(null);
    try {
      const { data } = await api.get(`/tontines/apercu/${code.trim().toUpperCase()}`);
      setApercu(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Code invalide');
    } finally { setLoading(false); }
  };

  const handleJoin = async () => {
    setJoining(true); setError('');
    try {
      await api.post('/tontines/rejoindre', { code: code.trim().toUpperCase() });
      navigate('/membre');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erreur');
    } finally { setJoining(false); }
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <div className="max-w-sm mx-auto">
        <button onClick={() => navigate(-1)} className="text-gray-500 mb-6">← Retour</button>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Rejoindre une tontine</h1>

        <form onSubmit={handleSearch} className="space-y-4">
          <Input label="Code d'invitation" value={code} onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="TC-XXXXXX" className="uppercase tracking-widest" />
          <Button type="submit" fullWidth loading={loading}>Rechercher</Button>
        </form>

        {error && <p className="text-sm text-danger mt-3">{error}</p>}

        {apercu && (
          <Card className="mt-6">
            <CardBody className="space-y-3">
              <h2 className="text-lg font-bold text-gray-900">{apercu.nom}</h2>
              <div className="space-y-2 text-sm">
                {[
                  { label: 'Cotisation', value: formatCFA(apercu.montantCotisation) },
                  { label: 'Fréquence', value: apercu.frequence },
                  { label: 'Membres', value: `${apercu.nombreMembres}/${apercu.nombreMaxMembres}` },
                  { label: 'Statut', value: apercu.statut },
                ].map(item => (
                  <div key={item.label} className="flex justify-between">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="font-medium capitalize">{item.value}</span>
                  </div>
                ))}
              </div>
              {apercu.statut === 'en_attente' && apercu.nombreMembres < apercu.nombreMaxMembres ? (
                <Button fullWidth loading={joining} onClick={handleJoin}>Rejoindre</Button>
              ) : (
                <p className="text-sm text-danger text-center">Cette tontine n'accepte plus de membres</p>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Rejoindre;
