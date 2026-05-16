import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const CreerAutorites: React.FC = () => {
  const navigate = useNavigate();
  const saved = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');
  const [telSms, setTelSms] = useState(saved.autoritesTelSms || '');
  const [email, setEmail] = useState(saved.autoritesEmail || '');

  const handleNext = () => {
    sessionStorage.setItem('creer_tontine', JSON.stringify({ ...saved, autoritesTelSms: telSms, autoritesEmail: email }));
    navigate('/organisateur/creer/confirmation');
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <div className="flex gap-1 mb-6">
          {[1,2,3,4,5].map(i => (
            <div key={i} className="h-1 flex-1 rounded-full bg-primary" />
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Données autorités</h1>
        <p className="text-gray-500 text-sm mb-2">Étape 5 sur 5</p>
        <p className="text-xs text-gray-400 mb-6">Ces contacts reçoivent les notifications importantes (optionnel)</p>
        <div className="space-y-4">
          <Input label="Téléphone SMS autorités" type="tel" value={telSms}
            onChange={e => setTelSms(e.target.value)} placeholder="+229 XX XX XX XX" />
          <Input label="Email autorités" type="email" value={email}
            onChange={e => setEmail(e.target.value)} placeholder="autorite@example.com" />
          <Button fullWidth size="lg" onClick={handleNext}>Voir le résumé</Button>
        </div>
      </div>
    </div>
  );
};
export default CreerAutorites;
