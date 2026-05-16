import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

const CreerRegles: React.FC = () => {
  const navigate = useNavigate();
  const saved = JSON.parse(sessionStorage.getItem('creer_tontine') || '{}');
  const [form, setForm] = useState({
    nom: saved.nom || '',
    montantCotisation: saved.montantCotisation || '',
    frequence: saved.frequence || 'hebdomadaire',
    nombreMaxMembres: saved.nombreMaxMembres || '10',
    dateDebut: saved.dateDebut || '',
    organisateurParticipe: saved.organisateurParticipe ?? true,
  });

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nom || !form.montantCotisation || !form.dateDebut) return;
    sessionStorage.setItem('creer_tontine', JSON.stringify({ ...saved, ...form }));
    navigate('/organisateur/creer/penalites');
  };

  return (
    <div className="min-h-screen bg-cream p-4 pb-20">
      <button onClick={() => navigate(-1)} className="text-gray-500 mb-4">← Retour</button>
      <div className="max-w-sm mx-auto">
        <div className="flex gap-1 mb-6">
          {[1,2,3,4,5].map(i => (
            <div key={i} className={`h-1 flex-1 rounded-full ${i === 1 ? 'bg-primary' : 'bg-gray-200'}`} />
          ))}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-1">Règles de base</h1>
        <p className="text-gray-500 text-sm mb-6">Étape 1 sur 5</p>
        <form onSubmit={handleNext} className="space-y-4">
          <Input label="Nom de la tontine" value={form.nom} onChange={e => setForm(f => ({...f, nom: e.target.value}))} placeholder="Ma Tontine 2024" required />
          <Input label="Montant cotisation (FCFA)" type="number" value={form.montantCotisation} onChange={e => setForm(f => ({...f, montantCotisation: e.target.value}))} placeholder="5000" required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fréquence</label>
            <select value={form.frequence} onChange={e => setForm(f => ({...f, frequence: e.target.value}))}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
              <option value="hebdomadaire">Hebdomadaire</option>
              <option value="mensuel">Mensuel</option>
            </select>
          </div>
          <Input label="Nombre max de membres (2-50)" type="number" min="2" max="50" value={form.nombreMaxMembres} onChange={e => setForm(f => ({...f, nombreMaxMembres: e.target.value}))} required />
          <Input label="Date de début" type="date" value={form.dateDebut} onChange={e => setForm(f => ({...f, dateDebut: e.target.value}))} required />
          <div className="flex items-center gap-3">
            <input type="checkbox" id="participe" checked={form.organisateurParticipe}
              onChange={e => setForm(f => ({...f, organisateurParticipe: e.target.checked}))}
              className="w-4 h-4 text-primary rounded" />
            <label htmlFor="participe" className="text-sm text-gray-700">Je participe à la tontine</label>
          </div>
          <Button type="submit" fullWidth size="lg">Suivant</Button>
        </form>
      </div>
    </div>
  );
};
export default CreerRegles;
