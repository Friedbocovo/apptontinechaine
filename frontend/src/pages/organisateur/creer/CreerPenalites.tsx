import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';

interface Regle { delaiJours: number; sanction: string; montantAugmentation?: number; }

const CreerPenalites: React.FC = () => {
  const navigate = useNavigate();
  const saved = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');
  const [regles, setRegles] = useState<Regle[]>(saved.reglesPenalites || [
    { delaiJours: 3, sanction: 'avertissement' },
    { delaiJours: 7, sanction: 'augmentation', montantAugmentation: 1000 },
    { delaiJours: 14, sanction: 'suppression' },
  ]);

  const addRegle = () => setRegles(r => [...r, { delaiJours: 1, sanction: 'avertissement' }]);
  const removeRegle = (i: number) => setRegles(r => r.filter((_, idx) => idx !== i));
  const updateRegle = (i: number, field: string, value: any) =>
    setRegles(r => r.map((reg, idx) => idx === i ? { ...reg, [field]: value } : reg));

  const handleNext = () => {
    sessionStorage.setItem('creer_tontine', JSON.stringify({ ...saved, reglesPenalites: regles }));
    navigate('/organisateur/creer/membres');
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <div className="flex gap-1 mb-6">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= 2 ? 'bg-primary' : 'bg-gray-200'}`} />
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Règles de pénalités</h1>
        <p className="text-gray-500 text-sm mb-6">Étape 2 sur 5</p>
        <div className="space-y-3 mb-4">
          {regles.map((regle, i) => (
            <div key={i} className="bg-white rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Règle {i + 1}</span>
                {regles.length > 1 && (
                  <button onClick={() => removeRegle(i)} className="text-red-400 text-sm">Supprimer</button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500">Délai (jours)</label>
                  <input type="number" min="1" value={regle.delaiJours}
                    onChange={e => updateRegle(i, 'delaiJours', parseInt(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Sanction</label>
                  <select value={regle.sanction} onChange={e => updateRegle(i, 'sanction', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="avertissement">Avertissement</option>
                    <option value="augmentation">Augmentation</option>
                    <option value="suppression">Exclusion</option>
                  </select>
                </div>
              </div>
              {regle.sanction === 'augmentation' && (
                <div>
                  <label className="text-xs text-gray-500">Montant augmentation (FCFA)</label>
                  <input type="number" value={regle.montantAugmentation || 0}
                    onChange={e => updateRegle(i, 'montantAugmentation', parseInt(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              )}
            </div>
          ))}
        </div>
        <button onClick={addRegle} className="w-full border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-500 hover:border-primary hover:text-primary transition-colors mb-4">
          + Ajouter une règle
        </button>
        <Button fullWidth size="lg" onClick={handleNext}>Suivant</Button>
      </div>
    </div>
  );
};
export default CreerPenalites;
