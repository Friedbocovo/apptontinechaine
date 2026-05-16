import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card, { CardBody } from '../../../components/ui/Card';
import { formatCFA } from '../../../utils/formatCFA';
import { useTontine } from '../../../hooks/useTontine';

const CreerConfirmation: React.FC = () => {
  const navigate = useNavigate();
  const { creerTontine, loading, error } = useTontine();
  const data = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');

  const handleCreate = async () => {
    try {
      await creerTontine({
        nom: data.nom,
        montantCotisation: parseInt(data.montantCotisation),
        frequence: data.frequence,
        nombreMaxMembres: parseInt(data.nombreMaxMembres),
        dateDebut: new Date(data.dateDebut),
        ordreAleatoire: data.ordreAleatoire,
        organisateurParticipe: data.organisateurParticipe,
        reglesPenalites: data.reglesPenalites || [],
        autoritesTelSms: data.autoritesTelSms,
        autoritesEmail: data.autoritesEmail,
      });
      sessionStorage.removeItem('creer_tontine');
      navigate('/organisateur');
    } catch {}
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Résumé de la tontine</h1>
        <Card className="mb-4">
          <CardBody className="space-y-3">
            {[
              { label: 'Nom', value: data.nom },
              { label: 'Cotisation', value: formatCFA(parseInt(data.montantCotisation || '0')) },
              { label: 'Fréquence', value: data.frequence },
              { label: 'Max membres', value: data.nombreMaxMembres },
              { label: 'Date début', value: data.dateDebut },
              { label: 'Ordre', value: data.ordreAleatoire ? 'Aléatoire' : 'Manuel' },
              { label: 'Règles pénalités', value: `${(data.reglesPenalites || []).length} règle(s)` },
            ].map(item => (
              <div key={item.label} className="flex justify-between text-sm">
                <span className="text-gray-500">{item.label}</span>
                <span className="font-medium text-gray-900 capitalize">{item.value}</span>
              </div>
            ))}
          </CardBody>
        </Card>
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
          <p className="text-sm text-yellow-800">
            <strong>Frais de création :</strong> 500 FCFA (0.001 MATIC) payés via MetaMask
          </p>
        </div>
        {error && <p className="text-sm text-danger mb-3">{error}</p>}
        <Button fullWidth size="lg" loading={loading} onClick={handleCreate}>
          Créer la tontine
        </Button>
      </div>
    </div>
  );
};
export default CreerConfirmation;
