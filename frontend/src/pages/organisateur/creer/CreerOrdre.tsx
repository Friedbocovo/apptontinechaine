import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';

const CreerOrdre: React.FC = () => {
  const navigate = useNavigate();
  const saved = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');
  const [ordreAleatoire, setOrdreAleatoire] = useState(saved.ordreAleatoire ?? true);
  const membres = saved.membresInvites || [];

  const handleNext = () => {
    sessionStorage.setItem('creer_tontine', JSON.stringify({ ...saved, ordreAleatoire }));
    navigate('/organisateur/creer/autorites');
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <div className="flex gap-1 mb-6">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= 4 ? 'bg-primary' : 'bg-gray-200'}`} />
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Ordre des bénéficiaires</h1>
        <p className="text-gray-500 text-sm mb-6">Étape 4 sur 5</p>
        <div className="space-y-3 mb-6">
          <button onClick={() => setOrdreAleatoire(true)}
            className={`w-full p-4 rounded-xl border-2 text-left transition-colors ${ordreAleatoire ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'}`}>
            <div className="font-semibold text-gray-900">🎲 Ordre aléatoire</div>
            <p className="text-sm text-gray-500 mt-1">L'ordre est tiré au sort automatiquement</p>
          </button>
          <button onClick={() => setOrdreAleatoire(false)}
            className={`w-full p-4 rounded-xl border-2 text-left transition-colors ${!ordreAleatoire ? 'border-primary bg-primary/5' : 'border-gray-200 bg-white'}`}>
            <div className="font-semibold text-gray-900">📋 Ordre manuel</div>
            <p className="text-sm text-gray-500 mt-1">Vous définissez l'ordre après que tous les membres ont rejoint</p>
          </button>
        </div>
        <Button fullWidth size="lg" onClick={handleNext}>Suivant</Button>
      </div>
    </div>
  );
};
export default CreerOrdre;
