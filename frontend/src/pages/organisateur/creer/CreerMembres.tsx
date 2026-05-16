import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import Avatar from '../../../components/ui/Avatar';

const CreerMembres: React.FC = () => {
  const navigate = useNavigate();
  const saved = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');
  const [membres, setMembres] = useState<string[]>(saved.membresInvites || []);
  const [tel, setTel] = useState('');

  const addMembre = () => {
    if (!tel.trim() || membres.includes(tel.trim())) return;
    setMembres(m => [...m, tel.trim()]);
    setTel('');
  };

  const removeMembre = (t: string) => setMembres(m => m.filter(x => x !== t));

  const handleNext = () => {
    sessionStorage.setItem('creer_tontine', JSON.stringify({ ...saved, membresInvites: membres }));
    navigate('/organisateur/creer/ordre');
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <div className="flex gap-1 mb-6">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i <= 3 ? 'bg-primary' : 'bg-gray-200'}`} />
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Ajouter des membres</h1>
        <p className="text-gray-500 text-sm mb-6">Étape 3 sur 5 — {membres.length} membre(s) ajouté(s)</p>
        <div className="flex gap-2 mb-4">
          <Input value={tel} onChange={e => setTel(e.target.value)} placeholder="+229 XX XX XX XX"
            type="tel" className="flex-1" onKeyDown={e => e.key === 'Enter' && addMembre()} />
          <Button onClick={addMembre} size="sm">Ajouter</Button>
        </div>
        <div className="space-y-2 mb-6">
          {membres.map(t => (
            <div key={t} className="bg-white rounded-xl px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar size="sm" />
                <span className="text-sm font-medium text-gray-900">{t}</span>
              </div>
              <button onClick={() => removeMembre(t)} className="text-red-400 text-sm">✕</button>
            </div>
          ))}
          {membres.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-4">Aucun membre ajouté</p>
          )}
        </div>
        <Button fullWidth size="lg" onClick={handleNext}>Suivant</Button>
      </div>
    </div>
  );
};
export default CreerMembres;
